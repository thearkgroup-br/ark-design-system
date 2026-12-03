import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

/**
 * Menu que abre sobre a tela (troca de empresa, menu da conta): fecha com Esc, clicando fora e ao perder o foco
 * para fora dele. O Esc devolve o foco ao botão que abriu. `raiz` é o elemento que contém botão e menu.
 */
export function usePopover(): { aberto: boolean; abrir: () => void; fechar: () => void; alternar: () => void; raiz: RefObject<HTMLDivElement> } {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const fechar = useCallback(() => setAberto(false), []);
  useEffect(() => {
    if (!aberto) return;
    const aoApertar = (e: MouseEvent | TouchEvent) => {
      if (raiz.current && !raiz.current.contains(e.target as Node)) setAberto(false);
    };
    const aoTecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAberto(false);
      raiz.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
    };
    const aoFocar = (e: FocusEvent) => {
      if (raiz.current && e.target instanceof Node && !raiz.current.contains(e.target)) setAberto(false);
    };
    document.addEventListener('mousedown', aoApertar);
    document.addEventListener('touchstart', aoApertar);
    document.addEventListener('keydown', aoTecla);
    document.addEventListener('focusin', aoFocar);
    return () => {
      document.removeEventListener('mousedown', aoApertar);
      document.removeEventListener('touchstart', aoApertar);
      document.removeEventListener('keydown', aoTecla);
      document.removeEventListener('focusin', aoFocar);
    };
  }, [aberto]);
  return { aberto, abrir: () => setAberto(true), fechar, alternar: () => setAberto((v) => !v), raiz };
}
