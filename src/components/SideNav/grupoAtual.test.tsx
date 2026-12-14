import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SideNav } from './SideNav';

const GRUPOS = [
  { id: 'start', label: 'Início', items: [{ id: 'overview', label: 'Visão geral', icon: 'home' as const }] },
  { id: 'stock', label: 'Estoque', items: [{ id: 'products', label: 'Produtos', icon: 'store' as const }, { id: 'inventory', label: 'Inventário', icon: 'pin' as const }] },
  { id: 'sales', label: 'Vendas', items: [{ id: 'quotes', label: 'Orçamentos', icon: 'tag' as const }] },
];
const CHAVE = 'grupo-atual';

const menu = (active: string) => <SideNav groups={GRUPOS} active={active} storageKey={CHAVE} data-testid="n" />;
const titulo = (id: string) => screen.getByTestId(`n-${id}-group-button`);
const aberto = (id: string) => titulo(id).getAttribute('aria-expanded') === 'true';
const fechar = (...ids: string[]) => window.localStorage.setItem(CHAVE, JSON.stringify(ids));
const guardados = () => JSON.parse(window.localStorage.getItem(CHAVE) ?? '[]') as string[];

beforeEach(() => window.localStorage.clear());

describe('grupo da página atual', () => {
  it('abre sozinho mesmo guardado como fechado, com o item marcado', () => {
    fechar('stock', 'sales');
    render(menu('products'));
    expect(aberto('stock')).toBe(true);
    expect(screen.getByRole('button', { name: 'Produtos' })).toHaveAttribute('aria-current', 'page');
    expect(aberto('sales')).toBe(false);
    expect(guardados()).toEqual(['stock', 'sales']);
  });

  it('ao navegar entre grupos abre o de destino e devolve o anterior ao que a pessoa deixou', () => {
    fechar('stock', 'sales');
    const { rerender } = render(menu('products'));
    rerender(menu('quotes'));
    expect(aberto('sales')).toBe(true);
    expect(aberto('stock')).toBe(false);
    rerender(menu('overview'));
    expect(aberto('sales')).toBe(false);
    expect(aberto('start')).toBe(true);
  });

  it('o grupo aberto à mão continua aberto depois de sair dele', async () => {
    fechar('sales');
    const { rerender } = render(menu('overview'));
    await userEvent.click(titulo('sales'));
    rerender(menu('products'));
    expect(aberto('sales')).toBe(true);
    expect(guardados()).toEqual([]);
  });

  it('a pessoa ainda fecha o grupo atual, e a escolha fica guardada', async () => {
    const { rerender } = render(menu('products'));
    await userEvent.click(titulo('stock'));
    expect(aberto('stock')).toBe(false);
    expect(guardados()).toEqual(['stock']);
    rerender(menu('quotes'));
    expect(aberto('stock')).toBe(false);
  });

  it('fechado à mão, volta a abrir numa nova navegação para uma página dele', async () => {
    const { rerender } = render(menu('products'));
    await userEvent.click(titulo('stock'));
    rerender(menu('inventory'));
    expect(aberto('stock')).toBe(true);
    await userEvent.click(titulo('stock'));
    rerender(menu('quotes'));
    rerender(menu('inventory'));
    expect(aberto('stock')).toBe(true);
  });

  it('reabrir o grupo atual tira da lista de fechados', async () => {
    fechar('stock');
    render(menu('products'));
    await userEvent.click(titulo('stock'));
    expect(aberto('stock')).toBe(false);
    await userEvent.click(titulo('stock'));
    expect(aberto('stock')).toBe(true);
    expect(guardados()).toEqual([]);
  });
});
