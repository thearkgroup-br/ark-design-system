import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { testIdParte, useTexto } from '../../utils';
import { FieldShell, fieldAria } from '../Field/FieldShell';
import { IconButton } from '../IconButton';
import type { TextFieldProps } from '../TextField';

export type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'multiline' | 'showCount' | 'inputMode'>;

/**
 * Campo de senha com o botão de olho. Começa escondida e volta a esconder quando o formulário é enviado; ao sair da
 * tela o campo é desmontado, então volta escondido também. O data-testid vai no input.
 */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { id, label, hint, error, optional, disabled, 'data-testid': testId, ...nativos },
  ref,
) {
  const tx = useTexto();
  const [visivel, setVisivel] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);

  useEffect(() => {
    const formulario = input.current?.form;
    if (!formulario) return;
    const esconder = () => setVisivel(false);
    formulario.addEventListener('submit', esconder);
    return () => formulario.removeEventListener('submit', esconder);
  }, []);

  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} data-testid={testId}>
      <span className="ak-password">
        <input
          {...(nativos as React.InputHTMLAttributes<HTMLInputElement>)}
          ref={input}
          id={id}
          className="ak-input"
          type={visivel ? 'text' : 'password'}
          disabled={disabled}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          data-testid={testId}
          {...fieldAria({ id, hint, error })}
        />
        <IconButton
          icon={visivel ? 'eyeOff' : 'eye'}
          label={tx(visivel ? 'Ocultar senha' : 'Mostrar senha')}
          variant="plain"
          disabled={disabled}
          aria-controls={id}
          onClick={() => setVisivel((v) => !v)}
          data-testid={testIdParte(testId, 'visibility-button')}
        />
      </span>
    </FieldShell>
  );
});
