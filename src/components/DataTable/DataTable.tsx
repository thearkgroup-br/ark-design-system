import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { renderIcon } from '../../icons/icons';
import { cx, testIdParte, useIdDoDom, type TestIdProps } from '../../utils';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { EmptyState, type EmptyStateProps } from '../EmptyState/EmptyState';
import { LoadingState } from '../LoadingState/LoadingState';
import { SearchField } from '../SearchField/SearchField';
import { Segmented } from '../Segmented/Segmented';

export interface DataColumn<T> {
  key: string;
  /** Curto; aparece em maiúsculas. */
  label: string;
  align?: 'left' | 'right' | 'center';
  /** Como desenhar a célula. Sem ele, usa `row[key]`. */
  render?: (row: T) => ReactNode;
  /** Primeira coluna do cartão no celular (título). Padrão: a primeira coluna. */
  primary?: boolean;
  /**
   * Some no computador enquanto o painel de detalhe está aberto (no cartão do celular continua). Uma tabela com
   * colunas assim também não quebra o texto do cabeçalho.
   */
  secondary?: boolean;
}

export interface QuickFilter {
  id: string;
  label: string;
  /** Contagem mostrada ao lado: "Abaixo do mínimo · 4". */
  count?: number;
}

export interface DataTableProps<T> extends TestIdProps {
  columns: DataColumn<T>[];
  rows: T[];
  /** Id estável da linha (não use o índice). */
  getRowId: (row: T) => string;
  /** Nome da tabela para o leitor de tela. */
  caption: string;

  /** Busca da barra de ferramentas. */
  search?: { value: string; onChange: (value: string) => void; label?: string; placeholder?: string };
  /** Filtros rápidos em segmentado, com contagem. */
  quickFilters?: { options: QuickFilter[]; value: string; onChange: (id: string) => void; label?: string };
  /** Botão "Filtros". `count` mostra quantos filtros estão ligados. */
  filters?: { onClick: () => void; count?: number };
  /** Filtros salvos (Select, Chips…), onde já existirem. */
  savedFilters?: ReactNode;
  /** Ações da barra de ferramentas (Exportar…). */
  toolbarActions?: ReactNode;

  /** Seleção em lote: caixa em cada linha e uma no cabeçalho. */
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Ações para as linhas marcadas ("Excluir selecionados"). */
  bulkActions?: ReactNode;

  /** Linha aberta no painel de detalhe: fica destacada. */
  activeId?: string | null;
  /** Clicar na linha (ou Enter nela) abre o painel. */
  onRowClick?: (row: T) => void;

  /** Paginação "1–20 de N". `page` começa em 1. */
  pagination?: { page: number; pageSize: number; total: number; onPageChange: (page: number) => void };

  loading?: boolean;
  /** Erro de tela: Alert com "Tentar de novo". */
  error?: string | null;
  onRetry?: () => void;
  /** Nome do produto na mensagem de servidor dormindo. */
  product: string;
  /** Skeleton próprio (no formato das linhas); sem ele, usa um padrão de tabela. */
  skeleton?: ReactNode;
  /** Estado vazio. Sem ele, o texto padrão. */
  empty?: Omit<EmptyStateProps, 'data-testid'>;
  /** Sem internet: o que já estava na tela continua e aparece o aviso. */
  offline?: boolean;
}

/** Texto "1–20 de 133"; sem itens, "0 de 0". */
export function textoDaPagina(page: number, pageSize: number, total: number): string {
  if (total === 0) return '0 de 0';
  const de = (page - 1) * pageSize + 1;
  const ate = Math.min(page * pageSize, total);
  return `${de}–${ate} de ${total}`;
}

/** Caixa de marcar compacta da tabela: o rótulo fica só para o leitor de tela e a área de toque tem 44 px. */
function CaixaDeLinha({ label, checked, onChange, testId }: { label: string; checked: boolean; onChange: () => void; testId?: string }) {
  return (
    <label className="ak-dt-box">
      <input type="checkbox" aria-label={label} checked={checked} onChange={onChange} data-testid={testId} />
    </label>
  );
}

