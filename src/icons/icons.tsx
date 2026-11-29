import type { ReactElement } from 'react';

import { DESTAQUE, TRACO_DO_DESTAQUE, formasDe, tracoDe, type Forma, type IconName } from './formas';

/** Ícones de traço 1,75, viewBox 24, em currentColor. Sempre aria-hidden: quem usa dá o nome acessível. */
export { ICON_NAMES } from './formas';
export type { IconName } from './formas';

const desenhar = (formas: Forma[]) => formas.map(([Tag, attrs], i) => <Tag key={i} {...(attrs as object)} />);

/** Desenha o SVG de um ícone. Uso interno dos componentes; o componente público é o Icon. */
export function renderIcon(name: IconName, size = 20, filled = false): ReactElement {
  const fill = filled && (name === 'heart' || name === 'star') ? 'currentColor' : 'none';
  const strokeWidth = tracoDe(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-icon={name}
    >
      {desenhar(formasDe(name))}
    </svg>
  );
}

/** O ícone de destaque colorido (IRIS-446). */
export function renderDestaque(size = 28): ReactElement {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth={TRACO_DO_DESTAQUE} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" data-icon="destaque">
      {desenhar(DESTAQUE)}
    </svg>
  );
}
