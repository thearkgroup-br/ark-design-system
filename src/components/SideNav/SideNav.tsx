import type { ReactNode } from 'react';
import { renderIcon } from '../../icons/icons';
import { testIdParte, useControllable, useIdDoDom, useTexto, type TestIdProps } from '../../utils';
import { Logo, type Marca } from '../Logo/Logo';
import { Destino, itemAtual, type NavItem } from '../TabBar/navegacao';
import { GRUPOS_CHAVE_PADRAO, GruposDeNavegacao, type NavGroup } from './grupos';

export interface SideNavProps extends TestIdProps {
  /** Lista simples de destinos. Com `groups`, vale `groups`. */
  items?: NavItem[];
  /** Destinos em grupos (título em caixa alta, abrem e fecham). */
  groups?: NavGroup[];
  active?: string;
  onNavigate?: (id: string) => void;
  brand?: Marca;
  brandName?: string;
  /** Logo da marca como link (ex.: para o início). */
  brandHref?: string;
  /** Entre a marca e a lista: o botão de troca de empresa (OrgSwitcher). */
  header?: ReactNode;
  footer?: ReactNode;
  /** Nome da navegação para o leitor de tela. Padrão "Menu do painel". */
  label?: string;
  /** Prefixo do localStorage onde cada grupo guarda se está aberto. Sem ele, o estado não persiste. */
  storageKey?: string;
  /** Links navegam pelo app, sem recarregar a página (Ctrl+clique continua abrindo em outra aba). */
  spa?: boolean;
}

/**
 * Menu lateral do painel no computador. Os itens com `href` são `<a>` de verdade; o ativo leva `aria-current="page"`.
 * O data-testid vai no nav; cada item ganha `{base}-{id}-link` e o grupo `{base}-{id}-group-button`.
 */
export function SideNav({ items = [], groups, active, onNavigate, brand, brandName, brandHref, header, footer, label, storageKey, spa, 'data-testid': testId }: SideNavProps) {
  const tx = useTexto();
  const idBase = useIdDoDom('ak-nav');
  const todos = groups ? groups.flatMap((g) => g.items) : items;
  const [escolhido, definir] = useControllable<string>(active, todos[0]?.id ?? '', onNavigate);
  const atual = itemAtual(todos, escolhido);
  const logo = brand && <Logo brand={brand} size={26} name={brandName} />;
  return (
    <nav className="ak-sidenav" aria-label={label || tx('Menu do painel')} data-testid={testId}>
      {brand && (
        <div className="ak-sidenav-brand">
          {brandHref ? (
            <a href={brandHref} className="ak-sidenav-brandlink" data-testid={testIdParte(testId, 'brand-link')}>
              {logo}
            </a>
          ) : (
            logo
          )}
        </div>
      )}
      {header && <div className="ak-sidenav-header">{header}</div>}
      {groups ? (
        <GruposDeNavegacao groups={groups} atual={atual} aoEscolher={definir} storageKey={storageKey ?? GRUPOS_CHAVE_PADRAO} idBase={idBase} testId={testId} spa={spa} />
      ) : (
        <ul className="ak-sidenav-list">
          {items.map((t) => (
            <li key={t.id}>
              <Destino item={t} atual={t.id === atual} className="ak-sidenav-item" testId={testIdParte(testId, `${t.id}-link`)} aoEscolher={definir} semRecarregar={spa}>
                {renderIcon(t.icon, 20)}
                <span className="ak-sidenav-label">{t.label}</span>
                {t.count != null && (
                  <span className="ak-sidenav-count" data-testid={testIdParte(testId, `${t.id}-count`)}>
                    {t.count}
                  </span>
                )}
              </Destino>
            </li>
          ))}
        </ul>
      )}
      {footer && <div className="ak-sidenav-footer">{footer}</div>}
    </nav>
  );
}