function SkeletonTabela({ colunas }: { colunas: number }) {
  return (
    <div className="ak-dt-skeleton" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <div className="ak-dt-skeleton-row" key={i}>
          {Array.from({ length: Math.min(colunas, 5) }, (_, j) => (
            <span className="ak-sk" key={j} style={{ height: 14, width: j === 0 ? '28%' : '16%' }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Tabela padrão das listas do painel: barra de ferramentas (busca, filtros rápidos com contagem, Filtros), seleção em lote,
 * badge de situação com palavra (via `render`), paginação e linha ativa. No celular (abaixo de 860 px) vira lista de cartões.
 * O data-testid vai na `<table>`; ganha `-search-input`, `-select-all-checkbox`, `-row`, `-prev-button`, `-next-button`, `-empty` e outros.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  search,
  quickFilters,
  filters,
  savedFilters,
  toolbarActions,
  selectable,
  selectedIds = [],
  onSelectionChange,
  bulkActions,
  activeId,
  onRowClick,
  pagination,
  loading,
  error,
  onRetry,
  product,
  skeleton,
  empty,
  offline,
  'data-testid': testId,
}: DataTableProps<T>) {
  const idDoDom = useIdDoDom('ak-dt');
  const todosIds = rows.map(getRowId);
  const marcados = todosIds.filter((id) => selectedIds.includes(id));
  const todosMarcados = rows.length > 0 && marcados.length === rows.length;
  const temToolbar = Boolean(search || quickFilters || filters || savedFilters || toolbarActions);
  const jaCarregou = useRef(false);
  useEffect(() => {
    if (!loading) jaCarregou.current = true;
  }, [loading]);
  // Primeira carga: skeleton no lugar da tabela. Recarga com dados na tela: a tabela continua visível.
  const primeiraCarga = Boolean(loading) && rows.length === 0;

  const alternar = (id: string) =>
    onSelectionChange?.(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  const alternarTodos = () =>
    onSelectionChange?.(todosMarcados ? selectedIds.filter((id) => !todosIds.includes(id)) : [...new Set([...selectedIds, ...todosIds])]);

  const aoTecla = (e: KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onRowClick?.(row);
    }
  };

  const primaria = columns.find((c) => c.primary) ?? columns[0];
  const celula = (c: DataColumn<T>, row: T) => (c.render ? c.render(row) : ((row as Record<string, ReactNode>)[c.key] ?? null));
  const paginas = pagination ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize)) : 1;

  return (
    <section className="ak-dt" aria-busy={loading ? 'true' : undefined}>
      {offline && (
        <div className="ak-dt-offline" role="status" data-testid={testIdParte(testId, 'offline')}>
          Sem conexão. Tentando de novo...
        </div>
      )}
      {temToolbar && (
        <div className="ak-dt-toolbar" data-testid={testIdParte(testId, 'toolbar')}>
          {search && (
            <div className="ak-dt-search">
              <SearchField
                label={search.label ?? 'Buscar na lista'}
                hideLabel
                placeholder={search.placeholder ?? 'Buscar'}
                value={search.value}
                onChange={search.onChange}
                data-testid={testIdParte(testId, 'search-input')}
              />
            </div>
          )}
          {quickFilters && (
            <div className="ak-dt-quick">
              <Segmented
                label={quickFilters.label ?? 'Filtros rápidos'}
                options={quickFilters.options.map((o) => ({ id: o.id, label: o.count == null ? o.label : `${o.label} · ${o.count}` }))}
                value={quickFilters.value}
                onChange={quickFilters.onChange}
                data-testid={testIdParte(testId, 'quick-group')}
              />
            </div>
          )}
          {filters && (
            <Button variant="secondary" iconLeft="filter" onClick={filters.onClick} data-testid={testIdParte(testId, 'filters-button')}>
              {filters.count ? `Filtros · ${filters.count}` : 'Filtros'}
            </Button>
          )}
          {savedFilters}
          {toolbarActions}
        </div>
      )}
      {selectable && marcados.length > 0 && (
        <div className="ak-dt-bulk" role="status" data-testid={testIdParte(testId, 'bulk')}>
          <strong>{marcados.length === 1 ? '1 selecionado' : `${marcados.length} selecionados`}</strong>
          <span className="ak-dt-bulk-actions">{bulkActions}</span>
          <Button variant="ghost" size="sm" onClick={() => onSelectionChange?.([])} data-testid={testIdParte(testId, 'clear-selection-button')}>
            Limpar seleção
          </Button>
        </div>
      )}

      {error && !loading ? (
        <Alert
          tone="danger"
          title="Não foi possível carregar a lista"
          action={onRetry && <Button variant="secondary" size="sm" onClick={onRetry} data-testid={testIdParte(testId, 'retry-button')}>Tentar de novo</Button>}
          data-testid={testIdParte(testId, 'error-alert')}
        >
          {error}
        </Alert>
      ) : primeiraCarga ? (
        <LoadingState loading product={product} onRetry={onRetry} skeleton={skeleton ?? <SkeletonTabela colunas={columns.length} />} data-testid={testIdParte(testId, 'loading')} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon="search"
          title="Nada por aqui ainda"
          text="Quando houver itens, eles aparecem nesta lista."
          {...empty}
          data-testid={testIdParte(testId, 'empty')}
        />
      ) : (
        <div className={cx('ak-dt-wrap', columns.some((c) => c.secondary) && 'ak-dt-wrap-compacta')}>
          <table className={cx('ak-dt-table', columns.some((c) => c.secondary) && 'ak-dt-compacta')} data-testid={testId} aria-labelledby={`${idDoDom}-caption`}>
            <caption id={`${idDoDom}-caption`} className="ak-sr">
              {caption}
            </caption>
            <thead>
              <tr>
                {selectable && (
                  <th scope="col" className="ak-dt-check">
                    <CaixaDeLinha label="Selecionar todas as linhas desta página" checked={todosMarcados} onChange={alternarTodos} testId={testIdParte(testId, 'select-all-checkbox')} />
                  </th>
                )}
                {columns.map((c) => (
                  <th key={c.key} scope="col" className={cx(`ak-al-${c.align ?? 'left'}`, c.secondary && 'ak-dt-sec')}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const id = getRowId(row);
                const ativa = id === activeId;
                return (
                  <tr
                    key={id}
                    className={cx('ak-dt-row', ativa && 'ak-dt-row-active', onRowClick && 'ak-dt-row-click')}
                    aria-current={ativa ? 'true' : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    onKeyDown={onRowClick ? (e) => aoTecla(e, row) : undefined}
                    data-testid={testIdParte(testId, 'row')}
                  >
                    {selectable && (
                      <td className="ak-dt-check" onClick={(e) => e.stopPropagation()}>
                        <CaixaDeLinha
                          label={`Selecionar ${String((row as Record<string, unknown>)[primaria.key] ?? id)}`}
                          checked={selectedIds.includes(id)}
                          onChange={() => alternar(id)}
                          testId={testIdParte(testId, 'row-checkbox')}
                        />
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.key} data-label={c.label} data-primary={c === primaria ? 'true' : undefined} className={cx(`ak-al-${c.align ?? 'left'}`, c.secondary && 'ak-dt-sec')}>
                        {celula(c, row)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination && rows.length > 0 && (
        <nav className="ak-dt-pager" aria-label="Paginação" data-testid={testIdParte(testId, 'pager')}>
          <span className="ak-dt-pager-text" data-testid={testIdParte(testId, 'pager-text')}>
            {textoDaPagina(pagination.page, pagination.pageSize, pagination.total)}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => pagination.onPageChange(pagination.page - 1)}
            data-testid={testIdParte(testId, 'prev-button')}
          >
            {renderIcon('chevronLeft', 16)} Anterior
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={pagination.page >= paginas}
            onClick={() => pagination.onPageChange(pagination.page + 1)}
            data-testid={testIdParte(testId, 'next-button')}
          >
            Próxima {renderIcon('chevronRight', 16)}
          </Button>
        </nav>
      )}
    </section>
  );
}
