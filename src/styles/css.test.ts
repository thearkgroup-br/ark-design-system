import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { CAMINHO_CSS, CAMINHO_JSON, gerarCss } from '../../scripts/gerar-tokens.mjs';

const SRC = resolve(__dirname, '..');
const VITRINE = resolve(__dirname, '../../vitrine');

function arquivosCss(pasta: string): string[] {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return arquivosCss(caminho);
    return nome.endsWith('.css') ? [caminho] : [];
  });
}

const semFimDeLinhaWindows = (texto: string) => texto.replace(/\r\n/g, '\n');
const semComentarios = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

describe('tokens', () => {
  it('tokens.css está em dia com o tokens.json (rode npm run tokens)', () => {
    const tokens = JSON.parse(readFileSync(CAMINHO_JSON, 'utf8'));
    expect(semFimDeLinhaWindows(readFileSync(CAMINHO_CSS, 'utf8'))).toBe(gerarCss(tokens));
  });

  it('gera um bloco para cada um dos 14 temas, com ark como padrão', () => {
    const css = readFileSync(CAMINHO_CSS, 'utf8');
    for (const tema of ['ark', 'ark-escuro', 'iris', 'iris-escuro', 'pulse', 'pulse-escuro', 'zenno', 'zenno-escuro', 'somma', 'somma-escuro', 'mastro', 'mastro-escuro', 'vistta', 'vistta-escuro']) {
      expect(css).toContain(`[data-theme="${tema}"]`);
    }
    expect(css).toMatch(/:root,\s*\[data-theme="ark"\]/);
  });

  it.each(['zenno', 'zenno-escuro', 'somma', 'somma-escuro', 'vistta', 'vistta-escuro'])('o tema %s tem contraste de texto de 4.5:1 nos pares de uso', (tema) => {
    const tokens = JSON.parse(readFileSync(CAMINHO_JSON, 'utf8'));
    const cor = (nome: string): string => tokens.color.tokens.find((t: { name: string }) => t.name === nome).value[tema];
    const luz = (hex: string): number => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contraste = (a: string, b: string): number => {
      const [claro, escuro] = [luz(a), luz(b)].sort((x, y) => y - x);
      return (claro + 0.05) / (escuro + 0.05);
    };
    const pares: [string, string][] = [
      ['ink', 'bg'], ['ink', 'surface'], ['ink-muted', 'bg'], ['ink-muted', 'surface'], ['ink-muted', 'surface-sunken'],
      ['on-brand', 'brand'], ['brand-ink', 'brand-soft'], ['brand', 'surface'], ['brand', 'bg'],
      ['success-ink', 'success-soft'], ['warning-ink', 'warning-soft'], ['danger-ink', 'danger-soft'], ['info-ink', 'info-soft'],
    ];
    // Na Somma o dourado só é fundo (com texto escuro por cima); o texto de marca usa brand-ink.
    const soFundo = tema.startsWith('somma');
    for (const [texto, fundo] of pares) {
      if (soFundo && texto === 'brand') continue;
      expect(contraste(cor(texto), cor(fundo)), `${texto} sobre ${fundo}`).toBeGreaterThanOrEqual(4.5);
    }
    // Borda de campo e foco: 3:1 (WCAG 1.4.11).
    expect(contraste(cor('line-control'), cor('surface'))).toBeGreaterThanOrEqual(3);
    expect(contraste(cor('focus'), cor('bg'))).toBeGreaterThanOrEqual(3);
  });

  it('falha quando um token não tem valor para todos os temas', () => {
    const tokens = JSON.parse(readFileSync(CAMINHO_JSON, 'utf8'));
    delete tokens.color.tokens[0].value['pulse-escuro'];
    expect(() => gerarCss(tokens)).toThrow(/pulse-escuro/);
  });
});

