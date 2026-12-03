import { render, screen } from '@testing-library/react';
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
