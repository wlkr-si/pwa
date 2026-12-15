// Only first-party template names reach these helpers. No URL or device strings are rendered.
const strokes = {
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  play: 'M6 4l13 8-13 8Z',
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
  previous: 'M5 5v14M19 5l-11 7 11 7z',
  next: 'M19 5v14M5 5l11 7-11 7z',
  devices: 'M2 15v-9Q2 4 4 4H17 M1 18h10M15 9H21Q22 9 22 10V19Q22 20 21 20H15Q14 20 14 19V10Q14 9 15 9',
  glasses:
    'M1.5 12h1M2.45 12a3.85 3.85 0 1 0 7.7 0 3.85 3.85 0 1 0-7.7 0M10.1 11.2q1.9-.8 3.8 0M13.85 12a3.85 3.85 0 1 0 7.7 0 3.85 3.85 0 1 0-7.7 0M21.5 12h1',
  read: 'M2 7a5 5 0 1 1 10 0a5 5 0 1 1 -10 0M4 7h6M7 4v6M15 6H22M15 11H22M3 16H22M3 21H22',
  papers: 'M9 2H15L20 7V17H16M15 2V7H20M4 8H11L15 12V22H4ZM11 8V12H15',
  print: 'M6 8V3H18V8M6 17H2V9H22V17H18M6 14H18V21H6Z',
  left: 'm14.5 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  more: 'M5 12h.1m6.9 0h.1m6.9 0h.1',
  dots: 'M12 5v.1m0 6.9v.1m0 6.9v.1',
  pageMenu: 'M3 5h18M3 12h12M3 19h9',
  menu: 'M3.5 5.5h17M3.5 12h17m-17 6.5h17',
  share:
    'M8.5 8.5H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-2.5M12 14V2m-4 4 4-4 4 4',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  add: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 4.5v9m-4.5-4.5h9',
  copy: 'M9 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm4 13 5 5L20 6',
  code: 'm7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16',
  help: 'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0Zm-13-3a3.1 3.1 0 0 1 6-.4c.85 3-3 3.05-3 5M12 17h.01',
  qr: 'M2.7 2.7h6.8v6.8H2.7zM14.5 2.7h6.8v6.8h-6.8zM2.7 14.5h6.8v6.8H2.7zM14.5 14.5h.1m6.7 0h.1m-3.45 3.4h.1m-3.55 3.4h.1m6.7 0h.1',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14',
  flag: 'M6 3.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v18l-6-4-6 4z',
  tabs: 'M7 9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM3 16V5a2 2 0 0 1 2-2h11',
  refresh: 'M19.8 8A8.6 8.6 0 1 0 20 15m0-12v5h-5',
  page: 'M4 4h16v8H4zM4 16h16M4 20h16',
  find: 'M18 11V7l-5-5H4v20h8m3-8a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-1 3 6 5',
  translate:
    'M12 5H2v13h9L9 2H2v3m8 0h12v17H12l-1-4m4-9v1m-3 1h8m-3 0q-1 5-5 7m1-5q2 3 5 4M8 9a2.5 2.5 0 1 0 0 4v-2H6',
  shareAndroid:
    'M21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-.4-1.6 6.8-4m-6.8 7.2 6.8 4',
  home: 'M3 10 12 2l9 8v11h-6v-7H9v7H3z',
  globe: 'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0zM2 12h20m-10-10q-9 10 0 20 9-10 0-20z',
  star: 'm12 2 3.2 6.35 7 1.02-5.1 5 1.2 7L12 18l-6.3 3.37 1.2-7-5.1-5 7-1.02z',
  external: 'M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M13 3h8v8M21 3 10 14',
  computer: 'M3 4h18v13H3zM1 20h22',
  install: 'M12 3H3a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-3M6 21h12M18 1v10m-4-4 4 4 4-4',
  phoneInstall: 'M8 3h10v18H8v-3M3 12h10m-4-4 4 4-4 4M8 3v3M12 18h2',
  phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm4 17h2',
  tablet: 'M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm6 17h2',
  apps: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17.5h7M17.5 14v7',
  message: 'M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H9l-6 3z',
  tune: 'M3 7h10m4 0h4M3 17h4m4 0h10M17 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  lock: 'M6 10h12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Zm2 0V7a4 4 0 1 1 8 0v3',
} as const;
export type Icon = keyof typeof strokes;
export function icon(name: Icon) {
  const weight = name === 'more' || name === 'dots' ? 3.7 : 1.85;
  return `<svg class="icon i-${name}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${weight}" stroke-linejoin="round" stroke-linecap="round"><path d="${strokes[name]}"/></svg>`;
}

