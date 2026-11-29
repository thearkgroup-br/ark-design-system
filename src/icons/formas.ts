/**
 * Os desenhos dos ícones como dados, sem React nem DOM (IRIS-446): a web desenha com `<svg>` e o app com o
 * react-native-svg, a partir daqui. Grade de 24, traço de 1,75 e cantos arredondados.
 */
export const ICON_NAMES = [
  'home', 'store', 'menu', 'users', 'user', 'plus', 'search', 'close', 'chevronRight', 'chevronLeft', 'chevronDown',
  'check', 'info', 'alert', 'calendar', 'clock', 'lock', 'sun', 'moon', 'settings', 'logout', 'chart', 'code', 'pulse',
  'chat', 'whatsapp', 'mail', 'phone', 'pin', 'edit', 'trash', 'filter', 'external', 'arrowRight', 'heart', 'star',
  'bow', 'eye', 'eyeOff',
  'checkCircle', 'image', 'globe', 'tag', 'homeFill', 'calendarFill', 'userFill', 'storeFill',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export type Forma = ['path' | 'line' | 'circle' | 'rect' | 'polyline' | 'polygon', Record<string, string | number>];

export const TRACO = 1.75;

export const tracoDe = (nome: IconName): number => (nome === 'check' ? 3 : nome === 'star' ? 1.6 : TRACO);

/** Forma preenchida, sem traço: as versões da aba ativa. */
const cheio = (d: string): Forma => ['path', { d, fill: 'currentColor', stroke: 'none', fillRule: 'evenodd' }];

const FORMAS: Record<IconName, Forma[]> = {
  home: [['path', { d: 'M3.5 10.6c0-.6.3-1.1.7-1.5l6.7-5.6a1.7 1.7 0 0 1 2.2 0l6.7 5.6c.4.4.7.9.7 1.5V18.5a2.5 2.5 0 0 1-2.5 2.5H6a2.5 2.5 0 0 1-2.5-2.5z' }], ['path', { d: 'M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21' }]],
  store: [['path', { d: 'M3 9l1.6-5h14.8L21 9' }], ['path', { d: 'M3 9a3 3 0 0 0 6 0a3 3 0 0 0 6 0a3 3 0 0 0 6 0' }], ['path', { d: 'M5 11.6V20h14v-8.4' }], ['path', { d: 'M10 20v-5h4v5' }]],
  menu: [['line', { x1: 4, y1: 7, x2: 20, y2: 7 }], ['line', { x1: 4, y1: 12, x2: 20, y2: 12 }], ['line', { x1: 4, y1: 17, x2: 20, y2: 17 }]],
  users: [['circle', { cx: 9, cy: 8, r: 3.5 }], ['path', { d: 'M2.5 20c0-3.3 3-5.5 6.5-5.5s6.5 2.2 6.5 5.5' }], ['circle', { cx: 17, cy: 9, r: 2.8 }], ['path', { d: 'M17 14.5c2.6 0 4.5 1.8 4.5 4.5' }]],
  user: [['circle', { cx: 12, cy: 8, r: 4 }], ['path', { d: 'M4 21c0-4 4-6 8-6s8 2 8 6' }]],
  plus: [['line', { x1: 12, y1: 5, x2: 12, y2: 19 }], ['line', { x1: 5, y1: 12, x2: 19, y2: 12 }]],
  search: [['circle', { cx: 11, cy: 11, r: 7 }], ['line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 }]],
  close: [['line', { x1: 18, y1: 6, x2: 6, y2: 18 }], ['line', { x1: 6, y1: 6, x2: 18, y2: 18 }]],
  chevronRight: [['polyline', { points: '9 18 15 12 9 6' }]],
  chevronLeft: [['polyline', { points: '15 18 9 12 15 6' }]],
  chevronDown: [['polyline', { points: '6 9 12 15 18 9' }]],
  check: [['polyline', { points: '20 6 9 17 4 12' }]],
  info: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 8h.01' }], ['path', { d: 'M11 12h1v4h1' }]],
  alert: [['path', { d: 'M12 9v4' }], ['path', { d: 'M12 17h.01' }], ['path', { d: 'M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' }]],
  calendar: [['rect', { x: 3.5, y: 4.5, width: 17, height: 16.5, rx: 4 }], ['line', { x1: 16, y1: 2.5, x2: 16, y2: 6.5 }], ['line', { x1: 8, y1: 2.5, x2: 8, y2: 6.5 }], ['line', { x1: 3.5, y1: 10, x2: 20.5, y2: 10 }]],
  clock: [['circle', { cx: 12, cy: 12, r: 9 }], ['polyline', { points: '12 7 12 12 15 14' }]],
  lock: [['rect', { x: 4, y: 11, width: 16, height: 10, rx: 3.5 }], ['path', { d: 'M8 11V7a4 4 0 0 1 8 0v4' }]],
  sun: [['circle', { cx: 12, cy: 12, r: 4 }], ['path', { d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' }]],
  moon: [['path', { d: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' }]],
  settings: [['circle', { cx: 12, cy: 12, r: 3 }], ['path', { d: 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z' }]],
  logout: [['path', { d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' }], ['polyline', { points: '16 17 21 12 16 7' }], ['line', { x1: 21, y1: 12, x2: 9, y2: 12 }]],
  chart: [['line', { x1: 4, y1: 20.5, x2: 20, y2: 20.5 }], ['rect', { x: 5.5, y: 11, width: 3, height: 6.5, rx: 1.2 }], ['rect', { x: 10.5, y: 5, width: 3, height: 12.5, rx: 1.2 }], ['rect', { x: 15.5, y: 14, width: 3, height: 3.5, rx: 1.2 }]],
  code: [['polyline', { points: '8 6 2 12 8 18' }], ['polyline', { points: '16 6 22 12 16 18' }]],
  pulse: [['polyline', { points: '2 12 7 12 10 5 14 19 17 12 22 12' }]],
  chat: [['path', { d: 'M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z' }]],
  whatsapp: [['path', { d: 'M360,0C161.18,0,0,161.18,0,360c0,65.41,17.45,126.75,47.94,179.61L0,720l187.02-44.21c51.34,28.18,110.28,44.21,172.98,44.21,198.82,0,360-161.18,360-360S558.82,0,360,0ZM360,655.52c-60.17,0-116.13-17.98-162.82-48.87l-110.49,28.14,30.99-105.61c-33.53-47.93-53.2-106.26-53.2-169.19,0-163.21,132.31-295.52,295.52-295.52s295.52,132.31,295.52,295.52-132.31,295.52-295.52,295.52Z', fill: 'currentColor', stroke: 'none', transform: 'scale(0.033333)' }], ['path', { d: 'M444.35,407.52l87.1,41.06c4,1.88,6.56,5.94,6.2,10.34-.94,11.46-5.54,34.43-26.13,55.02-58.12,58.12-162.49-7.64-166.74-10.18-25.67-13.79-50.06-32.24-73.19-55.36-23.12-23.12-41.58-47.52-55.37-73.19-2.55-4.24-68.31-108.61-10.18-166.74,20.59-20.59,43.56-25.19,55.02-26.13,4.41-.36,8.46,2.2,10.34,6.2l41.07,87.1c1.94,4.12,1.09,9.02-2.13,12.24l-30.61,30.61c-6.62,6.62-8.56,16.93-4,25.11,11.17,20.03,26.19,39.32,43.59,57.07,17.75,17.4,37.04,32.43,57.07,43.59,8.18,4.56,18.48,2.62,25.11-4l30.61-30.61c3.22-3.22,8.12-4.08,12.24-2.13Z', fill: 'currentColor', stroke: 'none', transform: 'scale(0.033333)' }]],
  mail: [['rect', { x: 3, y: 5, width: 18, height: 14, rx: 3.5 }], ['path', { d: 'M4 7.5l6.9 5a1.9 1.9 0 0 0 2.2 0l6.9-5' }]],
  phone: [['path', { d: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z' }]],
  pin: [['path', { d: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z' }], ['circle', { cx: 12, cy: 9.5, r: 2.5 }]],
  edit: [['path', { d: 'M12 20h9' }], ['path', { d: 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z' }]],
  trash: [['polyline', { points: '3 6 5 6 21 6' }], ['path', { d: 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6' }], ['path', { d: 'M10 11v6M14 11v6' }], ['path', { d: 'M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2' }]],
  filter: [['path', { d: 'M4 4h16c.8 0 1.3.9.8 1.6L15 12.5v5.6c0 .4-.2.7-.5.9l-3.2 2c-.7.4-1.6 0-1.6-.9v-7.6L3.2 5.6C2.7 4.9 3.2 4 4 4z' }]],
  external: [['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }], ['polyline', { points: '15 3 21 3 21 9' }], ['line', { x1: 10, y1: 14, x2: 21, y2: 3 }]],
  eye: [['path', { d: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z' }], ['circle', { cx: 12, cy: 12, r: 3 }]],
  eyeOff: [['path', { d: 'M9.9 5.2A10.5 10.5 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.1 4M6.1 6.1A17.4 17.4 0 0 0 2 12s3.6 7 10 7a10.3 10.3 0 0 0 4.3-.9' }], ['path', { d: 'M9.9 9.9a3 3 0 0 0 4.2 4.2' }], ['line', { x1: 3, y1: 3, x2: 21, y2: 21 }]],
  bow: [['path', { d: 'M12 12 4.5 7.5v9L12 12Z' }], ['path', { d: 'M12 12l7.5-4.5v9L12 12Z' }], ['circle', { cx: 12, cy: 12, r: 1.5 }], ['path', { d: 'M10.5 13.5 8 20' }], ['path', { d: 'M13.5 13.5 16 20' }]],
  arrowRight: [['line', { x1: 5, y1: 12, x2: 19, y2: 12 }], ['polyline', { points: '12 5 19 12 12 19' }]],
  checkCircle: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'm8.2 12.2 2.6 2.6 5-5.2' }]],
  image: [['rect', { x: 3.5, y: 4, width: 17, height: 16, rx: 4 }], ['circle', { cx: 9, cy: 9.5, r: 1.6 }], ['path', { d: 'm4.5 17.5 4.6-4.4a1.5 1.5 0 0 1 2.1 0l2.3 2.2 2.2-2a1.500 1.500 0 0 1 2 0l2.300 2.100' }]],
  globe: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M3 12h18' }], ['path', { d: 'M12 3c2.5 2.6 3.7 5.6 3.700 9s-1.200 6.400-3.700 9c-2.500-2.600-3.700-5.600-3.700-9S9.500 5.600 12 3z' }]],
  tag: [['path', { d: 'M3.5 5.500a2 2 0 0 1 2-2h5.700c.500 0 1 .200 1.400.600l7.500 7.500a2 2 0 0 1 0 2.800l-5.700 5.700a2 2 0 0 1-2.800 0L4.100 12.600a2 2 0 0 1-.600-1.400z' }], ['circle', { cx: 8.5, cy: 8.5, r: 1.3 }]],
  homeFill: [cheio('M10.900 3.400a1.700 1.700 0 0 1 2.200 0l6.700 5.600c.400.400.700.900.700 1.500v8A2.500 2.500 0 0 1 18 21h-2.500a.500.500 0 0 1-.500-.500v-4a3 3 0 0 0-6 0v4a.500.500 0 0 1-.500.500H6a2.500 2.500 0 0 1-2.500-2.500v-8c0-.600.300-1.100.700-1.500z')],
  calendarFill: [cheio('M8 1.600a1 1 0 0 1 1 1v1h6v-1a1 1 0 1 1 2 0v1.100A4.500 4.500 0 0 1 21 8v9a4.500 4.500 0 0 1-4.500 4.500h-9A4.500 4.500 0 0 1 3 17V8a4.500 4.500 0 0 1 4-4.300V2.600a1 1 0 0 1 1-1zM4.600 9.400v1.300h14.800V9.400z')],
  userFill: [cheio('M12 3.300a4.700 4.700 0 1 1 0 9.400 4.700 4.700 0 0 1 0-9.400z'), cheio('M3.500 19.900C3.500 16.200 7.600 14.200 12 14.200s8.500 2 8.500 5.700c0 .700-.500 1.100-1.200 1.100H4.700c-.700 0-1.200-.400-1.200-1.100z')],
  storeFill: [cheio('M5.700 3h12.600c.500 0 .900.300 1 .800L21 9a3 3 0 0 1-6 .500 3 3 0 0 1-6 0A3 3 0 0 1 3 9l1.700-5.200c.100-.500.500-.800 1-.800z'), cheio('M5 13.600a4.600 4.600 0 0 0 4-.800 4.500 4.500 0 0 0 6 0 4.600 4.600 0 0 0 4 .800V18.500a2.500 2.500 0 0 1-2.500 2.500H15v-4a3 3 0 0 0-6 0v4H7.500A2.500 2.500 0 0 1 5 18.500z')],
  heart: [['path', { d: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z' }]],
  star: [['polygon', { points: '12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3' }]],
};

export const formasDe = (nome: IconName): Forma[] => FORMAS[nome];

/**
 * O ícone de destaque, colorido (atalho de serviços): um cartão marcado, com um brilho. As cores
 * são sempre tokens; no app, `var(--x)` vira a cor `x` do tema.
 */
export const TRACO_DO_DESTAQUE = 2;

export const DESTAQUE: Forma[] = [
  ['rect', { x: 2.5, y: 4.5, width: 16, height: 16, rx: 5, fill: 'var(--brand)', stroke: 'none' }],
  ['path', { d: 'M7 12.5l2.7 2.7 4.8-5', fill: 'none', stroke: 'var(--on-brand)' }],
  ['path', { d: 'M18.5 1.5l1.2 3.1 3.1 1.2-3.1 1.2-1.2 3.1-1.2-3.1-3.1-1.2 3.1-1.2z', fill: 'var(--warning)', stroke: 'none' }],
];
