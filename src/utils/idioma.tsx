import { createContext, useContext, type ReactNode } from 'react';

export type IdiomaDoDesignSystem = 'pt' | 'en';

/** O que os componentes escrevem sozinhos, sem vir por propriedade. A chave é o texto em português. */
const EM_INGLES = {
  'Buscar no sistema': 'Search',
  'Resultados da busca': 'Search results',
  'Nenhum resultado para “{termo}”. Tente outra palavra.': 'Nothing found for “{termo}”. Try another word.',
  Alertas: 'Alerts',
  'Alertas, {n} novo': 'Alerts, {n} new',
  'Alertas, {n} novos': 'Alerts, {n} new',
  'Menu de {nome}': 'Menu for {nome}',
  Conta: 'Account',
  'Modo claro': 'Light mode',
  'Modo escuro': 'Dark mode',
  'Escolher arquivo': 'Choose file',
  'Nenhum arquivo': 'No file',
  '(opcional)': '(optional)',
  'Ocultar senha': 'Hide password',
  'Mostrar senha': 'Show password',
  'Limpar busca': 'Clear search',
  Buscar: 'Search',
  Fechar: 'Close',
  'Carregando…': 'Loading…',
  pendentes: 'pending',
  'Menu do painel': 'Panel menu',
  Opções: 'Options',
} as const;

export type TextoDoDesignSystem = keyof typeof EM_INGLES;

const Idioma = createContext<IdiomaDoDesignSystem>('pt');

/** Em volta do app que também fala inglês. Sem ele, os componentes continuam em português. */
export function IdiomaDosComponentes({ idioma, children }: { idioma: IdiomaDoDesignSystem; children: ReactNode }) {
  return <Idioma.Provider value={idioma}>{children}</Idioma.Provider>;
}

/** Devolve o texto fixo do componente no idioma do app, com as partes `{x}` trocadas. */
export function useTexto() {
  const idioma = useContext(Idioma);
  return (texto: TextoDoDesignSystem, partes: Record<string, string | number> = {}): string =>
    (idioma === 'en' ? EM_INGLES[texto] : texto).replace(/\{(\w+)\}/g, (inteiro, nome: string) => String(partes[nome] ?? inteiro));
}
