import { type Platform, isAppleMobile, isMobile } from './device';
import type { Guide } from './guide';
import { type Icon, icon } from './icons';

const statusBar = `<span class="statusbar"><span>9:41</span><svg width="66" height="14" viewBox="0 0 66 14" fill="currentColor">
<rect x="0" y="8" width="3" height="4" rx=".7"/><rect x="4.3" y="6" width="3" height="6" rx=".7"/><rect x="8.6" y="3.6" width="3" height="8.4" rx=".7"/><rect x="12.9" y="1.2" width="3" height="10.8" rx=".7"/>
<path d="M21 4Q29-3 37 4L35.3 5.9Q29-.1 22.7 5.9ZM24 7.4Q29 2.6 34 7.4l-1.7 1.8Q29 6.3 25.7 9.2ZM27 10.5Q29 8.3 31 10.5L29 13Z"/>
<rect x="42.5" y="1.5" width="20" height="11" rx="3" fill="none" stroke="currentColor" opacity=".75"/><rect x="44" y="3" width="17" height="8" rx="1.7"/><rect x="64" y="5" width="1.5" height="4" rx=".7"/></svg></span>`;

const pointer = `<svg class="pointer" viewBox="0 0 144 88" fill="none">
<path d="M139 4C133 47 94 76 57 66C41 61 42 44 56 44C83 44 63 83 7 76M22 61Q14 71 5 76Q14 82 26 84" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const ring = (name: Icon) => `<span class="ring">${icon(name)}</span>`;
const previewHost = () => (document.body.classList.contains('embed') ? 'website' : 'pwa.wlkr.si');
const previewName = () => (document.body.classList.contains('embed') ? 'Web app' : 'PWA Guide');
const identity = () =>
  document.body.classList.contains('embed') ? icon('globe') : '<img src="/icon.svg" alt="">';

function pageRow(label: string, glyph: Icon, selected = false) {
  return `<span class="mock-row${selected ? ' selected' : ''}">${label}${icon(glyph)}</span>`;
}

function apple(platform: Platform, index: number, menu?: 'pageMenu' | 'more' | 'share') {
  const ipad = platform.device === 'ipad';
  const chrome = platform.browser === 'chrome';
  if (index === 0) {
    if (menu) {
      return `<span class="compact-tools"><span class="round-tool">${icon('left')}</span><span class="location">${menu === 'pageMenu' ? ring('pageMenu') : icon('page')}<span>${previewHost()}</span>${icon('refresh')}</span><span class="round-tool">${menu === 'more' ? ring('more') : icon('tabs')}</span></span>`;
    }
    if (ipad || chrome)
      return `<span class="toolbar top-tools">${icon('left')}${icon('right')}<span class="location"><span>${previewHost()}</span>${ring('share')}</span>${icon(chrome ? 'more' : 'tabs')}</span>`;
    return `<span class="toolbar safari-tools">
      <span class="location">${icon('page')}<span>${previewHost()}</span>${icon('refresh')}</span>
      <span class="tool-icons">${icon('left')}${icon('right')}${ring('share')}${icon('book')}${icon('tabs')}</span>
    </span>`;
  }
  if (index === 1)
    return `<span class="shade"></span><span class="mock-sheet">
    <span class="handle"></span>
    <span class="identity">${identity()}<span>${previewName()}<small>${previewHost()}</small></span>${icon('close')}</span>
    <span class="mock-share-apps">${icon('message')}${icon('share')}${icon('book')}${icon('more')}</span>
    ${pageRow('Add Bookmark to…', 'book')}${pageRow('Add to Favorites', 'star')}${pageRow('Find on Page', 'page')}${pageRow('Add to Home Screen', 'add', true)}
  </span>`;
  return `<span class="shade"></span><span class="mock-sheet confirm">
    <span class="handle"></span><span class="confirm-title">${icon('close')}<b>Add to Home Screen</b><span class="add-now">Add</span></span>
    <span class="identity">${identity()}<span>${previewName()}<small>https://${previewHost()}</small></span></span>
    <span class="mock-row">Open as Web App<span class="switch"></span></span>
  </span>`;
}

function droid({ browser }: Platform, index: number, chromeAction?: string) {
  const samsung = browser === 'samsung';
  const firefox = browser === 'firefox';
  if (index === 0)
    return `<span class="toolbar top-tools android-tools">${icon('home')}<span class="location">${icon('tune')}<span>${previewHost()}</span></span>${icon('tabs')}${ring(samsung ? 'download' : browser === 'edge' ? 'menu' : 'dots')}</span>`;
  if (samsung && index === 2) return `<span class="homescreen-app">${identity()}${previewName()}</span>`;
  if (index === 1 && !samsung) {
    const action = firefox
      ? 'Install'
      : browser === 'chrome'
        ? (chromeAction ?? 'Install and create shortcut')
        : browser === 'edge'
          ? 'Add to phone'
          : 'Install app';
    return `<span class="shade"></span><span class="android-menu">
      ${pageRow('New tab', 'add')}${pageRow('Bookmarks', 'star')}${pageRow('Downloads', 'download')}${pageRow('Share', 'shareAndroid')}${pageRow(action, browser === 'chrome' ? 'phoneInstall' : 'install', true)}${pageRow('Settings', 'tune')}
    </span>`;
  }
  return `<span class="shade"></span><span class="android-confirm"><b>${firefox ? 'Add to Home screen' : 'Install app'}</b><span class="identity">${identity()}<span>${previewName()}<small>${previewHost()}</small></span></span><span class="buttons">Cancel <span class="add-now">${firefox ? 'Add automatically' : 'Install'}</span></span></span>`;
}

function computer({ browser }: Platform, index: number) {
  const safari = browser === 'safari';
  const firefox = browser === 'firefox';
  const menu = safari
    ? `<span class="mac-menu">Safari <span class="${index === 0 ? 'selected' : ''}">File</span> Edit View History</span>`
    : '';
  const address = `<span class="toolbar computer-tools"><span class="traffic"></span>${icon('left')}${icon('right')}<span class="location"><span>${previewHost()}</span>${!safari && index !== 2 ? ring('install') : icon('refresh')}</span>${icon(safari ? 'share' : 'dots')}</span>`;
  if (safari && index === 1)
    return `${menu + address}<span class="android-menu file-menu">${pageRow('New Window', 'tabs')}${pageRow('Save As…', 'download')}${pageRow('Add to Dock…', 'add', true)}</span>`;
  if (index !== 2) return menu + address;
  if (firefox)
    return `${address}<span class="android-confirm">Pin to taskbar?<span class="buttons"><span class="add-now">Yes</span></span></span>`;
  return `${menu + address}<span class="shade"></span><span class="android-confirm"><b>${safari ? 'Add to Dock' : 'Install app'}</b><span class="identity">${identity()}<span>${previewName()}<small>${previewHost()}</small></span></span><span class="buttons">Cancel <span class="add-now">${safari ? 'Add' : 'Install'}</span></span></span>`;
}

function outside(platform: Platform, index: number) {
  const inside = platform.browser === 'inapp';
  if (index === 0 && inside)
    return `<span class="toolbar top-tools">${icon('close')}<span class="location"><span>${previewHost()}</span></span>${ring('more')}</span>`;
  if (index === 0 || (inside && index === 1))
    return `<span class="shade"></span><span class="android-menu">
    ${pageRow('Copy link', 'copy', index === 0)}${pageRow('Open in browser', 'external', index === 1)}
  </span>`;
  if (index === 1)
    return `<span class="toolbar top-tools"><span class="location selected">${icon('lock')}<span>${previewHost()}</span></span></span>`;
  if (isAppleMobile(platform.device)) return apple({ ...platform, browser: 'safari' }, 0);
  return isMobile(platform.device)
    ? droid({ ...platform, browser: 'chrome' }, 0)
    : computer({ ...platform, browser: 'chrome' }, 0);
}

export function renderScene(button: HTMLButtonElement, platform: Platform, guide: Guide, index: number) {
  const { device, browser } = platform;
  const mobile = isMobile(device);
  const kind =
    device === 'ipad'
      ? 'tablet'
      : device === 'iphone'
        ? 'iphone'
        : device === 'android'
          ? 'android'
          : 'computer';
  const atTop = device !== 'iphone' || browser === 'chrome' || guide.recovery;
  const content = guide.recovery
    ? outside(platform, index)
    : !mobile
      ? computer(platform, index)
      : isAppleMobile(device)
        ? apple(platform, index, guide.steps[0].menu)
        : droid(platform, index, guide.steps[1].title);
  button.className = `scene ${kind} step-${index + 1}${atTop ? ' top-focus' : ' bottom-focus'}${guide.recovery ? ' recovery' : ''}`;
  if (guide.steps[0].menu) button.classList.add(guide.steps[0].menu);
  button.setAttribute(
    'aria-label',
    index === 2 ? 'Replay the illustrated steps' : `Show picture for step ${index + 2}`,
  );
  button.innerHTML = `<span aria-hidden="true" class="case">
    <span class="screen">
      <span class="wallpaper"></span>
      ${mobile ? statusBar : ''}
      ${kind === 'iphone' || kind === 'android' ? '<span class="camera"></span><span class="indicator"></span>' : ''}
      ${content}
    </span>
    ${index === 0 && !guide.recovery ? pointer : ''}
    </span>`;
}
