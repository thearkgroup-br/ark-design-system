import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { AppTopbar } from '../components/AppTopbar';
import { Button } from '../components/Button';
import { Dialog } from '../components/Dialog';
import { FileField } from '../components/FileField';
import { PasswordField } from '../components/PasswordField';
import { SearchField } from '../components/SearchField';
import { Segmented } from '../components/Segmented';
import { SideNav } from '../components/SideNav';
import { IdiomaDosComponentes } from './idioma';

const PORTUGUES = /Buscar|Resultados|Nenhum|Alertas|Menu de|Conta|Modo|Escolher|opcional|senha|Limpar|Fechar|Carregando|pendentes|painel|Opções/;

const tela = (
  <>
    <AppTopbar alerts={2} dark={false} onToggleTheme={() => {}} onSearch={() => {}} results={[]} user={{ name: 'Ana' }} data-testid="topo" />
    <SideNav active="a" onNavigate={() => {}} groups={[{ id: 'g', label: 'Group', items: [{ id: 'a', label: 'Cases', icon: 'home', count: 2 }] }]} />
    <FileField id="f" label="Logo" optional />
    <PasswordField id="p" label="Key" value="x" onChange={() => {}} />
    <SearchField id="s" value="x" onChange={() => {}} />
    <Segmented options={[{ id: 'a', label: 'A' }]} value="a" onChange={() => {}} />
    <Button loading>Save</Button>
    <Dialog id="d" open title="Delete" onClose={vi.fn()} />
  </>
);

/** Tudo o que a pessoa lê ou ouve: texto, rótulo e dica. */
const lido = () =>
  document.body.textContent +
  [...document.querySelectorAll('[aria-label],[placeholder],[title]')].map((e) => ['aria-label', 'placeholder', 'title'].map((a) => e.getAttribute(a)).join(' ')).join(' ');

it('em inglês, nada do que os componentes escrevem sozinhos fica em português', async () => {
  render(<IdiomaDosComponentes idioma="en">{tela}</IdiomaDosComponentes>);
  await userEvent.click(screen.getByTestId('topo-user-button'));
  await userEvent.type(screen.getByTestId('topo-search-input'), 'zeta');
  expect(await screen.findByText('Nothing found for “zeta”. Try another word.')).toBeInTheDocument();
  expect(screen.getByLabelText('Alerts, 2 new')).toBeInTheDocument();
  expect(lido()).not.toMatch(PORTUGUES);
});

it('sem o idioma, continua em português', () => {
  render(tela);
  expect(screen.getByLabelText('Alertas, 2 novos')).toBeInTheDocument();
  expect(screen.getByText('Nenhum arquivo')).toBeInTheDocument();
});