const symbols = {
  apple:
    '<path fill="#202020" d="M17.4.7c.1 1.4-.5 2.7-1.3 3.6-.9 1-2.3 1.8-3.6 1.7-.1-1.3.5-2.7 1.3-3.5.8-.9 2.3-1.7 3.6-1.8ZM21.7 17c-.5 1.5-1.3 3-2.2 4.3-1 1.3-1.9 2.2-3.3 2.1-1.2 0-2.1-.8-3.7-.8-1.6 0-2.6.8-3.8.8-1.4 0-2.4-.9-3.4-2.3C2.5 17.2.9 11.3 3.9 8c1.2-1.3 2.7-2 4.4-2 1.4 0 3.1 1 4.1 1 1 0 2.9-1.2 4.8-1.1 1.9.1 3.3.9 4.2 2.1-3.7 2.2-3.5 7.3.3 9Z"/>',
  android:
    '<path d="M1 18C1 6 23 6 23 18Z" fill="#32a65e"/><path d="m5.8 5.6 2.3 4m10-4-2.3 4" stroke="#32a65e" stroke-width="1.45" stroke-linecap="round"/><circle cx="7.3" cy="14" r="1" fill="white"/><circle cx="16.7" cy="14" r="1" fill="white"/>',
  safari:
    '<circle cx="12" cy="12" r="11.7" fill="#1997f7"/><circle cx="12" cy="12" r="9.6" fill="none" stroke="white" stroke-width="1.8" stroke-dasharray=".51 1.375"/><circle cx="12" cy="12" r="7.6" fill="#1385ee"/><path d="m4 20 6.2-9.8 3.6 3.6z" fill="#fff"/><path d="m20 4-6.2 9.8-3.6-3.6z" fill="#ff3c32"/><path d="M4 20 20 4l-6.2 9.8z" fill="#132460" opacity=".24"/>',
  chrome:
    '<circle cx="12" cy="12" r="11.6" fill="#1ba360"/><path fill="#e93e32" d="M2 6.2A11.58 11.58 0 0 1 22 6.2L12 6.2 7 15Z"/><path fill="#f8b900" d="M22 6.2a11.58 11.58 0 0 1-10 17.4L17 15l-5-8.8Z"/><circle cx="12" cy="12" r="5.25" fill="#2080f4" stroke="white" stroke-width="1.35"/>',
  edge: '<circle cx="12" cy="12" r="11.4" fill="#0e73cd"/><path d="M.7 12C.7-2 22-4 23.4 11c.3 6.3-8.4 7-11.7 4 8-7-5-13-11-3Z" fill="#0cbeb1"/><path d="M22 17c-9 4-18-2-12-8C2 11 2 21 10 23q8 2 12-6" fill="#1954b4"/>',
  firefox:
    '<circle cx="12" cy="13" r="10.5" fill="#7039dc"/><path d="M4 5q-9 14 6 18c12 2 18-14 4-22q2 3 1 6 7 9-2 12-9 1-7-7l6-1-4-2 1-4-3 2Z" fill="#ff6926"/><path d="M15 1q9 6 6 14c0-6-6-7-6-14Z" fill="#ffbf17"/>',
  samsung:
    '<circle cx="12" cy="12" r="11" fill="#7558ee"/><circle cx="12" cy="12" r="5.9" fill="#fff"/><ellipse cx="12" cy="12" rx="10" ry="3" transform="rotate(-30 12 12)" stroke="#c5deff" stroke-width="1.75" fill="none"/>',
  brave:
    '<path d="m3 3 4-.3L8 1h8l1 1.7 4 .3 2 5-3 11-8 5-8-5L1 8z" fill="#f54c16"/><path d="M5 6q7-5 14 0l-3 6-1 5-3 2-3-2-1-5z" fill="white"/><path d="m7 9 4 1-1 3m7-4-4 1 1 3-2 2-2-2" stroke="#f54c16" stroke-width="1.4" fill="none"/>',
};
export function mark(name: keyof typeof symbols | Icon) {
  if (name in symbols)
    return `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">${symbols[name as keyof typeof symbols]}</svg>`;
  return icon(name as Icon);
}
