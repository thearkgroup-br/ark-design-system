import { useState } from 'react';
import { renderIcon } from '../../icons/icons';
import { testIdParte, useTexto } from '../../utils';
import { Destino, type NavItem } from '../TabBar/navegacao';

/** Grupo do menu: título em caixa alta pequena, abre e fecha. `id` é fixo e em inglês. */
export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const GRUPOS_CHAVE_PADRAO = 'ark-menu-grupos-fechados';

function lerFechados(chave: string): string[] {
  try {
    const bruto = localStorage.getItem(chave);
    const lista: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(lista) ? lista.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function guardarFechados(chave: string, ids: string[]) {
  try {
    localStorage.setItem(chave, JSON.stringify(ids));
  } catch {
    // Armazenamento bloqueado (modo privado, cota): o menu funciona, só não lembra.
  }
}

/** Todos os itens de todos os grupos, na ordem do menu. */
export const itensDosGrupos = (grupos: NavGroup[]): NavItem[] => grupos.flatMap((g) => g.items);

interface GruposProps {
  groups: NavGroup[];
  atual?: string;
  testId?: string;
  storageKey: string;
  aoEscolher: (id: string) => void;
  /** Prefixo do id do DOM de cada grupo (precisa ser único na página). */
  idBase: string;
  /** Clique simples navega pelo app, sem recarregar; Ctrl/Cmd+clique abre em outra aba. */
  spa?: boolean;
}

/**
 * Os grupos abrem e fecham; o que ficou fechado é guardado no localStorage (com try/catch).
 * O grupo do item atual aparece aberto mesmo que esteja guardado como fechado, sem mudar o que foi guardado.
 */
export function GruposDeNavegacao({ groups, atual, testId, storageKey, aoEscolher, idBase, spa }: GruposProps) {
  const tx = useTexto();
  const [fechados, setFechados] = useState<string[]>(() => lerFechados(storageKey));
  // Item em que a pessoa fechou o grupo atual à mão: vale só enquanto ele for o atual.
  const [recolhidoEm, setRecolhidoEm] = useState<string>();
  if (recolhidoEm !== undefined && recolhidoEm !== atual) setRecolhidoEm(undefined);
  const temAtual = (g: NavGroup) => g.items.some((t) => t.id === atual);
  const estaAberto = (g: NavGroup) => (temAtual(g) ? recolhidoEm !== atual : !fechados.includes(g.id));
  const alternar = (g: NavGroup) => {
    const fechar = estaAberto(g);
    const outros = fechados.filter((x) => x !== g.id);
    const proximo = fechar ? [...outros, g.id] : outros;
    if (temAtual(g)) setRecolhidoEm(fechar ? atual : undefined);
    setFechados(proximo);
    guardarFechados(storageKey, proximo);
  };
  return (
    <>
      {groups.map((g) => {
        const aberto = estaAberto(g);
        const listaId = `${idBase}-${g.id}-lista`;
        return (
          <div className="ak-sidenav-group" key={g.id}>
            <button
              type="button"
              className="ak-sidenav-group-title"
              aria-expanded={aberto}
              aria-controls={listaId}
              onClick={() => alternar(g)}
              data-testid={testIdParte(testId, `${g.id}-group-button`)}
            >
              <span>{g.label}</span>
              {renderIcon(aberto ? 'chevronDown' : 'chevronRight', 16)}
            </button>
            <ul className="ak-sidenav-list" id={listaId} hidden={!aberto}>
              {g.items.map((t) => (
                <li key={t.id}>
                  <Destino item={t} atual={t.id === atual} className="ak-sidenav-item" testId={testIdParte(testId, `${t.id}-link`)} aoEscolher={aoEscolher} semRecarregar={spa}>
                    {renderIcon(t.icon, 20)}
                    <span className="ak-sidenav-label">{t.label}</span>
                    {t.count != null && t.count > 0 && (
                      <span className="ak-sidenav-count" data-testid={testIdParte(testId, `${t.id}-count`)}>
                        {t.count}
                        <span className="ak-sr"> {tx('pendentes')}</span>
                      </span>
                    )}
                  </Destino>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </>
  );
}
