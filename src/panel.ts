import {
  type Browser,
  type Device,
  type Platform,
  type Toolbar,
  browsers,
  choices,
  client,
  detect,
  devices,
  hasLegacyChromeMenu,
  isAppleMobile,
  isMobile,
  safariToolbar,
} from './device';
import { instructions } from './guide';
import type { Identity } from './identity';
import { icon, mark } from './icons';
import type { Installer } from './install';
import type { AppleLayout } from './scene';
import { watch } from './watch';

type Options = {
  surface: 'site' | 'frame' | 'modal';
  name: string;
  domain?: string;
  native?: Installer;
  close?: () => void;
  report?: (platform: Platform) => void;
  initial?: Platform;
  preview?: boolean;
};

export function panel(root: HTMLElement, options: Options) {
  let manual = false;
  let identity: Identity = { name: options.name };
  const actual = detect(client);
  const { surface, native } = options;
  const site = surface === 'site';
  const initial: Platform =
    options.initial ?? (site && !isMobile(actual.device) ? { device: 'iphone', browser: 'safari' } : actual);
  let platform = initial;
  const match = () => platform.device === actual.device && platform.browser === actual.browser;
  function defaultLayout(): AppleLayout {
    const same = match() && platform.browser === 'safari';
    const toolbar = same ? safariToolbar(client) : 'pageMenu';
    return { toolbar, sheet: 'automatic', classic: same && toolbar === 'share' };
  }
  let layout = defaultLayout();
  let stop: (() => void) | undefined;
  let view: 'glance' | 'watch' | 'help' | 'settings' = 'glance';
  const guide = () => instructions(platform, layout, match() && hasLegacyChromeMenu(client));
  const get = <T extends HTMLElement = HTMLElement>(sel: string, scope: HTMLElement = root) =>
    scope.querySelector(sel) as T;
  const action = (sel: string, click: () => void) =>
    get<HTMLButtonElement>(sel).addEventListener('click', click);

  root.classList.add('pg', `pg-${surface}`);
  root.innerHTML = `<div class="pg-top">
    <span class="pg-brand">${site ? '<img src="/icon.svg" alt="" width="28" height="28">PWA Guide' : '<b dir="auto" data-app></b>'}</span>
    <button type="button" class="pg-platform" aria-label="Change device or browser"></button>
    ${options.close ? `<button type="button" class="pg-close" aria-label="Close install guide">${icon('close')}</button>` : ''}
  </div>
  <div class="pg-quick" hidden>
    ${site ? '<img src="/icon.svg" alt="" width="78" height="78"><h2>Install PWA Guide</h2><p>Open it like an app, even offline.</p>' : ''}
    <button type="button" class="pg-primary pg-install">${icon('download')}Install app</button>
    <button type="button" class="pg-link pg-manual">Show browser steps</button>
  </div>
  <p class="pg-notice" role="status"></p>
  <div class="pg-body"></div>`;
  const body = get('.pg-body');
  const notice = get('.pg-notice');
  const quick = get('.pg-quick');
  const install = get<HTMLButtonElement>('.pg-install');
  const picker = get<HTMLButtonElement>('.pg-platform');
  if (options.close) action('.pg-close', options.close);
  function personalize(scope: HTMLElement) {
    for (const label of scope.querySelectorAll<HTMLElement>('[data-app]')) label.textContent = identity.name;
    for (const label of scope.querySelectorAll<HTMLElement>('.pg-domain'))
      label.textContent = options.domain || 'Website';
    for (const tile of scope.querySelectorAll<HTMLElement>('.pg-app-icon')) {
      if (site || options.preview) tile.innerHTML = '<img width="52" height="52" alt="" src="/icon.svg">';
      else if (identity.pixels) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 96;
        canvas.getContext('2d')?.putImageData(identity.pixels, 0, 0);
        tile.replaceChildren(canvas);
      } else tile.innerHTML = icon('globe');
    }
  }
  function updateInstall() {
    const offer = !!native?.available() && match() && view === 'glance';
    quick.hidden = !offer;
    quick.classList.toggle('pg-compact', manual);
    body.hidden = offer && !manual;
    get('.pg-manual').hidden = manual;
    install.disabled = !!native?.pending();
  }
  action('.pg-manual', () => {
    manual = true;
    updateInstall();
    get('h2', body)?.focus({ preventScroll: true });
  });
  native?.changes.addEventListener('change', updateInstall);
  install.addEventListener('click', async () => {
    if (!native) return;
    notice.textContent = '';
    const outcome = await native.request();
    if (native.done()) return;
    if (outcome === 'accepted') notice.textContent = 'Finishing setup…';
    else if (outcome === 'manual') notice.textContent = 'Use the browser menu below to install.';
    else if (outcome === 'dismissed') notice.textContent = 'Installation canceled.';
  });

  function displayContext() {
    const { device, browser } = platform;
    const name = browsers[browser];
    const label = `${name} on ${devices[device]}`;
    picker.innerHTML = `${mark(browser === 'inapp' ? 'message' : browser === 'other' ? 'globe' : browser)}<span>${name}<span class="pg-device-name"> on ${devices[device]}</span></span>${icon('down')}`;
    picker.setAttribute('aria-label', `${label}. Change device or browser`);
    picker.setAttribute('aria-expanded', String(view === 'settings'));
  }
  function setView(next: typeof view, focus?: string) {
    stop?.();
    stop = undefined;
    view = next;
    notice.textContent = '';
    displayContext();
    updateInstall();
    const data = guide();
    if (view === 'watch') {
      stop = watch(body, data.frames, personalize, () => setView('glance', '.pg-watch-link'));
    } else if (view === 'help') {
      body.innerHTML = `<div class="pg-sub">
        <h2 tabindex="-1">Looks different?</h2>
        ${data.help.map(([symbol, title, detail]) => `<details><summary>${icon(symbol)}${title}${icon('down')}</summary><p>${detail}</p></details>`).join('')}
        <button type="button" class="pg-link pg-change">${icon('tune')}Change browser or layout</button>
        <button type="button" class="pg-secondary pg-return">Back to guide</button>
        ${options.report ? '<button type="button" class="pg-link pg-report">Report a different menu</button>' : ''}</div>`;
      if (options.report) action('.pg-report', () => options.report?.(platform));
      action('.pg-return', () => setView('glance', '.pg-help'));
      action('.pg-change', () => setView('settings', 'h2'));
    } else if (view === 'settings') {
      settings();
    } else {
      const canCopy = data.copy && surface !== 'frame' && window === window.top;
      body.innerHTML = `<div class="pg-glance">${data.glance}</div>
        ${canCopy ? `<button type="button" class="pg-secondary pg-copy">${icon('copy')}Copy link</button>` : ''}
        <div class="pg-tools">${data.frames.length ? `<button type="button" class="pg-link pg-watch-link">${icon('play')}Watch how</button>` : ''}
        <button type="button" class="pg-link pg-help">${icon('help')}Looks different?</button></div>`;
      if (canCopy)
        action('.pg-copy', async () => {
          try {
            await navigator.clipboard.writeText(location.href);
            notice.textContent = 'Link copied.';
          } catch {
            notice.textContent = 'Copy the link from the address bar.';
          }
        });
      if (data.frames.length) action('.pg-watch-link', () => setView('watch'));
      action('.pg-help', () => setView('help', 'h2'));
    }
    personalize(root);
    if (focus) (body.hidden ? install : get(focus, body))?.focus({ preventScroll: true });
    if (surface === 'frame' && window.scrollY > 0) window.scrollTo(0, 0);
    root.closest('dialog')?.scrollTo(0, 0);
  }

  function settings() {
    const field = (key: string, label: string) =>
      `<label>${label}<span><select class="pg-${key}"></select>${icon('down')}</span></label>`;
    body.innerHTML = `<div class="pg-sub">
      <h2 tabindex="-1">Match your screen</h2>
      ${field('device', 'Device')}${field('browser', 'Browser')}${field('toolbar', 'Button beside the address')}${field('sheet', 'What opens after Share?')}
      <button type="button" class="pg-primary pg-apply">Show guide ${icon('arrow')}</button>
      <button type="button" class="pg-link pg-reset">Use my browser</button></div>`;
    function fill<T extends string>(
      key: string,
      labels: Record<T, string>,
      selected: T,
      keys = Object.keys(labels) as T[],
    ) {
      const select = get<HTMLSelectElement>(`.pg-${key}`);
      select.replaceChildren(...keys.map((k) => new Option(labels[k], k, false, k === selected)));
      return select;
    }
    const d = fill<Device>('device', devices, platform.device);
    const b = fill<Browser>('browser', browsers, platform.browser, choices[platform.device]);
    const t = fill<Toolbar>(
      'toolbar',
      { pageMenu: 'Page Menu', more: 'More (…)', share: 'Share' },
      layout.toolbar,
    );
    const s = fill<AppleLayout['sheet']>(
      'sheet',
      { automatic: 'Show both options', compact: 'A row with View More', list: 'A list of actions' },
      layout.sheet,
    );
    if (layout.classic && s.options[0]) s.options[0].textContent = 'Use my Safari version';
    const update = () => {
      const device = d.value as Device;
      const browser = b.value as Browser;
      (t.closest('label') as HTMLElement).hidden = device !== 'iphone' || browser !== 'safari';
      (s.closest('label') as HTMLElement).hidden =
        !isAppleMobile(device) || browser === 'inapp' || browser === 'other';
    };
    d.addEventListener('change', () => {
      const device = d.value as Device;
      fill<Browser>(
        'browser',
        browsers,
        device === actual.device ? actual.browser : (choices[device][0] ?? 'other'),
        choices[device],
      );
      update();
    });
    b.addEventListener('change', update);
    update();
    action('.pg-apply', () => {
      const same = platform.device === d.value && platform.browser === b.value;
      platform = { device: d.value as Device, browser: b.value as Browser };
      const fresh = defaultLayout();
      layout = {
        toolbar: same || t.value !== layout.toolbar ? (t.value as Toolbar) : fresh.toolbar,
        sheet: same || s.value !== layout.sheet ? (s.value as AppleLayout['sheet']) : fresh.sheet,
        classic: fresh.classic && s.value !== 'compact',
      };
      setView('glance', 'h2');
    });
    action('.pg-reset', () => useDetectedDevice());
  }
  function useDetectedDevice() {
    platform = actual;
    layout = defaultLayout();
    setView('glance', 'h2');
  }
  action('.pg-platform', () => (view === 'settings' ? setView('glance', 'h2') : setView('settings', 'h2')));
  setView('glance');
  return {
    identify: (value: Identity) => {
      identity = value;
      personalize(root);
    },
    current: () => platform,
    useDetectedDevice,
    reset: () => setView('glance'),
    destroy: () => {
      stop?.();
      native?.changes.removeEventListener('change', updateInstall);
      root.replaceChildren();
    },
  };
}
