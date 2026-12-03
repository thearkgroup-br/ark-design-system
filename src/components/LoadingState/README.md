# LoadingState

Carregando do painel: nada nos primeiros 300 ms, Skeleton até 10 s e, depois, "O <Produto> está ligando o servidor. Na primeira vez do dia isso leva até 1 minuto." com "Tentar de novo" (e tentativas automáticas a cada `retryEveryMs`, padrão 8 s).

Props: `loading`, `product`, `skeleton`, `onRetry`, `retryEveryMs`, `delayMs`, `limitMs`. data-testid: `-slow`, `-retry-button`.
