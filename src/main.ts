import { type Platform, browsers, devices, client, detect, isApp, isMobile } from './device';
import { type Icon, icon } from './icons';
import { installer } from './install';
import { panel } from './panel';

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const button = (id: string) => get<HTMLButtonElement>(id);
const url = 'https://pwa.wlkr.si/';
const native = installer();
const device = detect(client).device;
const mobile = isMobile(device);
const guide = panel(get('guide'), {
  surface: 'site',
  name: 'PWA Guide',
  domain: 'pwa.wlkr.si',
  native,
  report: (platform) => openDialog('contribute', platform),
});
document.body.classList.toggle('mobile', mobile);
get('basic').hidden = true;

function show(manual = false) {
  const welcome = !manual && native.done();
  get('experience').hidden = welcome;
  get('welcome').hidden = !welcome;
  button('install-here').hidden = native.done();
  button('install-here').disabled = native.pending();
  get('install-label').textContent = device === 'mac' ? 'Install on this Mac' : 'Install on this computer';
  if (!welcome) return;
  get('welcome-title').textContent = isApp() ? 'You’re in the app!' : 'Open PWA Guide';
  get('welcome-copy').textContent = isApp()
    ? 'You opened a website just like an app.'
    : mobile
      ? 'Tap Add to home screen if asked, then open the orange parachute icon.'
      : 'Look for the orange parachute in your apps.';
  guide.reset();
}

native.changes.addEventListener('change', () => show());
button('install-here').addEventListener('click', async () => {
  if (native.available() && (await native.request()) !== 'manual') return;
  guide.useDetectedDevice();
  get('guide').scrollIntoView({ block: 'nearest' });
});
button('again').addEventListener('click', () => {
  show(true);
  get('guide').querySelector('button')?.focus();
});
show();

for (const target of document.querySelectorAll<HTMLElement>('[data-icon]')) {
  target.innerHTML = icon(target.dataset.icon as Icon);
}
const reportDevice = get<HTMLInputElement>('report-device');
const reportBrowser = get<HTMLInputElement>('report-browser');
function updateReportLink() {
  const target = new URL('https://github.com/wlkr-si/pwa/issues/new');
  target.searchParams.set('template', 'screen.yml');
  target.searchParams.set('device', reportDevice.value.trim());
  target.searchParams.set('browser', reportBrowser.value.trim());
  get<HTMLAnchorElement>('review-report').href = target.href;
}
reportDevice.addEventListener('input', updateReportLink);
reportBrowser.addEventListener('input', updateReportLink);
function openDialog(id: string, context: Platform = detect(client)) {
  if (id === 'contribute') {
    reportDevice.value = devices[context.device];
    reportBrowser.value = browsers[context.browser];
    get('report-text').hidden = true;
    updateReportLink();
  }
  const dialog = get<HTMLDialogElement>(id);
  if (dialog.open) return;
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  if (id === 'embed') updateSnippet();
  dialog.scrollTop = 0;
}
for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-open]')) {
  trigger.addEventListener('click', () => openDialog(trigger.dataset.open || 'about'));
}
for (const dialog of document.querySelectorAll('dialog')) {
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'x';
  close.setAttribute('aria-label', 'Close');
  close.innerHTML = icon('close');
  if (dialog.id !== 'example') dialog.prepend(close);
  const dismiss = () => {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  };
  close.addEventListener('click', dismiss);
  dialog.querySelector('[data-close]')?.addEventListener('click', dismiss);
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      dismiss();
  });
  dialog.addEventListener('close', () => {
    if (
      (dialog.id === 'embed' && (location.hash === '#embed' || location.pathname === '/button')) ||
      (dialog.id === 'contribute' && (location.hash === '#contribute' || location.pathname === '/contribute'))
    )
      history.replaceState(null, '', '/');
  });
}