describe('texto na cor da marca', () => {
  const tokens = JSON.parse(readFileSync(CAMINHO_JSON, 'utf8'));
  const lista: { name: string; value: Record<string, string> }[] = tokens.color.tokens;
  const temas = Object.keys(lista[0].value);
  const luz = (hex: string): number => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a: string, b: string): number => {
    const [claro, escuro] = [luz(a), luz(b)].sort((x, y) => y - x);
    return (claro + 0.05) / (escuro + 0.05);
  };
  // O logotipo é isento (WCAG 1.4.3); o ícone do cartão de marca fica sobre on-brand, não sobre a página.
  const isento = (arquivo: string, seletor: string) => arquivo.startsWith('components/Logo/') || seletor.includes('.ak-card-brand');
  const textos = arquivosCss(SRC)
    .filter((f) => f !== CAMINHO_CSS)
    .flatMap((f) => {
      const arquivo = relative(SRC, f).replace(/\\/g, '/');
      return [...semComentarios(readFileSync(f, 'utf8')).matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, seletor, corpo]) => {
        const token = /(?:^|;)\s*color:\s*var\(--(brand(?!-ink)[\w-]*)/.exec(corpo)?.[1];
        return token && !isento(arquivo, seletor) ? [[seletor.trim(), token]] : [];
      });
    });

  it('há texto na cor da marca para conferir', () => {
    expect(textos.map(([seletor]) => seletor)).toContain('.ak-tab[aria-current="page"]');
  });

  it.each(textos)('%s tem contraste de 4.5:1 sobre a superfície e o fundo em todos os temas', (_seletor, token) => {
    const valor = lista.find((t) => t.name === token)!.value;
    const reprovados = temas.flatMap((tema) =>
      ['surface', 'bg'].flatMap((fundo) => {
        const razao = contraste(valor[tema], lista.find((t) => t.name === fundo)!.value[tema]);
        return razao < 4.5 ? [`${tema} sobre ${fundo}: ${razao.toFixed(2)}`] : [];
      }),
    );
    expect(reprovados).toEqual([]);
  });
});

