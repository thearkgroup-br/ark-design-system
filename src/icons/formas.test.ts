import pacote from '../../package.json';
import tokens from '../publico/tokens.json';
import { DESTAQUE, ICON_NAMES, TRACO, TRACO_DO_DESTAQUE, formasDe, tracoDe } from './formas';

describe('IRIS-446 desenhos dos ícones como dados (web e app)', () => {
  it('todo ícone tem desenho, sem depender do React nem do DOM', () => {
    for (const nome of ICON_NAMES) expect(formasDe(nome).length, nome).toBeGreaterThan(0);
  });

  it('o traço padrão é 1,75', () => {
    expect(TRACO).toBe(1.75);
    expect(tracoDe('home')).toBe(1.75);
  });

  it.each(['homeFill', 'calendarFill', 'userFill', 'storeFill'] as const)('%s é a versão preenchida da aba ativa', (nome) => {
    for (const [, atributos] of formasDe(nome)) {
      expect(atributos.fill).toBe('currentColor');
      expect(atributos.stroke).toBe('none');
    }
  });

  it('o ícone de destaque é colorido e só usa tokens', () => {
    const cores = DESTAQUE.flatMap(([, a]) => [a.fill, a.stroke]).filter((c) => c !== undefined && c !== 'none');
    expect(new Set(cores).size).toBeGreaterThan(1);
    for (const cor of cores) expect(String(cor)).toMatch(/^var\(--[a-z-]+\)$/);
  });
});

describe('IRIS-446 o pacote para o app', () => {
  it('a entrada de ícones resolve também sem a condição "import" (testes do React Native)', () => {
    expect(pacote.exports['./icones'].default).toBe('./dist/icones.js');
  });

  it('a espessura do destaque vai junto com os desenhos', () => {
    expect(TRACO_DO_DESTAQUE).toBe(2);
  });
});

describe('IRIS-446 tokens do destaque', () => {
  it('toda cor var(--x) do destaque existe em tokens.json', () => {
    const existentes = new Set(tokens.color.tokens.map((t) => t.name));
    const usadas = DESTAQUE.flatMap(([, a]) => [a.fill, a.stroke])
      .map((c) => String(c).match(/^var\(--(.+)\)$/)?.[1])
      .filter((c): c is string => !!c);
    expect(usadas.length).toBeGreaterThan(1);
    for (const nome of usadas) expect(existentes, nome).toContain(nome);
  });
});
