import { renderIcon } from '../../icons/icons';
import { testIdParte, type TestIdProps } from '../../utils';

export interface KpiDelta {
  /** Variação já formatada, com sinal: "+12%", "−R$ 300,00". */
  value: string;
  /** Para onde o número foi. A seta e a palavra aparecem sempre; a cor só reforça. */
  direction: 'up' | 'down' | 'flat';
  /** Se a variação é boa ou ruim para quem lê (despesa subindo é ruim). Padrão: subir é bom. */
  good?: boolean;
  /** Contra o que se compara. Padrão "vs. período anterior". */
  against?: string;
}

export interface KpiCardProps extends TestIdProps {
  label: string;
  /** Valor já formatado ("R$ 12.480,00"). */
  value: string;
  delta?: KpiDelta;
  /** Frase curta abaixo do valor, quando não há comparação. */
  hint?: string;
}

const PALAVRA = { up: 'subiu', down: 'caiu', flat: 'igual' } as const;

/** Indicador do painel com comparação ao período anterior. O data-testid vai no cartão; valor e variação ganham `{base}-value` e `-delta`. */
export function KpiCard({ label, value, delta, hint, 'data-testid': testId }: KpiCardProps) {
  const bom = delta ? (delta.direction === 'flat' ? undefined : (delta.direction === 'up') === (delta.good ?? true)) : undefined;
  return (
    <div className="ak-kpi" data-testid={testId}>
      <p className="ak-kpi-label">{label}</p>
      <p className="ak-kpi-value" data-testid={testIdParte(testId, 'value')}>
        {value}
      </p>
      {delta && (
        <p className={`ak-kpi-delta ${bom === undefined ? '' : bom ? 'ak-kpi-delta-good' : 'ak-kpi-delta-bad'}`} data-testid={testIdParte(testId, 'delta')}>
          {delta.direction !== 'flat' && (
            <span className={`ak-kpi-arrow ak-kpi-arrow-${delta.direction}`} aria-hidden="true">
              {renderIcon('arrowRight', 14)}
            </span>
          )}
          <span className="ak-kpi-delta-value">
            <span className="ak-sr">{PALAVRA[delta.direction]} </span>
            {delta.value}
          </span>
          <span className="ak-kpi-against">{delta.against ?? 'vs. período anterior'}</span>
        </p>
      )}
      {!delta && hint && <p className="ak-kpi-against">{hint}</p>}
    </div>
  );
}