const COR_EM_FUNCAO = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|oklch|oklab|lab|lch|color|color-mix)\(/gi;
const COR_NOMEADA = /:[^;{}]*\b(white|black|red|green|blue|gray|grey|silver|orange|purple|yellow|pink|navy|teal)\b/gi;

describe('CSS dos componentes', () => {
  const arquivos = [...arquivosCss(SRC), ...arquivosCss(VITRINE)].filter((f) => f !== CAMINHO_CSS);
  const casos = arquivos.map((f) => [relative(SRC, f), f]);
  const tokens = new Set([...readFileSync(CAMINHO_CSS, 'utf8').matchAll(/--([\w-]+):/g)].map((m) => m[1]));

  it.each(casos)('%s não tem cor solta (só tokens)', (_nome, caminho) => {
    const css = semComentarios(readFileSync(caminho, 'utf8'));
    expect(css.match(COR_EM_FUNCAO)).toBeNull();
    expect(css.match(COR_NOMEADA)).toBeNull();
  });

  it.each(casos)('%s só usa var(--x) que existe nos tokens ou no próprio arquivo', (_nome, caminho) => {
    const css = semComentarios(readFileSync(caminho, 'utf8'));
    const locais = new Set([...css.matchAll(/--([\w-]+):/g)].map((m) => m[1]));
    const faltando = [...css.matchAll(/var\(--([\w-]+)/g)].map((m) => m[1]).filter((n) => !tokens.has(n) && !locais.has(n));
    expect(faltando).toEqual([]);
  });

  it('componentes .tsx não escrevem cor em hex (exceções: desenho do Logo e texto branco sobre a cor do negócio)', () => {
    const tsx = (pasta: string): string[] =>
      readdirSync(pasta).flatMap((nome) => {
        const caminho = join(pasta, nome);
        if (statSync(caminho).isDirectory()) return tsx(caminho);
        return /\.tsx?$/.test(nome) && !/\.test\.tsx?$/.test(nome) ? [caminho] : [];
      });
    const comCor = tsx(resolve(SRC, 'components'))
      .filter((f) => !f.endsWith(join('Logo', 'Logo.tsx')) && !f.endsWith(join('EstablishmentCard', 'EstablishmentCard.tsx')))
      .filter((f) => /['"`]#[0-9a-f]{3,8}['"`]/i.test(readFileSync(f, 'utf8')))
      .map((f) => relative(SRC, f));
    expect(comCor).toEqual([]);
  });

  it('todo CSS de componente entra no CSS único do pacote', () => {
    const pastaEstilos = resolve(SRC, 'styles');
    const indice = readFileSync(resolve(pastaEstilos, 'index.css'), 'utf8');
    const componentes = arquivosCss(resolve(SRC, 'components')).map((f) => relative(pastaEstilos, f).split('\\').join('/'));
    for (const css of componentes) expect(indice).toContain(`@import '${css}';`);
  });
});

describe('fundos e bordas na cor da marca (WCAG 1.4.11)', () => {
  const tokens = JSON.parse(readFileSync(CAMINHO_JSON, 'utf8'));
  const lista: { name: string; value: Record<string, string> }[] = tokens.color.tokens;
  const cor = (nome: string, tema: string) => lista.find((t) => t.name === nome)!.value[tema];
  const claros = Object.keys(lista[0].value).filter((t) => !t.endsWith('-escuro'));
  const FUNDOS = ['surface', 'bg'];
  const luz = (hex: string): number => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a: string, b: string): number => {
    const [claro, escuro] = [luz(a), luz(b)].sort((x, y) => y - x);
    return (claro + 0.05) / (escuro + 0.05);
  };
  const regras = arquivosCss(SRC)
    .filter((f) => f !== CAMINHO_CSS)
    .flatMap((f) => [...semComentarios(readFileSync(f, 'utf8')).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, seletor, corpo]) => ({ seletor: seletor.trim(), corpo })));
  /** O token da marca (ou do foco) que desenha a borda, a barra, o anel ou o controle nativo da regra. */
  const contorno = (corpo: string) => [...corpo.matchAll(/(?:^|;)\s*(?:border(?!-radius)[a-z-]*|outline[a-z-]*|box-shadow|accent-color)\s*:[^;]*?var\(--((?:brand|focus)[\w-]*)/g)].map((m) => m[1]);
  const reprovados = (token: string, temas: string[]) =>
    temas.flatMap((tema) =>
      FUNDOS.flatMap((fundo) => {
        const razao = contraste(cor(token, tema), cor(fundo, tema));
        return razao < 3 ? [`${token} no ${tema} sobre ${fundo}: ${razao.toFixed(2)}`] : [];
      }),
    );

  const bordas = regras.flatMap((r) => contorno(r.corpo).filter((t) => t !== 'brand-soft-line').map((t) => [r.seletor, t]));

  it('há borda e foco na cor da marca para conferir', () => {
    expect(bordas.map(([seletor]) => seletor)).toEqual(expect.arrayContaining(['.ak-btn:focus-visible', '.ak-chip-btn[aria-pressed="true"]']));
  });

  it.each(bordas)('%s: a borda, a barra ou o foco têm 3:1 nos temas claros', (_seletor, token) => {
    expect(reprovados(token, claros)).toEqual([]);
  });

  // Controles e estados de seleção pintados com a marca: o fundo dourado sozinho tem 1,85:1 (o suave, 1,07:1), então o
  // contorno é que precisa separar o controle da página.
  const CONTROLES = [
    '.ak-btn-primary',
    '.ak-btn-soft',
    '.ak-btn-secondary',
    '.ak-iconbtn-solid',
    '.ak-switch[aria-checked="true"]',
    '.ak-check-input:checked + .ak-check-box',
    '.ak-choice[aria-checked="true"] .ak-check-box',
    '.ak-choice[aria-checked="true"]',
    '.ak-chip-btn[aria-pressed="true"]',
    '.ak-sidenav-item[aria-current="page"]',
    '.ak-org-option[aria-selected="true"]',
    '.ak-dt-row-active, .ak-dt-row-active:hover',
  ];

  it.each(CONTROLES)('%s tem contorno de 3:1 no tema claro da Somma', (controle) => {
    const doControle = regras.filter((r) => r.seletor === controle);
    const tokensDoContorno = doControle.flatMap((r) => [...r.corpo.matchAll(/(?:^|;)\s*(?:border(?!-radius)[a-z-]*|box-shadow)\s*:[^;]*?var\(--([\w-]+)/g)].map((m) => m[1]));
    expect(tokensDoContorno.length, `${controle} sem borda nem anel`).toBeGreaterThan(0);
    expect(tokensDoContorno.filter((t) => reprovados(t, ['somma']).length === 0).length, `${controle}: ${tokensDoContorno.flatMap((t) => reprovados(t, ['somma'])).join(', ')}`).toBeGreaterThan(0);
  });

  it('fora da Somma clara nada muda: o contorno é a própria cor do fundo', () => {
    for (const tema of Object.keys(lista[0].value).filter((t) => t !== 'somma')) {
      expect([tema, cor('brand-line', tema)]).toEqual([tema, cor('brand', tema)]);
      expect([tema, cor('brand-soft-line', tema)]).toEqual([tema, cor('brand-soft', tema)]);
    }
  });
});
