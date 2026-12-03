# DataTable

Tabela de lista do painel: barra de ferramentas (busca, filtros rápidos em segmentado com contagem, botão Filtros, filtros salvos), seleção em lote, linha ativa, paginação "1–20 de N" (Anterior/Próxima), estados de carregando (`LoadingState`), vazio (`EmptyState`), erro (`Alert` com "Tentar de novo") e sem conexão. Abaixo de 860 px vira lista de cartões.

Props principais: `columns` (`{ key, label, align?, render?, primary? }`), `rows`, `getRowId`, `caption`, `product`, `search`, `quickFilters`, `filters`, `savedFilters`, `toolbarActions`, `selectable`/`selectedIds`/`onSelectionChange`/`bulkActions`, `activeId`, `onRowClick`, `pagination` (`{ page, pageSize, total, onPageChange }`), `loading`, `error`, `onRetry`, `empty`, `offline`.
data-testid: `-search-input`, `-filters-button`, `-row`, `-row-checkbox`, `-select-all-checkbox`, `-pager-text`, `-prev-button`, `-next-button`, `-empty`, `-error-alert`, `-retry-button`, `-offline`.

Coluna com `secondary` some no computador enquanto o `DetailPanel` está aberto (no cartão do celular continua); a tabela com colunas assim não quebra o cabeçalho.
