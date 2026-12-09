import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FileField } from './FileField';

const ID = 'zenno-import-file-input';
const csv = (nome: string) => new File(['a;b'], nome, { type: 'text/csv' });

describe('FileField', () => {
  it('liga o rótulo ao input de arquivo, que recebe o data-testid e o accept', () => {
    render(<FileField id="arquivo" label="Arquivo CSV" accept=".csv" data-testid={ID} />);
    const campo = screen.getByTestId(ID);
    expect(screen.getByLabelText('Arquivo CSV')).toBe(campo);
    expect(campo).toHaveAttribute('type', 'file');
    expect(campo).toHaveAttribute('accept', '.csv');
  });

  it('mostra o nome do arquivo escolhido, que descreve o campo, e avisa o onChange', async () => {
    const onChange = vi.fn();
    render(<FileField id="arquivo" label="Arquivo CSV" onChange={(e) => onChange(e.target.files?.[0]?.name)} data-testid={ID} />);
    const nome = screen.getByTestId('zenno-import-file-name');
    expect(nome).toHaveTextContent('Nenhum arquivo');
    await userEvent.upload(screen.getByTestId(ID), csv('clientes.csv'));
    expect(nome).toHaveTextContent('clientes.csv');
    expect(screen.getByTestId(ID)).toHaveAccessibleDescription('clientes.csv');
    expect(onChange).toHaveBeenCalledWith('clientes.csv');
  });

  it('se o seletor voltar sem arquivo (cancelado), o nome sai', async () => {
    render(<FileField id="arquivo" label="Arquivo CSV" data-testid={ID} />);
    await userEvent.upload(screen.getByTestId(ID), csv('clientes.csv'));
    await userEvent.upload(screen.getByTestId(ID), []);
    expect(screen.getByTestId('zenno-import-file-name')).toHaveTextContent('Nenhum arquivo');
  });

  it('mostra o erro com ícone e texto, ligado ao campo, e esconde a dica', () => {
    render(<FileField id="arquivo" label="Arquivo" hint="Até 5 MB" error="O arquivo passa de 5 MB." data-testid={ID} />);
    const campo = screen.getByTestId(ID);
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo).toHaveAccessibleDescription('Nenhum arquivo O arquivo passa de 5 MB.');
    expect(screen.getByTestId('zenno-import-file-error').querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByText('Até 5 MB')).not.toBeInTheDocument();
  });

  it('desabilitado não recebe foco nem arquivo', async () => {
    const onChange = vi.fn();
    render(<FileField id="arquivo" label="Arquivo" disabled onChange={onChange} data-testid={ID} />);
    const campo = screen.getByTestId(ID);
    expect(campo).toBeDisabled();
    await userEvent.tab();
    expect(campo).not.toHaveFocus();
    await userEvent.upload(campo, csv('a.csv'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('zenno-import-file-name')).toHaveTextContent('Nenhum arquivo');
  });

  it('recebe foco pelo teclado e continua sendo o input nativo (Enter e Espaço abrem o seletor)', async () => {
    const ref = createRef<HTMLInputElement>();
    render(<FileField id="arquivo" label="Arquivo" ref={ref} />);
    await userEvent.tab();
    expect(ref.current).toHaveFocus();
    expect(ref.current).not.toHaveAttribute('tabindex');
    expect(ref.current).not.toHaveAttribute('hidden');
  });

  it('o botão desenhado é só visual: fica fora da árvore de acessibilidade', () => {
    render(<FileField id="arquivo" label="Arquivo" />);
    expect(screen.getByText('Escolher arquivo')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
