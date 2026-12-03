import { useEffect, useRef, useState, type ReactNode } from 'react';
import { renderIcon } from '../../icons/icons';
import { normalizarBusca, testIdParte, useIdDoDom, usePopover, useTermoDeBusca, type TestIdProps } from '../../utils';
import { Avatar } from '../Avatar/Avatar';
import { SearchField } from '../SearchField/SearchField';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';

export interface SearchResult {
  id: string;
  label: string;
  /** Segunda linha: onde fica ("Estoque"). */
  hint?: string;
  href?: string;
  onSelect?: () => void;
}

export interface UserMenuItem {
  id: string;
  label: string;
  href?: string;
  onSelect?: () => void;
  /** Aparece, mas não dá para escolher (ex.: "Sair (precisa de internet)"). */
  disabled?: boolean;
}

export interface AppTopbarProps extends TestIdProps {
  /** Logo mostrado só no celular, onde o menu lateral não aparece. */
  brand?: ReactNode;
  /** Busca global. Dispara `onSearch` 300 ms depois de parar de digitar, com 2 caracteres ou mais, sem maiúsculas, acento nem espaço extra. */
  onSearch?: (term: string) => void;
  /** Resultados da busca; aparecem enquanto há termo. Vazio (`[]`) mostra "Nenhum resultado". */
  results?: SearchResult[];
  searchPlaceholder?: string;
  /** Quantidade de alertas (sino). */
  alerts?: number;
  alertsHref?: string;
  onAlerts?: () => void;
  dark: boolean;
  onToggleTheme: (dark: boolean) => void;
  user?: { name: string; email?: string };
  userMenu?: UserMenuItem[];
  /** Ação primária da tela à esquerda do sino (ex.: um botão "Cadastrar"). */
  actions?: ReactNode;
}

/** Barra de cima do painel, fixa (sticky) na área da direita. O data-testid vai no header; as partes ganham `{base}-search`, `-alerts-link`, `-theme-button` e `-user-button`. */
export function AppTopbar({
  brand,
  onSearch,
  results,
  searchPlaceholder = 'Buscar',
  alerts = 0,
  alertsHref,
  onAlerts,
  dark,
  onToggleTheme,
  user,
  userMenu = [],
  actions,
  'data-testid': testId,
}: AppTopbarProps) {
  const [texto, setTexto] = useState('');
  const termo = useTermoDeBusca(texto);
  const campo = useRef<HTMLInputElement>(null);
  const aviso = useRef(onSearch);
  const [fechouBusca, setFechouBusca] = useState(false);
  const { aberto: menuAberto, alternar: alternarMenu, fechar: fecharMenu, raiz: raizDoMenu } = usePopover();
  const menuId = useIdDoDom('ak-usermenu');

  useEffect(() => {
    aviso.current = onSearch;
  }, [onSearch]);
  useEffect(() => {
    aviso.current?.(termo);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- termo novo reabre a lista de resultados
    setFechouBusca(false);
  }, [termo]);
  useEffect(() => {
    const aoTecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        campo.current?.focus();
        campo.current?.select();
      }
    };
    document.addEventListener('keydown', aoTecla);
    return () => document.removeEventListener('keydown', aoTecla);
  }, []);

  const mostrarLista = results !== undefined && termo !== '' && !fechouBusca;
  const alertasTexto = alerts > 0 ? `Alertas, ${alerts} ${alerts === 1 ? 'novo' : 'novos'}` : 'Alertas';
  const sino = (
    <>
      {renderIcon('alert', 20)}
      {alerts > 0 && (
        <span className="ak-apptop-pill" data-testid={testIdParte(testId, 'alerts-count')}>
          {alerts > 99 ? '99+' : alerts}
        </span>
      )}
    </>
  );

  return (
    <header className="ak-apptop" data-testid={testId}>
      {brand && <div className="ak-apptop-brand">{brand}</div>}
      <div
        className="ak-apptop-search"
        onKeyDown={(e) => {
          if (e.key === 'Escape') setFechouBusca(true);
        }}
      >
        <SearchField
          ref={campo}
          label="Buscar no sistema"
          hideLabel
          placeholder={`${searchPlaceholder} (Ctrl K)`}
          value={texto}
          onChange={setTexto}
          data-testid={testIdParte(testId, 'search-input')}
        />
        {mostrarLista && (
          <ul className="ak-apptop-results" aria-label="Resultados da busca" data-testid={testIdParte(testId, 'results-list')}>
            {results.length === 0 && (
              <li className="ak-apptop-noresult" data-testid={testIdParte(testId, 'results-empty')}>
                Nenhum resultado para “{normalizarBusca(texto)}”. Tente outra palavra.
              </li>
            )}
            {results.map((r) => (
              <li key={r.id}>
                {r.href ? (
                  <a className="ak-apptop-result" href={r.href} onClick={r.onSelect} data-testid={testIdParte(testId, `${r.id}-result-link`)}>
                    <span>{r.label}</span>
                    {r.hint && <span className="ak-apptop-hint">{r.hint}</span>}
                  </a>
                ) : (
                  <button type="button" className="ak-apptop-result" onClick={r.onSelect} data-testid={testIdParte(testId, `${r.id}-result-button`)}>
                    <span>{r.label}</span>
                    {r.hint && <span className="ak-apptop-hint">{r.hint}</span>}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="ak-apptop-actions">
        {actions}
        {alertsHref ? (
          <a className="ak-apptop-icon" href={alertsHref} aria-label={alertasTexto} onClick={onAlerts} data-testid={testIdParte(testId, 'alerts-link')}>
            {sino}
          </a>
        ) : (
          <button type="button" className="ak-apptop-icon" aria-label={alertasTexto} onClick={onAlerts} data-testid={testIdParte(testId, 'alerts-button')}>
            {sino}
          </button>
        )}
        <ThemeToggle dark={dark} onChange={onToggleTheme} data-testid={testIdParte(testId, 'theme-button')} />
        {user && (
          <div className="ak-apptop-user" ref={raizDoMenu}>
            <button
              type="button"
              className="ak-apptop-avatar"
              aria-haspopup="menu"
              aria-expanded={menuAberto}
              aria-controls={menuAberto ? menuId : undefined}
              aria-label={`Menu de ${user.name}`}
              onClick={alternarMenu}
              data-testid={testIdParte(testId, 'user-button')}
            >
              <Avatar name={user.name} size={36} />
            </button>
            {menuAberto && (
              <div className="ak-apptop-menu" id={menuId} role="menu" aria-label="Conta">
                <div className="ak-apptop-who">
                  <strong>{user.name}</strong>
                  {user.email && <span>{user.email}</span>}
                </div>
                {userMenu.map((m) =>
                  m.href && !m.disabled ? (
                    <a key={m.id} role="menuitem" className="ak-apptop-item" href={m.href} onClick={() => { fecharMenu(); m.onSelect?.(); }} data-testid={testIdParte(testId, `${m.id}-link`)}>
                      {m.label}
                    </a>
                  ) : (
                    <button key={m.id} type="button" role="menuitem" disabled={m.disabled} className="ak-apptop-item" onClick={() => { fecharMenu(); m.onSelect?.(); }} data-testid={testIdParte(testId, `${m.id}-${m.href ? 'link' : 'button'}`)}>
                      {m.label}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