const example = get<HTMLDialogElement>('example');
button('try-button').addEventListener('click', () => {
  const demo = panel(get('try-panel'), {
    surface: 'modal',
    name: 'PWA Guide',
    domain: 'pwa.wlkr.si',
    initial: guide.current(),
    preview: true,
    close: () => example.close(),
  });
  example.addEventListener('close', demo.destroy, { once: true });
  openDialog('example');
});
const mode = get<HTMLSelectElement>('mode');
const snippet = get<HTMLTextAreaElement>('snippet');
const result = get('embed').querySelector('.result') as HTMLElement;
const pinned = get('pinned').dataset;
function code(pin = false) {
  const manual = mode.value === 'custom';
  const path = pin ? url + pinned.path : mode.value === 'file' ? '/install.js' : `${url}v1/install.js`;
  const integrity = pin ? ` integrity="${pinned.integrity}" crossorigin="anonymous"` : '';
  if (mode.value === 'frame')
    return `<iframe title="How to install this app" src="${url}embed" width="100%" height="600" loading="lazy" style="border:0" referrerpolicy="no-referrer"></iframe>`;
  const trigger = manual ? '<button type="button" data-pwa-install>Install app</button>\n' : '';
  return `${trigger}<script defer${manual ? ' data-manual' : ''} src="${path}"${integrity}${mode.value === 'file' ? '' : ' referrerpolicy="no-referrer"'}></script>`;
}
function updateSnippet() {
  const how: Record<string, string> = {
    button: 'Paste this where you want the button.',
    custom: 'Add data-pwa-install to your button and load the script once.',
    file: 'Save install.js in your site’s public folder, then paste this where you want the button.',
    frame: 'Paste this where you want instructions. The browser menu handles installation.',
  };
  get('how').textContent = how[mode.value] ?? '';
  snippet.value = code();
  get('try-button').parentElement?.toggleAttribute('hidden', mode.value === 'frame');
  fitSnippet();
  button('copy-pin').hidden = mode.value === 'frame' || mode.value === 'file';
  result.textContent = '';
}
function fitSnippet() {
  if (!snippet.clientWidth) return;
  snippet.rows = 2;
  if (snippet.scrollHeight > snippet.clientHeight) {
    const style = getComputedStyle(snippet);
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    snippet.rows = Math.min(10, Math.ceil((snippet.scrollHeight - padding) / parseFloat(style.lineHeight)));
  }
  snippet.scrollTop = 0;
}
mode.addEventListener('change', updateSnippet);
window.addEventListener('resize', fitSnippet);

const feedback = new WeakMap<HTMLElement, number>();
async function copy(text: string, trigger: HTMLElement, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    clearTimeout(feedback.get(trigger));
    const original = trigger.dataset.original || trigger.innerHTML;
    trigger.dataset.original = original;
    trigger.innerHTML = `${icon('check')}Copied`;
    if (trigger.closest('#embed')) result.textContent = message;
    feedback.set(
      trigger,
      window.setTimeout(() => {
        trigger.innerHTML = original;
        if (result.textContent === message) result.textContent = '';
      }, 2200),
    );
  } catch {
    if (trigger.closest('#embed')) {
      snippet.value = text;
      fitSnippet();
      snippet.focus();
      snippet.select();
      result.textContent = 'Choose Copy for the selected text.';
    } else if (trigger.id === 'copy-report') {
      const field = get<HTMLTextAreaElement>('report-text');
      field.hidden = false;
      field.value = text;
      field.focus();
      field.select();
    } else {
      openDialog('phone');
      button('copy-address').textContent = 'pwa.wlkr.si';
    }
  }
}
button('copy-code').addEventListener('click', () => {
  snippet.value = code();
  fitSnippet();
  void copy(snippet.value, button('copy-code'), 'Embed code copied.');
});
button('copy-pin').addEventListener(
  'click',
  () => void copy(code(true), button('copy-pin'), 'Pinned script copied.'),
);
button('copy-ai').addEventListener('click', () => {
  const task =
    mode.value === 'frame'
      ? 'Embed this responsive installation guide inside the app’s install help. Keep the app itself as the install target.'
      : 'Add this PWA installation button to the app using the existing design. Load the classic script once in the document, outside any client-side rerender. Keep the host page as the app being installed. For an existing button use data-pwa-install on the button and data-manual on the script.';
  const file = mode.value === 'file' ? ` Download ${url}install.js and serve it locally at /install.js.` : '';
  const prompt = `${task}${file} Check HTTPS, the app’s web manifest, name, icons, start URL and standalone launch. Preserve existing setup. Show the prompt only after a tap. Verify on iPhone and Android, and tell me what you could not test.\n\n${code()}`;
  void copy(prompt, button('copy-ai'), 'Prompt and code copied.');
});
for (const id of ['copy-address', 'copy-link'])
  button(id).addEventListener('click', () => void copy(url, button(id), 'Link copied.'));
button('copy-report').addEventListener('click', () => {
  const template = [
    'PWA Guide screen report',
    `Device and OS — ${reportDevice.value.trim()}`,
    `Browser and version — ${reportBrowser.value.trim()}`,
    'Starting screen or toolbar — ',
    'What I tapped, in order — ',
    'What appeared next — ',
    'What happened when I opened the icon — ',
    'Optional screenshot — crop out all personal details first.',
    'https://github.com/wlkr-si/pwa/issues/new?template=screen.yml',
  ].join('\n');
  void copy(template, button('copy-report'), 'Report template copied.');
});
function route() {
  if (location.hash === '#embed' || location.pathname === '/button') openDialog('embed');
  else if (location.hash === '#contribute' || location.pathname === '/contribute') openDialog('contribute');
}
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) {
  const offline = async () => {
    try {
      await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      if ('caches' in window && (await caches.match('/')))
        get('offline').textContent = 'This guide is saved for offline use.';
    } catch {
      /* Private browsers may disallow storage. */
    }
  };
  void offline();
}
