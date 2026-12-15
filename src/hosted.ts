import { launch } from './launcher';
import type { Identity } from './identity';

const origin = 'https://pwa.wlkr.si';

launch((slot, name, close, native) => {
  const fallback = document.createElement('div');
  fallback.className = 'fallback';
  const heading = document.createElement('strong');
  heading.textContent = `Install ${name}`;
  const text = document.createElement('p');
  text.textContent = 'Loading the guide…';
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.textContent = 'Close';
  dismiss.addEventListener('click', close);
  fallback.append(heading, text, dismiss);

  // Never rely on the frame's load event. A blocked frame also fires it.
  const retry = window.setTimeout(() => {
    const ios =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    text.textContent = ios
      ? 'In your browser, tap Share. Open View More if shown, then swipe up to Add to Home Screen. Leave Open as Web App on if shown and tap Add.'
      : 'Open the browser menu. Choose Install or Add to Home screen. On a Mac in Safari, choose File, then Add to Dock.';
  }, 3500);
  const frame = document.createElement('iframe');
  frame.title = `How to install ${name}`;
  frame.hidden = true;
  frame.height = '560';
  frame.referrerPolicy = 'no-referrer';
  frame.sandbox.add('allow-scripts', 'allow-same-origin');
  const late = document.createElement('button');
  late.type = 'button';
  late.className = 'late';
  late.textContent = 'Install app';
  const update = () => {
    late.hidden = !native.available();
    late.disabled = native.pending();
  };
  late.addEventListener('click', async () => {
    if ((await native.request()) === 'accepted') close();
  });
  update();
  native.changes.addEventListener('change', update);
  let identity: Identity = { name };
  const identify = (value: Identity) => {
    identity = value;
    frame.title = `How to install ${value.name}`;
    heading.textContent = `Install ${value.name}`;
    if (!frame.hidden) frame.contentWindow?.postMessage({ type: 'pwa-guide:app', ...value }, origin);
  };
  const receive = (event: MessageEvent) => {
    if (event.origin !== origin || event.source !== frame.contentWindow) return;
    if (event.data === 'pwa-guide:close') close();
    if (event.data === 'pwa-guide:ready') {
      clearTimeout(retry);
      fallback.hidden = true;
      frame.hidden = false;
      identify(identity);
      frame.focus({ preventScroll: true });
    }
    if (event.data?.type === 'pwa-guide:height' && Number.isFinite(event.data.height)) {
      frame.height = String(Math.max(230, Math.min(1400, Math.ceil(event.data.height))));
    }
  };
  window.addEventListener('message', receive);
  frame.src = `${origin}/embed#window`;
  slot.append(late, fallback, frame);
  return {
    identify,
    destroy: () => {
      clearTimeout(retry);
      window.removeEventListener('message', receive);
      native.changes.removeEventListener('change', update);
    },
  };
});
