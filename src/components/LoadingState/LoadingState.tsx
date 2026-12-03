import { useEffect, useRef, type ReactNode } from 'react';
import { CARREGAMENTO_ATRASO_MS, CARREGAMENTO_LIMITE_MS, testIdParte, useEstadoDeCarregamento, type TestIdProps } from '../../utils';
import { Button } from '../Button/Button';
import { Skeleton } from '../Skeleton/Skeleton';

export interface LoadingStateProps extends TestIdProps {
  /** Carregando agora. Com false não desenha nada. */
  loading: boolean;
  /** Skeleton no formato real do conteúdo. Sem ele, desenha linhas genéricas. */
  skeleton?: ReactNode;
  /** Nome do produto na frase de servidor dormindo: "O Somma está ligando o servidor." */
  product: string;
  /** "Tentar de novo": busca outra vez. Também é chamado sozinho a cada `retryEveryMs` depois dos 10 s. */
  onRetry?: () => void;
  /** Tempo entre as tentativas automáticas, em ms. Padrão 8000; 0 desliga. */
  retryEveryMs?: number;
  /** Atraso antes do skeleton (padrão 300 ms) e limite antes da mensagem (padrão 10 s). */
  delayMs?: number;
  limitMs?: number;
}

/** Skeleton genérico: uma linha de título e quatro linhas de lista. */
export function SkeletonPadrao() {
  return (
    <div className="ak-loading-skeleton">
      <Skeleton width="40%" height={20} />
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} height={44} radius={12} />
      ))}
    </div>
  );
}

/**
 * Estado de carregamento da tela: nada nos primeiros 300 ms, Skeleton depois disso e, passados 10 s, a mensagem
 * "O Produto está ligando o servidor…" com "Tentar de novo" (e tentativas automáticas). O data-testid vai na área;
 * a mensagem ganha `{base}-slow` e o botão `{base}-retry-button`.
 */
export function LoadingState({ loading, skeleton, product, onRetry, retryEveryMs = 8000, delayMs = CARREGAMENTO_ATRASO_MS, limitMs = CARREGAMENTO_LIMITE_MS, 'data-testid': testId }: LoadingStateProps) {
  const estado = useEstadoDeCarregamento(loading, { atrasoMs: delayMs, limiteMs: limitMs });
  const tentar = useRef(onRetry);
  useEffect(() => {
    tentar.current = onRetry;
  }, [onRetry]);
  useEffect(() => {
    if (estado !== 'demorou' || !retryEveryMs) return;
    const t = setInterval(() => tentar.current?.(), retryEveryMs);
    return () => clearInterval(t);
  }, [estado, retryEveryMs]);

  if (!loading || estado === 'oculto') return null;
  if (estado === 'skeleton') {
    return (
      <div className="ak-loading" aria-busy="true" aria-label="Carregando" role="status" data-testid={testId}>
        {skeleton ?? <SkeletonPadrao />}
      </div>
    );
  }
  return (
    <div className="ak-loading ak-loading-slow" role="status" data-testid={testId}>
      <p className="ak-loading-text" data-testid={testIdParte(testId, 'slow')}>
        O {product} está ligando o servidor. Na primeira vez do dia isso leva até 1 minuto.
      </p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} data-testid={testIdParte(testId, 'retry-button')}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
