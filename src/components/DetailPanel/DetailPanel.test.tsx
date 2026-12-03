import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { DetailPanel } from './DetailPanel';
import { useDetailDirty } from './useDetailDirty';
import { useDetailForm } from './useDetailForm';
import { Dialog } from '../Dialog';

function Exemplo({ onClose = () => {}, onSave = () => {} }: { onClose?: () => void; onSave?: () => void }) {
  const [sujo, setSujo] = useState(false);
  return (
    <DetailPanel open data-testid="p" code="PRD-1" title="Shampoo" badge={<span>Ativo</span>} dirty={sujo} onClose={onClose} onSave={onSave} tabs={[{ id: 'data', label: 'Dados' }, { id: 'lots', label: 'Lotes' }]}>
      <input aria-label="Nome" onChange={() => setSujo(true)} />
    </DetailPanel>
  );
}

describe('DetailPanel', () => {
  it('mostra código, nome e badge', () => {
    render(<Exemplo />);
    expect(screen.getByTestId('p-code')).toHaveTextContent('PRD-1');
    expect(screen.getByRole('heading', { name: 'Shampoo' })).toBeInTheDocument();
    expect(screen.getByText('Ativo')).toBeInTheDocument();
  });

  it('Esc fecha quando não há alteração', async () => {
    const onClose = vi.fn();
    render(<Exemplo onClose={onClose} />);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('com alteração pergunta "Descartar alterações?" antes de fechar', async () => {
    const onClose = vi.fn();
    render(<Exemplo onClose={onClose} />);
    await userEvent.type(screen.getByLabelText('Nome'), 'x');
    await userEvent.click(screen.getByTestId('p-close-button'));
    expect(screen.getByText('Descartar alterações?')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('p-keep-editing-button'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('p-cancel-button'));
    await userEvent.click(screen.getByTestId('p-discard-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('salva com o botão do rodapé', async () => {
    const onSave = vi.fn();
    render(<Exemplo onSave={onSave} />);
    await userEvent.type(screen.getByLabelText('Nome'), 'x');
    await userEvent.click(screen.getByTestId('p-save-button'));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('não desenha nada fechado', () => {
    render(<DetailPanel open={false} onClose={() => {}} title="x" data-testid="p" />);
    expect(screen.queryByTestId('p')).toBeNull();
  });
});

/** Um formulário do app dentro do painel: registra salvar e alteração, e mantém o próprio <form>. */
function Formulario({ salvar, rotulo, erroDeCampo }: { salvar: () => Promise<boolean | void>; rotulo?: string; erroDeCampo?: string }) {
  const [nome, setNome] = useState('');
  const painel = useDetailForm({ onSave: salvar, dirty: nome !== '', saveLabel: rotulo, saveTestId: 'form-save' });
  return (
    <form {...painel.formProps} data-testid="form">
      <input aria-label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
      {erroDeCampo && <span>{erroDeCampo}</span>}
      <span data-testid="salvando">{painel.saving ? 'sim' : 'não'}</span>
    </form>
  );
}

function adiada() {
  let resolver!: (v?: boolean) => void;
  let recusar!: (e: unknown) => void;
  const promessa = new Promise<boolean | void>((ok, falha) => {
    resolver = ok;
    recusar = falha;
  });
  return { promessa, resolver, recusar };
}

describe('DetailPanel em modo edição', () => {
  it('o formulário em children ganha o rodapé fixo e salva pelo botão e pelo Enter', async () => {
    const salvar = vi.fn(async () => false);
    render(
      <DetailPanel open data-testid="p" title="Shampoo" onClose={() => {}}>
        <Formulario salvar={salvar} />
      </DetailPanel>,
    );
    expect(screen.getByTestId('p-cancel-button')).toHaveTextContent('Cancelar');
    expect(screen.getByTestId('form-save')).toHaveTextContent('Salvar alterações');
    await userEvent.click(screen.getByTestId('form-save'));
    await userEvent.type(screen.getByLabelText('Nome'), 'a{Enter}');
    expect(salvar).toHaveBeenCalledTimes(2);
  });

  it('salvando: spinner e nenhum segundo envio', async () => {
    const p = adiada();
    const salvar = vi.fn(() => p.promessa);
    render(
      <DetailPanel open data-testid="p" title="x" onClose={() => {}}>
        <Formulario salvar={salvar} />
      </DetailPanel>,
    );
    await userEvent.click(screen.getByTestId('form-save'));
    expect(screen.getByTestId('form-save')).toBeDisabled();
    expect(screen.getByTestId('form-save')).toHaveTextContent('Salvando…');
    expect(screen.getByTestId('salvando')).toHaveTextContent('sim');
    fireEvent.submit(screen.getByTestId('form'));
    expect(salvar).toHaveBeenCalledTimes(1);
    await act(async () => p.resolver(false));
    expect(screen.getByTestId('form-save')).toBeEnabled();
  });

  it('erro do servidor aparece em Alert dentro do painel e o formulário continua', async () => {
    const onClose = vi.fn();
    render(
      <DetailPanel open data-testid="p" title="x" onClose={onClose}>
        <Formulario salvar={async () => Promise.reject(new Error('Já existe um item com esse código.'))} />
      </DetailPanel>,
    );
    await userEvent.type(screen.getByLabelText('Nome'), 'a');
    await userEvent.click(screen.getByTestId('form-save'));
    expect(await screen.findByTestId('p-error-alert')).toHaveTextContent('Já existe um item com esse código.');
    expect(screen.getByLabelText('Nome')).toHaveValue('a');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('erro sem mensagem usa o texto padrão e o erro de fora também vira Alert', async () => {
    const { rerender } = render(
      <DetailPanel open data-testid="p" title="x" onClose={() => {}} onSave={async () => Promise.reject('quebrou')} />,
    );
    await userEvent.click(screen.getByTestId('p-save-button'));
    expect(await screen.findByTestId('p-error-alert')).toHaveTextContent('Não foi possível salvar. Tente de novo.');
    rerender(<DetailPanel open data-testid="p" title="x" onClose={() => {}} onSave={() => {}} error="Servidor fora do ar." />);
    expect(screen.getByTestId('p-error-alert')).toHaveTextContent('Servidor fora do ar.');
  });

  it('sucesso fecha o painel, avisa que ficou limpo antes de fechar e mostra o toast', async () => {
    const ordem: string[] = [];
    function Tela() {
      const [aberto, setAberto] = useState(true);
      return (
        <DetailPanel
          open={aberto}
          data-testid="p"
          title="x"
          successMessage="Produto salvo"
          onDirtyChange={(d) => ordem.push(d ? 'sujo' : 'limpo')}
          onClose={() => {
            ordem.push('fechar');
            setAberto(false);
          }}
        >
          <Formulario salvar={async () => {}} />
        </DetailPanel>
      );
    }
    render(<Tela />);
    await userEvent.type(screen.getByLabelText('Nome'), 'a');
    await userEvent.click(screen.getByTestId('form-save'));
    await waitFor(() => expect(screen.queryByTestId('p')).toBeNull());
    expect(screen.getByTestId('p-toast')).toHaveTextContent('Produto salvo');
    expect(ordem.slice(ordem.indexOf('fechar') - 1, ordem.indexOf('fechar') + 1)).toEqual(['limpo', 'fechar']);
  });

  it('afterSave="read" volta para a leitura sem fechar e chama onSaved', async () => {
    const onClose = vi.fn();
    const onSaved = vi.fn();
    function Tela() {
      const [modo, setModo] = useState<'read' | 'edit'>('edit');
      return (
        <DetailPanel open data-testid="p" title="x" mode={modo} onModeChange={setModo} afterSave="read" onClose={onClose} onSaved={onSaved} onEdit={() => setModo('edit')}>
          {modo === 'edit' ? <Formulario salvar={async () => {}} /> : <p>Só leitura</p>}
        </DetailPanel>
      );
    }
    render(<Tela />);
    await userEvent.click(screen.getByTestId('form-save'));
    expect(await screen.findByText('Só leitura')).toBeInTheDocument();
    expect(screen.queryByTestId('p-save-button')).toBeNull();
    expect(screen.getByTestId('p-toast')).toHaveTextContent('Salvo');
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('p-edit-button'));
    expect(screen.getByTestId('form-save')).toBeInTheDocument();
  });

  it('o toast some sozinho', async () => {
    vi.useFakeTimers();
    render(<DetailPanel open data-testid="p" title="x" afterSave="stay" onClose={() => {}} onSave={async () => {}} />);
    await act(async () => {
      fireEvent.click(screen.getByTestId('p-save-button'));
    });
    expect(screen.getByTestId('p-toast')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByTestId('p-toast')).toBeNull();
    vi.useRealTimers();
  });

  it('modo cadastrar: título "Cadastrar <coisa>", sem código nem badge, botão "Salvar <coisa>"', () => {
    render(<DetailPanel open data-testid="p" mode="create" thing="produto" code="PRD-1" badge={<span>Ativo</span>} onClose={() => {}} onSave={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Cadastrar produto' })).toBeInTheDocument();
    expect(screen.queryByTestId('p-code')).toBeNull();
    expect(screen.queryByText('Ativo')).toBeNull();
    expect(screen.getByTestId('p-save-button')).toHaveTextContent('Salvar produto');
  });

  it('leaveRequest (sair da tela ou trocar de linha) pergunta; continuar fica, descartar segue', async () => {
    const proceed = vi.fn();
    const stay = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(<DetailPanel open data-testid="p" title="x" dirty onClose={onClose} leaveRequest={null} />);
    rerender(<DetailPanel open data-testid="p" title="x" dirty onClose={onClose} leaveRequest={{ proceed, stay }} />);
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Descartar alterações?');
    expect(screen.getByTestId('p-discard-button')).toHaveTextContent('Sim, descartar');
    await userEvent.click(screen.getByTestId('p-keep-editing-button'));
    expect(stay).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Escape}');
    expect(stay).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByTestId('p-discard-button'));
    expect(proceed).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('com alteração, fechar ou recarregar a aba pede confirmação ao navegador', () => {
    const { rerender, unmount } = render(<DetailPanel open title="x" dirty onClose={() => {}} />);
    const sair = () => {
      const evento = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(evento);
      return evento.defaultPrevented;
    };
    expect(sair()).toBe(true);
    rerender(<DetailPanel open title="x" onClose={() => {}} />);
    expect(sair()).toBe(false);
    unmount();
  });

  it('trocar de item (itemKey) limpa o erro, e a resposta que chega atrasada não fecha o item novo', async () => {
    const p = adiada();
    const onClose = vi.fn();
    const tela = (chave: string, salvar: () => Promise<boolean | void>) => <DetailPanel open data-testid="p" title="x" itemKey={chave} onClose={onClose} onSave={salvar} />;
    const { rerender } = render(tela('a', async () => Promise.reject(new Error('Erro do item A'))));
    await userEvent.click(screen.getByTestId('p-save-button'));
    expect(await screen.findByTestId('p-error-alert')).toBeInTheDocument();
    rerender(tela('b', () => p.promessa));
    expect(screen.queryByTestId('p-error-alert')).toBeNull();
    await userEvent.click(screen.getByTestId('p-save-button'));
    rerender(tela('c', async () => {}));
    expect(screen.getByTestId('p-save-button')).toBeEnabled();
    await act(async () => p.resolver());
    expect(onClose).not.toHaveBeenCalled();
  });

  it('trocar o formulário (outro item) mantém o rodapé ligado ao novo', async () => {
    const a = vi.fn(async () => false);
    const b = vi.fn(async () => false);
    const tela = (chave: string, salvar: () => Promise<boolean>) => (
      <DetailPanel open data-testid="p" title="x" itemKey={chave} onClose={() => {}}>
        <Formulario key={chave} salvar={salvar} />
      </DetailPanel>
    );
    const { rerender } = render(tela('a', a));
    rerender(tela('b', b));
    await userEvent.click(screen.getByTestId('form-save'));
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledTimes(1);
  });

  it('saveDisabled desativa o botão do rodapé e o Enter', async () => {
    const salvar = vi.fn(async () => {});
    function Incompleto() {
      const painel = useDetailForm({ onSave: salvar, saveDisabled: true });
      return (
        <form {...painel.formProps}>
          <input aria-label="Nome" />
        </form>
      );
    }
    render(
      <DetailPanel open data-testid="p" title="x" onClose={() => {}}>
        <Incompleto />
      </DetailPanel>,
    );
    expect(screen.getByTestId('p-save-button')).toBeDisabled();
    await userEvent.type(screen.getByLabelText('Nome'), 'a{Enter}');
    expect(salvar).not.toHaveBeenCalled();
  });

  it('useDetailForm fora de um painel salva pelo próprio formulário', async () => {
    const salvar = vi.fn(async () => {});
    render(<Formulario salvar={salvar} />);
    await userEvent.type(screen.getByLabelText('Nome'), 'a{Enter}');
    expect(salvar).toHaveBeenCalledTimes(1);
  });

  it('useDetailDirty guarda a saída sem criar rodapé, e solta quando a aba sai', async () => {
    const onClose = vi.fn();
    const onDirtyChange = vi.fn();
    function Contagem() {
      const [texto, setTexto] = useState('');
      useDetailDirty(texto !== '');
      return <input aria-label="Contagem" value={texto} onChange={(e) => setTexto(e.target.value)} />;
    }
    const tela = (aba: boolean) => (
      <DetailPanel open data-testid="p" title="x" onClose={onClose} onDirtyChange={onDirtyChange}>
        {aba ? <Contagem /> : null}
      </DetailPanel>
    );
    const { rerender } = render(tela(true));
    await userEvent.type(screen.getByLabelText('Contagem'), '2');
    expect(screen.queryByTestId('p-save-button')).toBeNull();
    expect(onDirtyChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard('{Escape}');
    expect(screen.getByTestId('p-discard-dialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('p-keep-editing-button'));
    rerender(tela(false));
    expect(onDirtyChange).toHaveBeenLastCalledWith(false);
  });

  it('useDetailDirty fora de um painel não faz nada', () => {
    function Solto() {
      useDetailDirty(true);
      return <p>solto</p>;
    }
    render(<Solto />);
    expect(screen.getByText('solto')).toBeInTheDocument();
  });

  it('com um Dialog aberto dentro, o Esc fecha só o Dialog', async () => {
    const onClose = vi.fn();
    function ComDialogo() {
      const [aberto, setAberto] = useState(false);
      return (
        <DetailPanel open data-testid="p" title="x" onClose={onClose}>
          <button onClick={() => setAberto(true)}>abrir</button>
          {aberto && (
            <Dialog id="receber" open title="Receber" onClose={() => setAberto(false)} data-testid="d">
              corpo
            </Dialog>
          )}
        </DetailPanel>
      );
    }
    render(<ComDialogo />);
    await userEvent.click(screen.getByText('abrir'));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('corpo')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('DetailPanel dentro do AppShell', () => {
  let aoMudar = () => {};
  const olhados: Element[] = [];
  const parar = vi.fn();
  beforeEach(() => {
    olhados.length = 0;
    parar.mockClear();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(aviso: () => void) {
          aoMudar = aviso;
        }
        observe(alvo: Element) {
          olhados.push(alvo);
        }
        disconnect = parar;
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  const conteudo = (aberto: boolean, comTopo = true) => (
    <div className="ak-shell">
      <div className="ak-shell-main">
        {comTopo && <header className="ak-apptop">topo</header>}
        <div className="ak-shell-scroll">
          <DetailPanel open={aberto} title="x" onClose={() => {}} data-testid="p">
            corpo
          </DetailPanel>
        </div>
      </div>
    </div>
  );
  const alturaDoTopo = (topo: Element, altura: number) => Object.defineProperty(topo, 'offsetHeight', { value: altura, configurable: true });

  it('abre espaço no conteúdo e começa embaixo da barra de cima, na altura que ela tiver; ao fechar, solta', () => {
    const { rerender, container } = render(conteudo(false));
    const shell = container.querySelector<HTMLElement>('.ak-shell')!;
    const topo = container.querySelector('.ak-apptop')!;
    alturaDoTopo(topo, 65);
    rerender(conteudo(true));
    expect(shell).toHaveClass('ak-shell-painel');
    expect(shell.style.getPropertyValue('--ak-topbar-h')).toBe('65px');
    expect(olhados).toContain(topo);
    alturaDoTopo(topo, 112);
    act(() => aoMudar());
    expect(shell.style.getPropertyValue('--ak-topbar-h')).toBe('112px');
    rerender(conteudo(false));
    expect(shell).not.toHaveClass('ak-shell-painel');
    expect(shell.style.getPropertyValue('--ak-topbar-h')).toBe('');
    expect(parar).toHaveBeenCalled();
  });

  it('sem barra de cima, fica a altura padrão do CSS', () => {
    const { container } = render(conteudo(true, false));
    expect(container.querySelector<HTMLElement>('.ak-shell')!.style.getPropertyValue('--ak-topbar-h')).toBe('');
  });
});
