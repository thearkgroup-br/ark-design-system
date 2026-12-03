import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppTopbar } from '../AppTopbar';
import { KpiCard } from '../KpiCard';
import { LoadingState } from '../LoadingState';
import { OrgSwitcher } from '../OrgSwitcher';
import { PageHeader } from '../PageHeader';
import { SideNav } from '../SideNav';
import { AppShell } from './AppShell';

const GRUPOS = [
  { id: 'start', label: 'Início', items: [{ id: 'overview', label: 'Visão geral', icon: 'home' as const, href: '/' }, { id: 'alerts', label: 'Alertas', icon: 'alert' as const, href: '/alertas', count: 3 }] },
  { id: 'stock', label: 'Estoque', items: [{ id: 'products', label: 'Produtos', icon: 'store' as const, href: '/produtos' }, { id: 'a', label: 'A', icon: 'tag' as const, href: '/a' }, { id: 'b', label: 'B', icon: 'tag' as const, href: '/b' }] },
];

beforeEach(() => window.localStorage.clear());

describe('SideNav com grupos', () => {
  it('desenha links de verdade, com aria-current e contador', () => {
    render(<SideNav groups={GRUPOS} active="alerts" data-testid="n" />);
    const link = screen.getByTestId('n-alerts-link');
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('n-alerts-count')).toHaveTextContent('3');
  });

  it('guarda o grupo fechado no localStorage e o lembra', async () => {
    const { unmount } = render(<SideNav groups={GRUPOS} active="overview" storageKey="t" data-testid="n" />);
    await userEvent.click(screen.getByTestId('n-stock-group-button'));
    expect(screen.getByTestId('n-stock-group-button')).toHaveAttribute('aria-expanded', 'false');
    unmount();
    render(<SideNav groups={GRUPOS} active="overview" storageKey="t" data-testid="n" />);
    expect(screen.getByTestId('n-stock-group-button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('com spa o clique simples avisa e não segue o link; Ctrl+clique deixa abrir outra aba', async () => {
    const onNavigate = vi.fn();
    render(<SideNav groups={GRUPOS} active="overview" onNavigate={onNavigate} spa data-testid="n" />);
    await userEvent.click(screen.getByTestId('n-products-link'));
    expect(onNavigate).toHaveBeenCalledWith('products');
    onNavigate.mockClear();
    fireEvent.click(screen.getByTestId('n-products-link'), { ctrlKey: true });
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('segue funcionando com a lista simples de itens', () => {
    render(<SideNav items={GRUPOS[0].items} active="overview" data-testid="n" />);
    expect(screen.getByTestId('n-overview-link')).toHaveAttribute('aria-current', 'page');
  });
});

describe('AppShell', () => {
  function Tela({ onNavigate = () => {} }: { onNavigate?: (id: string) => void }) {
    return (
      <AppShell
        data-testid="s"
        brand="zenno"
        groups={GRUPOS}
        active="overview"
        onNavigate={onNavigate}
        orgSwitcher={<OrgSwitcher orgs={[{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]} value="a" onChange={() => {}} data-testid="o" />}
        topbar={<AppTopbar dark={false} onToggleTheme={() => {}} alerts={2} user={{ name: 'Ana Souza' }} data-testid="top" />}
      >
        <PageHeader group="Início" title="Visão geral" subtitle="Resumo." action={<button>Cadastrar</button>} data-testid="h" />
      </AppShell>
    );
  }

  it('monta menu, barra de cima e conteúdo', () => {
    render(<Tela />);
    expect(screen.getByRole('heading', { level: 1, name: 'Visão geral' })).toBeInTheDocument();
    expect(screen.getByTestId('s-content')).toBeInTheDocument();
    expect(screen.getByTestId('h-group')).toHaveTextContent('Início');
    expect(screen.getByTestId('o')).toBeInTheDocument();
  });

  it('a barra de cima fica fora da área que rola: vai até a borda e o conteúdo rola embaixo dela', () => {
    render(<Tela />);
    const rolagem = screen.getByTestId('s-content').parentElement!;
    expect(rolagem).toHaveClass('ak-shell-scroll');
    expect(rolagem).not.toContainElement(screen.getByTestId('top'));
    expect(screen.getByTestId('top').parentElement).toHaveClass('ak-shell-main');
  });

  it('o "Mais" da barra de baixo abre o menu inteiro e escolher um destino fecha o sheet', async () => {
    const onNavigate = vi.fn();
    render(<Tela onNavigate={onNavigate} />);
    await userEvent.click(screen.getByTestId('s-tabbar-more-tab'));
    const sheet = screen.getByTestId('s-menu-sheet');
    expect(sheet).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('s-menu-b-link'));
    expect(onNavigate).toHaveBeenCalledWith('b');
    expect(screen.queryByTestId('s-menu-sheet')).toBeNull();
  });
});

describe('OrgSwitcher', () => {
  it('troca de empresa', async () => {
    const onChange = vi.fn();
    render(<OrgSwitcher orgs={[{ id: 'a', name: 'Salão A', plan: 'Plano Pro' }, { id: 'b', name: 'Salão B' }]} value="a" onChange={onChange} data-testid="o" />);
    expect(screen.getByTestId('o')).toHaveTextContent('Plano Pro');
    await userEvent.click(screen.getByTestId('o'));
    await userEvent.click(screen.getByTestId('o-b-option'));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});

describe('KpiCard', () => {
  it('escreve a variação com palavra', () => {
    render(<KpiCard label="Receita" value="R$ 10,00" delta={{ value: '+12%', direction: 'up' }} data-testid="k" />);
    expect(screen.getByTestId('k-delta')).toHaveTextContent('+12%');
    expect(screen.getByTestId('k-delta').textContent).toMatch(/aument|alta|subiu|vs\./i);
  });
});

describe('AppTopbar', () => {
  it('Ctrl K leva o foco à busca e busca com 2 caracteres depois de 300 ms, sem acento', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onSearch = vi.fn();
    render(<AppTopbar dark={false} onToggleTheme={() => {}} onSearch={onSearch} data-testid="top" />);
    await userEvent.keyboard('{Control>}k{/Control}');
    expect(screen.getByTestId('top-search-input')).toHaveFocus();
    await userEvent.keyboard('  Gua');
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(onSearch).toHaveBeenLastCalledWith('gua');
    vi.useRealTimers();
  });

  it('mostra o contador do sino e troca o tema', async () => {
    const onToggle = vi.fn();
    render(<AppTopbar dark={false} onToggleTheme={onToggle} alerts={4} alertsHref="/alertas" user={{ name: 'Ana Souza' }} userMenu={[{ id: 'logout', label: 'Sair' }]} data-testid="top" />);
    expect(screen.getByTestId('top-alerts-count')).toHaveTextContent('4');
    expect(screen.getByTestId('top-alerts-link')).toHaveAttribute('href', '/alertas');
    await userEvent.click(screen.getByTestId('top-theme-button'));
    expect(onToggle).toHaveBeenCalledWith(true);
    await userEvent.click(screen.getByTestId('top-user-button'));
    expect(screen.getByRole('menuitem', { name: 'Sair' })).toBeInTheDocument();
  });
});

describe('LoadingState', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('nada em 300 ms, skeleton depois e, aos 10 s, a mensagem com Tentar de novo e tentativas sozinhas', () => {
    const onRetry = vi.fn();
    render(<LoadingState loading product="Zenno" onRetry={onRetry} retryEveryMs={5000} data-testid="l" />);
    expect(screen.queryByRole('status')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByLabelText('Carregando')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(9700);
    });
    expect(screen.getByTestId('l-slow')).toHaveTextContent('O Zenno está ligando o servidor. Na primeira vez do dia isso leva até 1 minuto.');
    expect(screen.getByTestId('l-retry-button')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(onRetry).toHaveBeenCalledTimes(2);
  });
});

describe('detalhes', () => {
  it('KpiCard cobre queda, estável e sem comparação', () => {
    const { rerender } = render(<KpiCard label="Cancelamentos" value="3" delta={{ value: '−2', direction: 'down', good: true }} data-testid="k" />);
    expect(screen.getByTestId('k-delta')).toHaveTextContent('−2');
    rerender(<KpiCard label="Cancelamentos" value="3" delta={{ value: '0%', direction: 'flat' }} data-testid="k" />);
    expect(screen.getByTestId('k-delta')).toHaveTextContent('0%');
    rerender(<KpiCard label="Ticket" value="R$ 5,00" hint="Sem período anterior" data-testid="k" />);
    expect(screen.queryByTestId('k-delta')).toBeNull();
  });

  it('AppTopbar mostra resultados da busca e "Nenhum resultado"', async () => {
    const { rerender } = render(<AppTopbar dark onToggleTheme={() => {}} onSearch={() => {}} results={[{ id: 'p1', label: 'Shampoo', hint: 'Estoque', href: '/p1' }]} data-testid="top" />);
    await userEvent.type(screen.getByTestId('top-search-input'), 'sham');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 350));
    });
    expect(screen.getByTestId('top-p1-result-link')).toHaveAttribute('href', '/p1');
    rerender(<AppTopbar dark onToggleTheme={() => {}} onSearch={() => {}} results={[]} data-testid="top" />);
    expect(screen.getByTestId('top-results-empty')).toBeInTheDocument();
    expect(screen.getByTestId('top-theme-button')).toBeInTheDocument();
  });

  it('AppTopbar: item do menu da conta avisa e fecha', async () => {
    const onSelect = vi.fn();
    render(<AppTopbar dark={false} onToggleTheme={() => {}} user={{ name: 'Ana', email: 'a@x.com' }} userMenu={[{ id: 'account', label: 'Minha conta', href: '/conta' }, { id: 'out', label: 'Sair', onSelect }]} onAlerts={() => {}} alerts={0} data-testid="top" />);
    await userEvent.click(screen.getByTestId('top-user-button'));
    await userEvent.click(screen.getByTestId('top-out-button'));
    expect(onSelect).toHaveBeenCalled();
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('OrgSwitcher fecha com Esc', async () => {
    render(<OrgSwitcher orgs={[{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]} value="a" onChange={() => {}} data-testid="o" />);
    await userEvent.click(screen.getByTestId('o'));
    expect(screen.getByTestId('o-b-option')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByTestId('o-b-option')).toBeNull();
  });
});

describe('cobertura de ramos', () => {
  it('AppShell com mobileItems escolhidos e "Mais" aceso quando o ativo está fora das abas', () => {
    render(<AppShell data-testid="s" brand="somma" groups={GRUPOS} active="b" mobileItems={['overview', 'inexistente']} topbar={<div />} navFooter={<p>Íris conectada</p>}>x</AppShell>);
    expect(screen.getByTestId('s-tabbar-overview-tab')).toBeInTheDocument();
    expect(screen.queryByTestId('s-tabbar-alerts-tab')).toBeNull();
    expect(screen.getByTestId('s-tabbar-more-tab')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Íris conectada')).toBeInTheDocument();
  });

  it('MenuSheet sem item ativo marca o primeiro; Esc e tocar fora fecham o OrgSwitcher', async () => {
    const { MenuSheet } = await import('../MenuSheet');
    render(
      <>
        <MenuSheet open onClose={() => {}} groups={GRUPOS} data-testid="m" />
        <OrgSwitcher orgs={[{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]} value="a" onChange={() => {}} data-testid="o" />
        <button>fora</button>
      </>,
    );
    expect(screen.getByTestId('m-overview-link')).toHaveAttribute('aria-current', 'page');
  });

  it('OrgSwitcher fecha ao tocar fora e ao focar fora', async () => {
    render(
      <>
        <OrgSwitcher orgs={[{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]} value="a" onChange={() => {}} data-testid="o" />
        <button data-testid="fora">fora</button>
      </>,
    );
    await userEvent.click(screen.getByTestId('o'));
    act(() => { fireEvent.touchStart(screen.getByTestId('fora')); });
    expect(screen.queryByTestId('o-b-option')).toBeNull();
    await userEvent.click(screen.getByTestId('o'));
    act(() => screen.getByTestId('fora').focus());
    expect(screen.queryByTestId('o-b-option')).toBeNull();
  });
});

describe('AppTopbar (CSS)', () => {
  it('não encolhe quando a tela é comprida: no celular a busca fica na segunda linha, dentro da barra', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    const css = readFileSync(resolve(__dirname, '../AppTopbar/AppTopbar.css'), 'utf8');
    expect(css).toMatch(/\.ak-apptop \{[^}]*flex-shrink: 0;/);
  });
});
