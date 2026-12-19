const DINHEIRO = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const NOTA = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** O que mostrar quando o valor não é um número (dado faltando da API). */
export const SEM_VALOR = '—';

/** Dinheiro no formato do design system: "R$ 35,00", "R$ 1.234,50", "-R$ 10,00". Sem número válido, "—". */
export function formatarDinheiro(valor: number): string {
  if (!Number.isFinite(valor)) return SEM_VALOR;
  const centavos = Math.round(valor * 100);
  const texto = `R$ ${DINHEIRO.format(Math.abs(centavos) / 100)}`;
  return centavos < 0 ? `-${texto}` : texto;
}

/** Nota com vírgula e uma casa: "4,8". Sem número válido, "—". */
export function formatarNota(valor: number): string {
  return Number.isFinite(valor) ? NOTA.format(valor) : SEM_VALOR;
}

/** Iniciais das palavras que têm letra: número e pontuação não contam. */
function letrasIniciais(texto: string): string[] {
  return texto.replace(/\d+\s*[ºª]/g, ' ').split(/\s+/).flatMap((palavra) => palavra.match(/\p{L}/u) ?? []);
}

/**
 * Primeira e última inicial, em maiúsculas ("Maria da Silva" → "MS"). Só letras: o que está entre parênteses fica de
 * fora ("Fulano da Silva (QA)" → "FS"), a não ser que o nome inteiro esteja neles. Sem letra nenhuma, "".
 */
export function iniciais(nome: string | undefined): string {
  const texto = String(nome ?? '').normalize('NFC');
  const fora = letrasIniciais(texto.replace(/\([^)]*\)?/g, ' '));
  const letras = fora.length > 0 ? fora : letrasIniciais(texto);
  if (letras.length === 0) return '';
  return (letras[0] + (letras.length > 1 ? letras[letras.length - 1] : '')).toUpperCase();
}
