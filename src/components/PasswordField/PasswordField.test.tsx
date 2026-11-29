import { fireEvent, render, screen } from '@testing-library/react';
import { PasswordField } from './PasswordField';

const campo = () => screen.getByTestId('iris-x-password-input') as HTMLInputElement;
const olho = () => screen.getByTestId('iris-x-password-visibility-button');
const montar = () =>
  render(
    <form onSubmit={(e) => e.preventDefault()}>
      <PasswordField id="senha" label="Senha" data-testid="iris-x-password-input" />
      <button type="submit">Entrar</button>
    </form>,
  );

describe('PasswordField (IRIS-426)', () => {
  it('começa escondida, com o rótulo ligado ao campo', () => {
    montar();
    expect(campo()).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText('Senha')).toBe(campo());
    expect(olho()).toHaveAccessibleName('Mostrar senha');
  });

  it('o olho mostra e esconde, e o nome do botão diz o que ele faz', () => {
    montar();
    fireEvent.click(olho());
    expect(campo()).toHaveAttribute('type', 'text');
    expect(olho()).toHaveAccessibleName('Ocultar senha');
    fireEvent.click(olho());
    expect(campo()).toHaveAttribute('type', 'password');
    expect(olho()).toHaveAccessibleName('Mostrar senha');
  });

  it('é um botão de verdade, alcançável pelo teclado e que não envia o formulário', () => {
    montar();
    expect(olho().tagName).toBe('BUTTON');
    expect(olho()).toHaveAttribute('type', 'button');
    expect(olho()).not.toHaveAttribute('tabindex', '-1');
  });

  it('ao enviar o formulário, a senha volta a ficar escondida', () => {
    montar();
    fireEvent.click(olho());
    fireEvent.click(screen.getByText('Entrar'));
    expect(campo()).toHaveAttribute('type', 'password');
  });

  it('mostrar a senha não ajuda o teclado a corrigir nem a pôr maiúscula', () => {
    montar();
    fireEvent.click(olho());
    expect(campo()).toHaveAttribute('autocapitalize', 'none');
    expect(campo()).toHaveAttribute('autocorrect', 'off');
    expect(campo()).toHaveAttribute('spellcheck', 'false');
  });

  it('repassa valor, mudança, erro e o ref', () => {
    const mudou = vi.fn();
    const ref = { current: null as HTMLInputElement | null };
    render(<PasswordField ref={ref} id="s" label="Senha" error="Digite a senha." onChange={mudou} data-testid="iris-x-password-input" />);
    fireEvent.change(campo(), { target: { value: 'abc12345' } });
    expect(mudou).toHaveBeenCalled();
    expect(ref.current).toBe(campo());
    expect(campo()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('iris-x-password-error')).toHaveTextContent('Digite a senha.');
  });

  it('desabilitado, o olho também não age', () => {
    render(<PasswordField id="s" label="Senha" disabled data-testid="iris-x-password-input" />);
    expect(olho()).toBeDisabled();
  });
});
