import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { DetailPanel } from './DetailPanel';

function Exemplo({ onClose = () => {}, onSave = () => {} }: { onClose?: () => void; onSave?: () => void }) {
  const [sujo, setSujo] = useState(false);
  return (
    <DetailPanel open data-testid="p" code="PRD-1" title="Shampoo" badge={<span>Ativo</span>} dirty={sujo} onClose={onClose} onSave={onSave} tabs={[{ id: 'data', label: 'Dados' }, { id: 'lots', label: 'Lotes' }]}>
      <input aria-label="Nome" onChange={() => setSujo(true)} />
    </DetailPanel>
  );
}

describe('DetailPanel', () => {
  it('mostra código, nome e badge', () => {
    render(<Exemplo />);
    expect(screen.getByTestId('p-code')).toHaveTextContent('PRD-1');
    expect(screen.getByRole('heading', { name: 'Shampoo' })).toBeInTheDocument();
    expect(screen.getByText('Ativo')).toBeInTheDocument();
  });

  it('Esc fecha quando não há alteração', async () => {
    const onClose = vi.fn();
    render(<Exemplo onClose={onClose} />);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('com alteração pergunta "Descartar alterações?" antes de fechar', async () => {
    const onClose = vi.fn();
    render(<Exemplo onClose={onClose} />);
    await userEvent.type(screen.getByLabelText('Nome'), 'x');
    await userEvent.click(screen.getByTestId('p-close-button'));
    expect(screen.getByText('Descartar alterações?')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('p-keep-editing-button'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('p-cancel-button'));
    await userEvent.click(screen.getByTestId('p-discard-button'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('salva com o botão do rodapé', async () => {
    const onSave = vi.fn();
    render(<Exemplo onSave={onSave} />);
    await userEvent.type(screen.getByLabelText('Nome'), 'x');
    await userEvent.click(screen.getByTestId('p-save-button'));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('não desenha nada fechado', () => {
    render(<DetailPanel open={false} onClose={() => {}} title="x" data-testid="p" />);
    expect(screen.queryByTestId('p')).toBeNull();
  });
});
