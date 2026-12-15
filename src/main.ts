import {
  type Device,
  type Toolbar,
  safariToolbar,
  type Browser,
  type Platform,
  browsers,
  choices,
  client,
  detect,
  devices,
  displayMode,
  hasLegacyChromeMenu,
  isApp,
  isMobile,
} from './device';
import { type Guide, instructions } from './guide';
import { type Icon, icon, mark } from './icons';
import { renderScene } from './scene';

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const button = (id: string) => get<HTMLButtonElement>(id);
const detectClient = detect(client);
const embed = document.body.classList.contains('embed');
const actualMobile = isMobile(detectClient.device);
const legacyChrome =
  detectClient.device === 'android' && detectClient.browser === 'chrome' && hasLegacyChromeMenu(client);
const example: Platform = { device: 'iphone', browser: 'safari' };
const url = 'https://pwa.wlkr.si/';
const device = get<HTMLSelectElement>('device');
const browser = get<HTMLSelectElement>('browser');
const scene = button('scene');
let platform = actualMobile || embed ? detectClient : example;
let toolbar: Toolbar =
  detectClient.device === 'iphone' && detectClient.browser === 'safari' ? safariToolbar(client) : 'pageMenu';
let guide: Guide;
let current = 0;
let completed = false;
let pending = false;
let manual = false;
let latestPrompt: InstallEvent | undefined;
let canUseInstall = !embed && window.top === window && typeof client.install === 'function';
const deviceIcon = {
  iphone: 'apple',
  ipad: 'tablet',
  android: 'android',
  mac: 'apple',
  windows: 'computer',
  linux: 'computer',
} as const;

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

if (!embed && window.top === window) {
  window.addEventListener('beforeinstallprompt', (event) => {
    if (isApp() || completed) return;
    event.preventDefault();
    latestPrompt = event as InstallEvent;
    updateActions();
  });
  window.addEventListener('appinstalled', () => {
    completed = true;
    latestPrompt = undefined;
    manual = false;
    showPage(true);
  });
  displayMode.addEventListener?.('change', () => {
    manual = false;
    showPage(false);
  });
}

for (const placeholder of document.querySelectorAll<HTMLElement>('[data-icon]')) {
  placeholder.innerHTML = icon(placeholder.dataset.icon as Icon);
  placeholder.setAttribute('aria-hidden', 'true');
}

function openDialog(id: string) {
  const dialog = get<HTMLDialogElement>(id);
  const result = dialog.querySelector('.result');
  if (result) result.textContent = '';
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else {
    dialog.setAttribute('open', '');
    dialog.querySelector('button')?.focus();
  }
}

function dismissDialog(dialog: HTMLDialogElement) {
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
}

for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-open]')) {
  trigger.addEventListener('click', () => openDialog(trigger.dataset.open || 'help'));
}
for (const dialog of document.querySelectorAll('dialog')) {
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close x';
  close.setAttribute('aria-label', 'Close');
  close.innerHTML = icon('close');
  dialog.prepend(close);
  const dismiss = () => dismissDialog(dialog);
  for (const control of dialog.querySelectorAll('.close')) control.addEventListener('click', dismiss);
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dismiss();
  });
}

async function copy(text: string, output: HTMLElement, field?: HTMLTextAreaElement) {
  try {
    await navigator.clipboard.writeText(text);
    output.textContent = field ? 'Code copied.' : 'Link copied.';
  } catch {
    if (field) {
      field.focus();
      field.select();
      output.textContent = 'Select Copy to copy the highlighted code.';
    } else {
      output.textContent = `Copy this link manually — ${text}`;
    }
  }
}
for (const trigger of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  trigger.addEventListener('click', () => {
    const field = trigger.dataset.copy === 'snippet' ? get<HTMLTextAreaElement>('snippet') : undefined;
    const result = trigger.closest('dialog')?.querySelector<HTMLElement>('.result');
    if (result) void copy(field?.value ?? url, result, field);
  });
}
button('copy-address').addEventListener('click', () => {
  void copy(url, get('notice'));
});

