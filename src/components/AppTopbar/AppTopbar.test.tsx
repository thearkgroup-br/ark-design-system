import { render, screen } from '@testing-library/react';
import { act } from 'react';
import userEvent from '@testing-library/user-event';
import { AppTopbar } from './AppTopbar';

describe('AppTopbar: menu da conta', () => {
  it('item desativado aparece e não faz nada; com endereço, vira botão desativado', async () => {
    const aoSair = vi.fn();
    render(
      <AppTopbar
        data-testid="t"
        dark={false}
        onToggleTheme={() => {}}
        user={{ name: 'Maria Silva' }}
        userMenu={[
          { id: 'logout', label: 'Sair (precisa de internet)', disabled: true, onSelect: aoSair },
          { id: 'profile', label: 'Minha conta', href: '/perfil', disabled: true },
          { id: 'help', label: 'Ajuda', href: '/ajuda' },
        ]}
      />,
    );
    await userEvent.click(screen.getByTestId('t-user-button'));
    expect(screen.getByTestId('t-logout-button')).toBeDisabled();
    await userEvent.click(screen.getByTestId('t-logout-button'));
    expect(aoSair).not.toHaveBeenCalled();
    expect(screen.getByTestId('t-profile-link')).toBeDisabled();
    expect(screen.getByTestId('t-help-link')).toHaveAttribute('href', '/ajuda');
  });
});

describe('AppTopbar: busca pelo teclado (GES-136)', () => {
  const montar = async () => {
    const abrir = [vi.fn(), vi.fn()];
    render(
      <AppTopbar
        data-testid="t"
        dark={false}
        onToggleTheme={() => {}}
        results={[
          { id: 'a', label: 'Ana', onSelect: abrir[0] },
          { id: 'b', label: 'Bia', onSelect: abrir[1] },
        ]}
      />,
    );
    const campo = screen.getByTestId('t-search-input');
    await userEvent.type(campo, 'an');
    await screen.findByTestId('t-results-list');
    return { campo, abrir };
  };
  const ativo = () => document.querySelector('[aria-current="true"]')?.textContent;

  it('as setas andam pela lista, dando a volta, e o item ativo fica destacado', async () => {
    await montar();
    expect(ativo()).toBe('Ana');
    await userEvent.keyboard('{ArrowDown}');
    expect(ativo()).toBe('Bia');
    expect(screen.getByTestId('t-b-result-button')).toHaveClass('ak-apptop-result-active');
    await userEvent.keyboard('{ArrowDown}');
    expect(ativo()).toBe('Ana');
    await userEvent.keyboard('{ArrowUp}');
    expect(ativo()).toBe('Bia');
  });

  it('Enter abre o item ativo e fecha a lista', async () => {
    const { abrir } = await montar();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(abrir[1]).toHaveBeenCalledTimes(1);
    expect(abrir[0]).not.toHaveBeenCalled();
    expect(screen.queryByTestId('t-results-list')).not.toBeInTheDocument();
  });

  it('clicar num resultado fecha a lista; focar o campo de novo a reabre', async () => {
    const { campo, abrir } = await montar();
    await userEvent.click(screen.getByTestId('t-a-result-button'));
    expect(abrir[0]).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('t-results-list')).not.toBeInTheDocument();
    act(() => campo.blur());
    await userEvent.click(campo);
    expect(screen.getByTestId('t-results-list')).toBeInTheDocument();
  });

  it('Esc fecha sem apagar o texto, e a seta reabre', async () => {
    const { campo } = await montar();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByTestId('t-results-list')).not.toBeInTheDocument();
    expect(campo).toHaveValue('an');
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByTestId('t-results-list')).toBeInTheDocument();
  });

  it('no celular o texto do campo não fala em Ctrl K', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    render(<AppTopbar data-testid="m" dark={false} onToggleTheme={() => {}} searchPlaceholder="Buscar cliente" />);
    expect(screen.getByTestId('m-search-input')).toHaveAttribute('placeholder', 'Buscar cliente');
    vi.unstubAllGlobals();
  });

  it('no computador o texto do campo mostra o atalho', () => {
    render(<AppTopbar data-testid="d" dark={false} onToggleTheme={() => {}} />);
    expect(screen.getByTestId('d-search-input')).toHaveAttribute('placeholder', 'Buscar (Ctrl K)');
  });
});
