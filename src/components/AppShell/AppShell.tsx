import { useState, type ReactNode } from 'react';
import { testIdParte, useIdDoDom, type TestIdProps } from '../../utils';
import { MenuSheet } from '../MenuSheet/MenuSheet';
import { SideNav } from '../SideNav/SideNav';
import { itensDosGrupos, type NavGroup } from '../SideNav/grupos';
import { TabBar } from '../TabBar/TabBar';
import type { Marca } from '../Logo/Logo';

export interface AppShellProps extends TestIdProps {
  brand: Marca;
  /** Menu em grupos (o mesmo no computador e no sheet "Mais" do celular). */
  groups: NavGroup[];
  /** Id do item ativo. */
  active?: string;
  onNavigate?: (id: string) => void;
  /** Ids dos 4 itens da barra de baixo no celular; os outros ficam em "Mais". Padrão: os 4 primeiros do menu. */
  mobileItems?: string[];
  storageKey?: string;
  /** Troca de empresa, no topo do menu (OrgSwitcher). */
  orgSwitcher?: ReactNode;
  /** Rodapé do menu: situação da integração, quando existir. */
  navFooter?: ReactNode;
  /** AppTopbar. */
  topbar: ReactNode;
  /** Conteúdo da tela. Ganha max-width de 1240 px e padding de 28 px. */
  children: ReactNode;
}

/**
 * Casca do painel: menu lateral fixo (264 px, rolagem própria), barra de cima fixa e conteúdo que rola separado.
 * Abaixo de 860 px o menu vira barra de baixo com 4 itens e "Mais" (menu inteiro em sheet).
 * O data-testid vai na raiz; ganha `-nav`, `-tabbar`, `-menu-sheet` e `-content`.
 */
export function AppShell({ brand, groups, active, onNavigate, mobileItems, storageKey, orgSwitcher, navFooter, topbar, children, 'data-testid': testId }: AppShellProps) {
  const [maisAberto, setMaisAberto] = useState(false);
  const idConteudo = useIdDoDom('ak-conteudo');
  const todos = itensDosGrupos(groups);
  const ids = mobileItems ?? todos.slice(0, 4).map((i) => i.id);
  const principais = ids.map((id) => todos.find((i) => i.id === id)).filter((i): i is NonNullable<typeof i> => Boolean(i));
  const abas = [...principais, { id: 'more', label: 'Mais', icon: 'menu' as const }];
  const abaAtiva = principais.some((i) => i.id === active) ? active : 'more';

  return (
    <div className="ak-root ak-shell" data-testid={testId}>
      <a className="ak-shell-skip" href={`#${idConteudo}`} data-testid={testIdParte(testId, 'skip-link')}>
        Pular para o conteúdo
      </a>
      <div className="ak-shell-side">
        <SideNav
          groups={groups}
          storageKey={storageKey}
          active={active}
          onNavigate={onNavigate}
          brand={brand}
          spa
          header={orgSwitcher}
          footer={navFooter}
          data-testid={testIdParte(testId, 'nav')}
        />
      </div>
      <div className="ak-shell-main">
        {topbar}
        <div className="ak-shell-scroll">
          <main className="ak-shell-content" id={idConteudo} tabIndex={-1} data-testid={testIdParte(testId, 'content')}>
            <div className="ak-shell-page">{children}</div>
          </main>
        </div>
      </div>
      <div className="ak-shell-tabs">
        <TabBar
          items={abas}
          active={abaAtiva}
          label="Navegação principal"
          spa
          onNavigate={(id) => {
            if (id === 'more') setMaisAberto(true);
            else onNavigate?.(id);
          }}
          data-testid={testIdParte(testId, 'tabbar')}
        />
      </div>
      <MenuSheet
        open={maisAberto}
        onClose={() => setMaisAberto(false)}
        groups={groups}
        active={active}
        storageKey={storageKey}
        onNavigate={onNavigate}
        data-testid={testIdParte(testId, 'menu-sheet')}
      />
    </div>
  );
}
