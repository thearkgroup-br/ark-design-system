import { forwardRef, type ChangeEvent, type FocusEvent } from 'react';
import { renderIcon } from '../../icons/icons';
import { useControllable } from '../../utils';
import { FieldShell, fieldAria, type FieldBaseProps } from '../Field/FieldShell';

/** `group` agrupa as opções num `<optgroup>` com esse título (nativo: o leitor de tela anuncia o grupo). */
export type SelectOption = string | { value: string; label: string; group?: string };

export interface SelectProps extends FieldBaseProps {
  options: SelectOption[];
  /** Diz a ação: "Escolha uma opção", "Escolha o motivo". */
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void;
  onBlur?: (e: FocusEvent<HTMLSelectElement>) => void;
  name?: string;
}

const valorDaOpcao = (o: SelectOption | undefined) => (o === undefined ? '' : typeof o === 'string' ? o : o.value);

const grupoDaOpcao = (o: SelectOption) => (typeof o === 'string' ? undefined : o.group);

const opcao = (o: SelectOption) => (
  <option key={valorDaOpcao(o)} value={valorDaOpcao(o)}>
    {typeof o === 'string' ? o : o.label}
  </option>
);

/** Sem grupo, a opção fica solta; o grupo entra onde aparece a primeira opção dele. */
function opcoesAgrupadas(options: SelectOption[]) {
  const feitos = new Set<string>();
  return options.map((o) => {
    const grupo = grupoDaOpcao(o);
    if (!grupo) return opcao(o);
    if (feitos.has(grupo)) return null;
    feitos.add(grupo);
    return (
      <optgroup key={`grupo:${grupo}`} label={grupo}>
        {options.filter((item) => grupoDaOpcao(item) === grupo).map(opcao)}
      </optgroup>
    );
  });
}

/** Lista de opções nativa (no celular abre a roda do sistema). O data-testid vai no select. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(props, ref) {
  const { id, hint, error, options, placeholder, disabled, required, value, defaultValue, onChange, onBlur, name } = props;
  const [atual, definir] = useControllable<string, [ChangeEvent<HTMLSelectElement>]>(
    value,
    defaultValue ?? (placeholder ? '' : valorDaOpcao(options[0])),
    onChange && ((_v, e) => onChange(e)),
  );
  return (
    <FieldShell {...props}>
      <div className="ak-select">
        <select
          ref={ref}
          id={id}
          name={name}
          className="ak-input"
          value={atual}
          onChange={(e) => definir(e.target.value, e)}
          onBlur={onBlur}
          required={required}
          disabled={disabled}
          data-testid={props['data-testid']}
          {...fieldAria({ id, hint, error })}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {opcoesAgrupadas(options)}
        </select>
        <span className="ak-select-ico">{renderIcon('chevronDown', 18)}</span>
      </div>
    </FieldShell>
  );
});
