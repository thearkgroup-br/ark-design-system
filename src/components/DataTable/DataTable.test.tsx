import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { DataTable } from './DataTable';

interface Linha { id: string; nome: string; saldo: string }
const LINHAS: Linha[] = [{ id: 'a', nome: 'Shampoo', saldo: '4 un' }, { id: 'b', nome: 'Condicionador', saldo: '9 un' }];
const COLUNAS = [{ key: 'nome', label: 'Nome' }, { key: 'saldo', label: 'Saldo', align: 'right' as const }];

function Exemplo({ onRowClick = () => {} }: { onRowClick?: (r: Linha) => void }) {
  const [sel, setSel] = useState<string[]>([]);
  const [rapido, setRapido] = useState('todos');
  return (
    <DataTable<Linha>
      data-testid="t"
      product="Zenno"
      caption="Produtos"
      columns={COLUNAS}
      rows={LINHAS}
      getRowId={(r) => r.id}
      activeId="b"
      onRowClick={onRowClick}
      search={{ value: '', onChange: () => {} }}
      quickFilters={{ options: [{ id: 'todos', label: 'Todos', count: 2 }, { id: 'baixo', label: 'Abaixo do mínimo', count: 1 }], value: rapido, onChange: setRapido }}
      filters={{ onClick: () => {}, count: 1 }}
      selectable
      selectedIds={sel}
      onSelectionChange={setSel}
      pagination={{ page: 1, pageSize: 20, total: 2, onPageChange: () => {} }}
    />
  );
}

describe('DataTable', () => {
  it('mostra contagem nos filtros rápidos e a paginação "1–2 de 2"', () => {
    render(<Exemplo />);
    expect(screen.getByText(/Abaixo do mínimo · 1/)).toBeInTheDocument();
    expect(screen.getByTestId('t-pager-text')).toHaveTextContent('1–2 de 2');
    expect(screen.getByTestId('t-prev-button')).toBeDisabled();
  });

  it('destaca a linha aberta e abre ao clicar', async () => {
    const onRowClick = vi.fn();
    render(<Exemplo onRowClick={onRowClick} />);
    const linhas = screen.getAllByTestId('t-row');
    expect(linhas[1]).toHaveAttribute('aria-current', 'true');
    await userEvent.click(linhas[0]);
    expect(onRowClick).toHaveBeenCalledWith(LINHAS[0]);
  });

  it('seleciona em lote sem abrir o painel', async () => {
    const onRowClick = vi.fn();
    render(<Exemplo onRowClick={onRowClick} />);
    await userEvent.click(screen.getByTestId('t-select-all-checkbox'));
    expect(screen.getByTestId('t-bulk')).toHaveTextContent('2');
    await userEvent.click(screen.getByTestId('t-clear-selection-button'));
    expect(screen.queryByTestId('t-bulk')).toBeNull();
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('mostra vazio, erro com Tentar de novo e sem conexão', async () => {
    const onRetry = vi.fn();
    const { rerender } = render(<DataTable<Linha> data-testid="t" product="Zenno" caption="x" columns={COLUNAS} rows={[]} getRowId={(r) => r.id} empty={{ title: 'Nenhum produto', text: 'Eles aparecem aqui.' }} />);
    expect(screen.getByTestId('t-empty')).toHaveTextContent('Nenhum produto');
    rerender(<DataTable<Linha> data-testid="t" product="Zenno" caption="x" columns={COLUNAS} rows={[]} getRowId={(r) => r.id} error="Não deu para carregar." onRetry={onRetry} />);
    await userEvent.click(screen.getByTestId('t-retry-button'));
    expect(onRetry).toHaveBeenCalled();
    rerender(<DataTable<Linha> data-testid="t" product="Zenno" caption="x" columns={COLUNAS} rows={LINHAS} getRowId={(r) => r.id} offline />);
    expect(screen.getByTestId('t-offline')).toHaveTextContent('Sem conexão. Tentando de novo...');
    expect(screen.getAllByTestId('t-row')).toHaveLength(2);
  });
});

describe('DataTable: teclado, página e filtros', () => {
  it('Enter na linha abre; paginação chama a página; filtros e busca avisam', async () => {
    const onRowClick = vi.fn();
    const onPageChange = vi.fn();
    const onFilters = vi.fn();
    const onSearch = vi.fn();
    render(
      <DataTable<Linha>
        data-testid="t"
        product="Zenno"
        caption="x"
        columns={[{ key: 'nome', label: 'Nome', render: (r) => <b>{r.nome}</b> }, { key: 'saldo', label: 'Saldo' }]}
        rows={LINHAS}
        getRowId={(r) => r.id}
        onRowClick={onRowClick}
        search={{ value: '', onChange: onSearch }}
        filters={{ onClick: onFilters }}
        toolbarActions={<button>Exportar</button>}
        savedFilters={<span>Salvos</span>}
        bulkActions={<button>Inativar</button>}
        pagination={{ page: 2, pageSize: 2, total: 6, onPageChange }}
      />,
    );
    const linha = screen.getAllByTestId('t-row')[0];
    linha.focus();
    await userEvent.keyboard('{Enter}');
    expect(onRowClick).toHaveBeenCalledWith(LINHAS[0]);
    expect(screen.getByTestId('t-pager-text')).toHaveTextContent('3–4 de 6');
    await userEvent.click(screen.getByTestId('t-next-button'));
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    await userEvent.click(screen.getByTestId('t-prev-button'));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    await userEvent.click(screen.getByTestId('t-filters-button'));
    expect(onFilters).toHaveBeenCalled();
    await userEvent.type(screen.getByTestId('t-search-input'), 'a');
    expect(onSearch).toHaveBeenCalledWith('a');
  });

  it('mostra o skeleton enquanto carrega', () => {
    vi.useFakeTimers();
    render(<DataTable<Linha> data-testid="t" product="Zenno" caption="x" columns={COLUNAS} rows={[]} getRowId={(r) => r.id} loading />);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByLabelText('Carregando')).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe('DataTable: colunas secundárias', () => {
  it('marca a coluna e a tabela; sem coluna secundária, nada muda', () => {
    const props = { 'data-testid': 't', product: 'Zenno', caption: 'x', rows: LINHAS, getRowId: (r: Linha) => r.id };
    const { rerender, container } = render(<DataTable<Linha> {...props} columns={COLUNAS} />);
    expect(screen.getByTestId('t')).not.toHaveClass('ak-dt-compacta');
    expect(container.querySelectorAll('.ak-dt-sec')).toHaveLength(0);
    rerender(<DataTable<Linha> {...props} columns={[COLUNAS[0], { ...COLUNAS[1], secondary: true }]} />);
    expect(screen.getByTestId('t')).toHaveClass('ak-dt-compacta');
    expect(screen.getByTestId('t').parentElement).toHaveClass('ak-dt-wrap-compacta');
    // o cabeçalho e uma célula por linha
    expect(container.querySelectorAll('.ak-dt-sec')).toHaveLength(1 + LINHAS.length);
  });
});
