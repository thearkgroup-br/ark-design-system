import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { renderIcon } from '../../icons/icons';
import { normalizarBusca, testIdParte, useIdDoDom, usePopover, useTermoDeBusca, useTexto, type TestIdProps } from '../../utils';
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

/** Mesmo corte do AppTopbar.css: abaixo dele não há teclado para o atalho. */
const CELULAR = '(max-width: 859px)';

function useCelular(): boolean {
  const consulta = () => (typeof window.matchMedia === 'function' ? window.matchMedia(CELULAR) : undefined);
  const [celular, setCelular] = useState(() => consulta()?.matches ?? false);
  useEffect(() => {
    const midia = consulta();
    const mudou = () => setCelular(midia?.matches ?? false);
    midia?.addEventListener('change', mudou);
    return () => midia?.removeEventListener('change', mudou);
  }, []);
  return celular;
}

/** Barra de cima do painel, fixa (sticky) na área da direita. O data-testid vai no header; as partes ganham `{base}-search`, `-alerts-link`, `-theme-button` e `-user-button`. */
export function AppTopbar({
  brand,
  onSearch,
  results,
  searchPlaceholder: dica,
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
  const tx = useTexto();
  const searchPlaceholder = dica ?? tx('Buscar');
  const [texto, setTexto] = useState('');
  const termo = useTermoDeBusca(texto);
  const campo = useRef<HTMLInputElement>(null);
  const aviso = useRef(onSearch);
  const [fechouBusca, setFechouBusca] = useState(false);
  const [indice, setIndice] = useState(0);
  const lista = useRef<HTMLUListElement>(null);
  const celular = useCelular();
  const { aberto: menuAberto, alternar: alternarMenu, fechar: fecharMenu, raiz: raizDoMenu } = usePopover();
  const menuId = useIdDoDom('ak-usermenu');

  useEffect(() => {
    aviso.current = onSearch;
  }, [onSearch]);
  useEffect(() => {
    aviso.current?.(termo);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- termo novo reabre a lista de resultados
    setFechouBusca(false);
    setIndice(0);
  }, [termo]);
  useEffect(() => {
    const aoTecla = (e: globalThis.KeyboardEvent) => {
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
  // A lista pode encolher com o mesmo termo (dados novos): o ativo não passa do fim.
  const ativo = Math.min(indice, Math.max((results?.length ?? 0) - 1, 0));
  const itemDaLista = (i: number) => lista.current?.querySelectorAll<HTMLElement>('.ak-apptop-result')[i];
  const andar = (passo: number) => {
    const total = results?.length ?? 0;
    if (!total) return;
    const proximo = (ativo + passo + total) % total;
    setIndice(proximo);
    itemDaLista(proximo)?.scrollIntoView?.({ block: 'nearest' });
  };
  const teclaNaBusca = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      if (mostrarLista) e.preventDefault(); // o type="search" apagaria o texto
      setFechouBusca(true);
      return;
    }
    if (!(e.target instanceof HTMLInputElement) || results === undefined || termo === '') return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (fechouBusca) setFechouBusca(false);
      else andar(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' && mostrarLista) {
      e.preventDefault();
      itemDaLista(ativo)?.click();
    }
  };
  const escolher = (r: SearchResult) => () => {
    setFechouBusca(true);
    r.onSelect?.();
  };
  const alertasTexto = alerts > 0 ? tx(alerts === 1 ? 'Alertas, {n} novo' : 'Alertas, {n} novos', { n: alerts }) : tx('Alertas');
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
        onKeyDown={teclaNaBusca}
        onFocus={(e) => {
          if (e.target instanceof HTMLInputElement) setFechouBusca(false);
        }}
      >
        <SearchField
          ref={campo}
          label={tx('Buscar no sistema')}
          hideLabel
          placeholder={celular ? searchPlaceholder : `${searchPlaceholder} (Ctrl K)`}
          value={texto}
          onChange={setTexto}
          data-testid={testIdParte(testId, 'search-input')}
        />
        {mostrarLista && (
          <ul ref={lista} className="ak-apptop-results" aria-label={tx('Resultados da busca')} data-testid={testIdParte(testId, 'results-list')}>
            {results.length === 0 && (
              <li className="ak-apptop-noresult" data-testid={testIdParte(testId, 'results-empty')}>
                {tx('Nenhum resultado para “{termo}”. Tente outra palavra.', { termo: normalizarBusca(texto) })}
              </li>
            )}
            {results.map((r, i) => (
              <li key={r.id}>
                {r.href ? (
                  <a className={i === ativo ? 'ak-apptop-result ak-apptop-result-active' : 'ak-apptop-result'} aria-current={i === ativo || undefined} href={r.href} onClick={escolher(r)} data-testid={testIdParte(testId, `${r.id}-result-link`)}>
                    <span>{r.label}</span>
                    {r.hint && <span className="ak-apptop-hint">{r.hint}</span>}
                  </a>
                ) : (
                  <button type="button" className={i === ativo ? 'ak-apptop-result ak-apptop-result-active' : 'ak-apptop-result'} aria-current={i === ativo || undefined} onClick={escolher(r)} data-testid={testIdParte(testId, `${r.id}-result-button`)}>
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
              aria-label={tx('Menu de {nome}', { nome: user.name })}
              onClick={alternarMenu}
              data-testid={testIdParte(testId, 'user-button')}
            >
              <Avatar name={user.name} size={36} />
            </button>
            {menuAberto && (
              <div className="ak-apptop-menu" id={menuId} role="menu" aria-label={tx('Conta')}>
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
