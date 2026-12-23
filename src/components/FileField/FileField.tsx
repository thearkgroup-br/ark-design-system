import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { testIdParte, useTexto } from '../../utils';
import { FieldShell, fieldAria, type FieldBaseProps } from '../Field/FieldShell';

type AtributosNativos = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type' | 'value' | 'defaultValue' | 'multiple' | 'children' | 'size'>;

export interface FileFieldProps extends FieldBaseProps, AtributosNativos {}

/**
 * Escolha de um arquivo, com rótulo, nome do arquivo escolhido e erro abaixo. O input nativo continua sendo o controle
 * (foco, Tab, Enter e Espaço), transparente por cima do desenho. O data-testid e os atributos nativos vão no input.
 */
export const FileField = forwardRef<HTMLInputElement, FileFieldProps>(function FileField(
  { id, label, hint, error, optional, disabled, onChange, 'data-testid': testId, ...nativos },
  ref,
) {
  const tx = useTexto();
  const [nome, setNome] = useState<string | null>(null);
  const idDoNome = `${id}-name`;

  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} data-testid={testId}>
      <span className="ak-file">
        <input
          {...nativos}
          ref={ref}
          id={id}
          type="file"
          className="ak-file-input"
          disabled={disabled}
          onChange={(e) => {
            setNome(e.target.files?.[0]?.name ?? null);
            onChange?.(e);
          }}
          data-testid={testId}
          {...fieldAria({ id, hint, error }, idDoNome)}
        />
        <span className="ak-file-button" aria-hidden="true">
          {tx('Escolher arquivo')}
        </span>
        <span id={idDoNome} className="ak-file-name" data-testid={testIdParte(testId, 'name')}>
          {nome ?? tx('Nenhum arquivo')}
        </span>
      </span>
    </FieldShell>
  );
});
