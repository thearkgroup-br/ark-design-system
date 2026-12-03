import { useContext, useId, useLayoutEffect } from 'react';
import { ContextoDoPainel } from './contexto';

/**
 * Para o que tem alteração não salva mas salva pelos próprios botões (contagem, preços digitados):
 * o DetailPanel em volta passa a guardar a saída, sem criar rodapé.
 */
export function useDetailDirty(dirty: boolean): void {
  const marcar = useContext(ContextoDoPainel)?.marcarSujo;
  const chave = useId();
  useLayoutEffect(() => {
    if (!dirty) return;
    marcar?.(chave, true);
    return () => marcar?.(chave, false);
  }, [marcar, chave, dirty]);
}
