import { type Installer, installer } from './install';
import { appName, type Identity, readApp } from './identity';

type Mount = (
  slot: HTMLDivElement,
  name: string,
  close: () => void,
  native: Installer,
) => { destroy: () => void; identify: (value: Identity) => void };

// Keep the trigger and its dialog independent of the host's resets and layout.
// A nonce on the script also works with older browsers without adopted sheets.
function styles(root: ShadowRoot | Document, css: string, nonce?: string) {
  if ('adoptedStyleSheets' in root && 'replaceSync' in CSSStyleSheet.prototype) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    return () => {
      root.adoptedStyleSheets = root.adoptedStyleSheets.filter((item) => item !== sheet);
    };
  }
  const style = document.createElement('style');
  if (nonce) style.nonce = nonce;
  style.textContent = css;
  (root instanceof Document ? root.head : root).append(style);
  return () => style.remove();
}

const css = `
:host{all:initial;direction:ltr;color-scheme:light}
[hidden],dialog:not([open]){display:none!important}
button,dialog{box-sizing:border-box;font:600 16px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:100px;background:#1c1c1a;color:#fff;min-height:46px;padding:0 19px;cursor:pointer;touch-action:manipulation}
button:focus-visible{outline:3px solid #1877da;outline-offset:3px}
button:active{opacity:.84}
button:disabled{cursor:progress}
dialog{position:fixed;inset:0;margin:auto;border:0;border-radius:26px;width:min(410px,calc(100% - 24px));max-width:none;height:fit-content;max-height:calc(100vh - 26px);max-height:calc(100dvh - 26px);padding:0;background:#fffefa;color:#1c1c1a;box-shadow:0 16px 72px #0003;overflow:auto;overscroll-behavior:contain;text-align:center}
dialog::backdrop{background:#130f0b70}
iframe{border:0;width:100%;display:block;max-height:calc(100vh - 26px);max-height:calc(100dvh - 26px)}
.fallback{padding:26px;line-height:1.55}
.fallback p{font-weight:400}
.late{margin:16px auto 0}
@media(prefers-reduced-motion:no-preference){dialog[open]{animation:enter .24s cubic-bezier(.23,1,.32,1)}@keyframes enter{from{opacity:0;transform:translateY(8px) scale(.98)}}}
`;

export function launch(mount: Mount, localCss = '') {
  const script = document.currentScript;
  if (!(script instanceof HTMLScriptElement) || window.top !== window) return;
  const key = Symbol.for('pwa.wlkr.si/launcher/v1');
  if (Reflect.has(window, key)) return;
  Reflect.set(window, key, true);
  const declared =
    appName(script.dataset.name) ||
    appName(
      document.querySelector<HTMLMetaElement>(
        'meta[name="application-name"],meta[name="apple-mobile-web-app-title"]',
      )?.content,
    );
  const privateMode = script.hasAttribute('data-private');
  const name = privateMode ? 'This app' : declared || location.hostname || 'This app';
  const native = installer();
  const init = () => {
    const element = document.createElement('pwa-guide-control');
    const root = element.attachShadow({ mode: 'open' });
    styles(root, css + localCss, script.nonce);
    const manual = script.hasAttribute('data-manual');
    const inline = document.body.contains(script);
    if (inline) script.after(element);
    else document.body.append(element);
    let button: HTMLButtonElement | undefined;
    let dismiss: (() => void) | undefined;
    let active = false;
    let lastFocus: HTMLElement | undefined;
    let restoreMarked: (() => void) | undefined;
    const update = () => {
      if (manual) {
        if (native.done()) {
          restoreMarked ??= styles(document, '[data-pwa-install]{display:none!important}', script.nonce);
        } else if (restoreMarked) {
          restoreMarked();
          restoreMarked = undefined;
        }
      }
      if (button) {
        button.hidden = native.done();
        button.disabled = native.pending();
      }
      if (native.done()) dismiss?.();
    };
    native.changes.addEventListener('change', update);
    function open() {
      const modal = document.createElement('dialog');
      modal.setAttribute('aria-label', `Install ${name}`);
      const slot = document.createElement('div');
      modal.append(slot);
      root.append(modal);
      const close = () => {
        if (typeof modal.close === 'function') modal.close();
        else cleanup();
      };
      dismiss = close;
      const view = mount(slot, name, close, native);
      const controller = new AbortController();
      if (!privateMode)
        void readApp(declared, controller.signal, (identity) => {
          modal.setAttribute('aria-label', `Install ${identity.name}`);
          view.identify(identity);
        });
      const cleanup = () => {
        controller.abort();
        view.destroy();
        modal.remove();
        dismiss = undefined;
        if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
      };
      modal.addEventListener('close', cleanup, { once: true });
      modal.addEventListener('click', (event) => {
        if (event.target !== modal) return;
        const r = modal.getBoundingClientRect();
        if (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        )
          close();
      });
      if (typeof modal.showModal === 'function') modal.showModal();
      else modal.setAttribute('open', '');
      slot.querySelector('h2')?.focus({ preventScroll: true });
    }
    async function run(from: HTMLElement) {
      if (dismiss || active || native.done()) return;
      lastFocus = from;
      active = true;
      try {
        if (!native.available() || (await native.request()) === 'manual') {
          if (!native.done()) open();
        }
      } finally {
        active = false;
      }
    }
    if (manual) {
      document.addEventListener('click', (event) => {
        const target =
          event.target instanceof Element && event.target.closest<HTMLElement>('[data-pwa-install]');
        if (!target || event.defaultPrevented || target.matches(':disabled,[aria-disabled="true"]')) return;
        event.preventDefault();
        void run(target);
      });
    } else {
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.textContent = script.dataset.label?.trim() || 'Install app';
      const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      for (const [k, v] of Object.entries({
        width: '19',
        height: '19',
        viewBox: '0 0 24 24',
        'aria-hidden': 'true',
      }))
        arrow.setAttribute(k, v);
      const stroke = document.createElementNS(arrow.namespaceURI, 'path');
      for (const [k, v] of Object.entries({
        d: 'M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }))
        stroke.setAttribute(k, v);
      arrow.append(stroke);
      trigger.prepend(arrow);
      if (!inline)
        styles(
          root,
          ':host{position:fixed;bottom:calc(16px + env(safe-area-inset-bottom));right:16px;z-index:1000}',
          script.nonce,
        );
      trigger.addEventListener('click', () => void run(trigger));
      button = trigger;
      root.append(trigger);
    }
    update();
  };
  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
}