function setOptions<T extends string>(
  select: HTMLSelectElement,
  labels: Record<T, string>,
  keys: readonly T[],
  selected: T,
) {
  select.replaceChildren(...keys.map((key) => new Option(labels[key], key, false, key === selected)));
}
function setPlatform(next: Platform) {
  platform = next;
  const { device: d, browser: b } = platform;
  guide = instructions(platform, embed, toolbar, legacyChrome);
  get('layouts').hidden = d !== 'iphone' || b !== 'safari';
  get('progress').textContent = '';
  device.value = d;
  setOptions(browser, browsers, choices[d], b);
  get('device-icon').innerHTML = mark(deviceIcon[d]);
  get('browser-icon').innerHTML = mark(b === 'other' ? 'globe' : b === 'inapp' ? 'message' : b);
  get('device-name').textContent = devices[d];
  get('browser-name').textContent = browsers[b];
  const [topLine, underlined] = guide.title;
  get('heading').innerHTML =
    `${topLine} <span>${underlined}<svg aria-hidden="true" viewBox="0 0 348 16" preserveAspectRatio="none"><path d="M2 11Q147-5 329 5Q355 7 344 9C305 8 213 7 154 9C105 10 49 13 8 15Q-1 15 2 11" fill="currentColor"/></svg></span>`;
  get('notice').textContent = '';
  get('steps').replaceChildren(
    ...guide.steps.map((step, i) => {
      const li = document.createElement('li');
      const choice = document.createElement(embed ? 'div' : 'button');
      choice.className = 'step';
      if (choice instanceof HTMLButtonElement) {
        choice.type = 'button';
        choice.setAttribute('aria-controls', 'scene');
        choice.addEventListener('click', () => showStep(i, true));
      }
      const label = step.menu
        ? step.title.replace('menu', `menu<span class="inline-icon">${icon(step.menu)}</span>`)
        : step.title;
      choice.innerHTML = `<span class="number" aria-hidden="true">${i + 1}</span><span class="instruction"><strong>${label}${step.icon ? `<span class="inline-icon">${icon(step.icon)}</span>` : ''}</strong><span class="hint">${step.hint}</span></span>`;
      li.append(choice);
      return li;
    }),
  );
  get('help-copy').replaceChildren(
    ...guide.help.map((line) => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }),
  );
  button('reset').textContent =
    d === detectClient.device && b === detectClient.browser
      ? 'Got it'
      : `Use ${browsers[detectClient.browser]} on ${devices[detectClient.device]}`;
  updateActions();
  if (!embed) showStep(0, false);
}

