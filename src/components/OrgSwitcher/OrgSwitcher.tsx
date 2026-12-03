import { renderIcon } from '../../icons/icons';
import { testIdParte, useIdDoDom, usePopover, type TestIdProps } from '../../utils';

export interface Org {
  /** Chave fixa da empresa (vira parte do data-testid: `{base}-{id}-option`). */
  id: string;
  name: string;
  /** Plano da empresa ("Plano Pro"). */
  plan?: string;
}

export interface OrgSwitcherProps extends TestIdProps {
  orgs: Org[];
  /** Id da empresa atual. */
  value: string;
  onChange: (id: string) => void;
}

/**
 * Botão de troca de empresa (nome + plano) para o topo do menu. Só aparece com mais de uma empresa; com uma, não desenha nada.
 * O data-testid vai no botão; cada empresa da lista ganha `{base}-{id}-option`.
 */
export function OrgSwitcher({ orgs, value, onChange, 'data-testid': testId }: OrgSwitcherProps) {
  const { aberto, alternar, fechar, raiz } = usePopover();
  const listaId = useIdDoDom('ak-org');
  if (orgs.length < 2) return null;
  const atual = orgs.find((o) => o.id === value) ?? orgs[0];
  return (
    <div className="ak-org" ref={raiz}>
      <button
        type="button"
        className="ak-org-btn"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={aberto ? listaId : undefined}
        onClick={alternar}
        data-testid={testId}
      >
        <span className="ak-org-text">
          <span className="ak-org-name">{atual.name}</span>
          {atual.plan && <span className="ak-org-plan">{atual.plan}</span>}
        </span>
        {renderIcon('chevronDown', 18)}
      </button>
      {aberto && (
        <ul className="ak-org-list" id={listaId} role="listbox" aria-label="Trocar de empresa">
          {orgs.map((o) => (
            <li key={o.id} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={o.id === atual.id}
                className="ak-org-option"
                onClick={() => {
                  fechar();
                  if (o.id !== atual.id) onChange(o.id);
                }}
                data-testid={testIdParte(testId, `${o.id}-option`)}
              >
                <span className="ak-org-text">
                  <span className="ak-org-name">{o.name}</span>
                  {o.plan && <span className="ak-org-plan">{o.plan}</span>}
                </span>
                {o.id === atual.id && renderIcon('check', 18)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
