import { DESTAQUE, ICON_NAMES, TRACO, formasDe, tracoDe } from './formas';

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