function showStep(i: number, announce: boolean) {
  current = (i + guide.steps.length) % guide.steps.length;
  const items = get('steps').querySelectorAll('button');
  items.forEach((item, index) => {
    if (index === current) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  const step = guide.steps[current];
  if (announce && step)
    get('progress').textContent = `Picture ${current + 1} of 3. ${step.title}. ${step.hint}`;
  const dots = get('controls').querySelector('.dots');
  if (dots)
    dots.innerHTML = guide.steps
      .map((_, index) => (index === current ? '<i class="active"></i>' : '<i></i>'))
      .join('');
  renderScene(scene, platform, guide, current);
}

function updateActions() {
  if (!guide) return;
  const matches = platform.device === detectClient.device && platform.browser === detectClient.browser;
  const offered =
    !embed &&
    !completed &&
    !isApp() &&
    !guide.recovery &&
    matches &&
    (pending || !!latestPrompt || canUseInstall);
  get('intro-copy').textContent =
    guide.intro ||
    (embed
      ? ''
      : offered
        ? 'Use the button or follow the steps below.'
        : 'Try it with this guide. No app store needed.');
  button('install').hidden = !offered;
  button('install').disabled = pending;
  button('copy-address').hidden = embed || !guide.recovery;
  get('quick').hidden = button('install').hidden && button('copy-address').hidden;
  if (embed) return;
  button('phone-link').hidden = actualMobile;
  button('share').hidden = !actualMobile && !isApp() && !completed;
  button('desktop-install').hidden =
    actualMobile || completed || isApp() || (!isMobile(platform.device) && matches);
  get('desktop-label').textContent =
    detectClient.device === 'mac' ? 'Install on this Mac' : 'Install on this computer';
}

function showPage(announce: boolean) {
  const welcome = !embed && !manual && (isApp() || completed);
  get('guide').hidden = welcome;
  get('welcome').hidden = !welcome;
  if (welcome) {
    get('welcome-title').textContent = isApp() ? 'You’re in the app!' : 'PWA Guide is installed!';
    get('welcome-copy').textContent = isApp()
      ? 'You opened a website just like an app.'
      : actualMobile
        ? 'Look for the orange parachute on your Home Screen.'
        : 'Look for the orange parachute in your apps.';
    if (announce) get('welcome-title').focus();
  }
  updateActions();
}

async function install() {
  if (pending || completed || isApp()) return;
  const prompt = latestPrompt;
  const notice = get('notice');
  pending = true;
  updateActions();
  notice.textContent = 'Confirm in your browser to finish.';
  try {
    if (prompt) {
      latestPrompt = undefined;
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (!completed)
        notice.textContent = choice.outcome === 'accepted' ? 'Finishing setup…' : 'Installation canceled.';
    } else if (canUseInstall && client.install) {
      await client.install();
      completed = true;
      showPage(true);
    }
  } catch {
    if (!prompt) canUseInstall = false;
    if (!completed) notice.textContent = 'You can still use the steps below.';
  } finally {
    pending = false;
    if (notice.textContent && !completed) notice.focus();
    updateActions();
  }
}

setOptions(device, devices, Object.keys(devices) as Device[], platform.device);
device.addEventListener('change', () => {
  const d = device.value as Device;
  setPlatform({
    device: d,
    browser: d === detectClient.device ? detectClient.browser : (choices[d][0] ?? 'other'),
  });
});
browser.addEventListener('change', () =>
  setPlatform({ device: platform.device, browser: browser.value as Browser }),
);
for (const option of document.querySelectorAll<HTMLButtonElement>('[data-layout]')) {
  option.addEventListener('click', () => {
    toolbar = option.dataset.layout as Toolbar;
    dismissDialog(get<HTMLDialogElement>('help'));
    setPlatform(platform);
    const first = get('steps').querySelector<HTMLButtonElement>('button');
    (first ?? device).focus();
  });
}
button('reset').addEventListener('click', () => {
  if (platform.device === detectClient.device && platform.browser === detectClient.browser) return;
  setPlatform(detectClient);
  device.focus();
});
scene.addEventListener('click', () => showStep(current + 1, true));
button('next').addEventListener('click', () => showStep(current + 1, true));
button('prev').addEventListener('click', () => showStep(current - 1, true));
button('install').addEventListener('click', () => void install());
button('again').addEventListener('click', () => {
  manual = true;
  showPage(false);
  device.focus();
});
setPlatform(platform);
showPage(false);
get('basic').hidden = true;

if (!embed) {
  button('desktop-install').addEventListener('click', () => {
    setPlatform(detectClient);
    if (!button('install').hidden) void install();
    else device.focus();
  });
  button('phone-link').addEventListener('click', () => {
    get('phone-title').textContent = 'Open on your phone';
    get('phone-copy').textContent =
      'Point your phone’s camera at the code. Tap the link to see the steps for your browser.';
  });
  button('share').addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'PWA Guide', url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    get('phone-title').textContent = 'Share this guide';
    get('phone-copy').textContent = 'Copy the link or let someone scan the code with their phone.';
    openDialog('phone');
  });
  if ('serviceWorker' in navigator) {
    const offline = async () => {
      try {
        await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;
        if ('caches' in window && (await caches.match('/')))
          get('offline').textContent = 'This guide is saved for offline use.';
      } catch {
        /* A private browser may disallow storage. Instructions still work. */
      }
    };
    void offline();
  }
}
