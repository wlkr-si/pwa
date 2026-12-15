import { type Platform, type Toolbar, browsers } from './device';
import { type Icon, icon } from './icons';

// All strings in these drawings come from the guide. The host's name and
// hostname are added separately as text nodes when the picture is displayed.
export type Frame = { label: string; title: string; note: string; art: string };
export type Section = [Icon, string, string];
export type Guide = {
  title: string;
  glance: string;
  frames: Frame[];
  help: Section[];
  copy?: boolean;
};

export function underline(text: string) {
  return `<span class="pg-under">${text}<svg aria-hidden="true" viewBox="0 0 226 8" preserveAspectRatio="none"><path fill="currentColor" d="M1 5C52 0 174 -1 224 4C226 4 226 6 224 6C150 3 68 5 2 7Z"/></svg></span>`;
}

export const lead = (title: string, note: string) =>
  `<div class="pg-lead"><h2 tabindex="-1">${title}</h2><p>${note}</p></div>`;
export const connector = '<span aria-hidden="true" class="pg-connector"></span>';
export const pill = (text: string) => `<b class="pg-add">${text}</b>`;
export const finish = (label: string) => `<div class="pg-finish">${label}</div>`;
export const picture = (label: string, art: string) =>
  `<figure class="pg-picture"><figcaption>${label}</figcaption><div aria-hidden="true">${art}</div></figure>`;

const tick = '<span class="pg-switch" role="img" aria-label="on"></span>';
const address = '<span class="pg-domain" dir="auto"></span>';
export const ring = (symbol: Icon) => `<span class="pg-target pg-ring">${icon(symbol)}</span>`;
export function bar(start: string, end: string, middle = address, theme = '') {
  return `<div class="pg-bar pg-card ${theme}">${start}<span>${middle}</span>${end}</div>`;
}
export function row(symbol: Icon, label: string, selected = false) {
  return `<span class="pg-row${selected ? ' pg-target' : ''}">${icon(symbol)}<span>${label}</span></span>`;
}
export const list = (rows: string, theme = '') => `<div class="pg-list pg-card ${theme}">${rows}</div>`;
export const idBlock = `<div class="pg-id"><span class="pg-app-icon">${icon('globe')}</span><div><b data-app dir="auto"></b>${address}</div></div>`;

function cell(symbol: Icon, label: string, active = false) {
  return `<span class="pg-cell${active ? ' pg-target' : ''}"><span>${icon(symbol)}</span>${label}</span>`;
}
function actions(safari: boolean) {
  return `<div class="pg-strip pg-card${safari ? '' : ' pg-dark'}">
    ${cell('papers', 'Copy')}
    ${safari ? cell('flag', 'Add to<br>Bookmarks') : cell('devices', 'Send to<br>your device')}
    ${cell(safari ? 'glasses' : 'read', 'Add to<br>Reading List')}
    ${cell('down', 'View More', true)}
  </div>`;
}
function swipe() {
  return list(
    row('papers', 'Copy') +
      row('glasses', 'Add to Reading List') +
      row('book', 'Add Bookmark') +
      `<span class="pg-swipe">${icon('up')}</span>`,
    'pg-classic',
  );
}
function confirm(older: boolean) {
  return `<div class="pg-confirm pg-card${older ? ' pg-old' : ''}">
    <div>${older ? 'Cancel' : icon('close')}<b>Add to Home Screen</b><span class="pg-target">${pill('Add')}</span></div>
    ${idBlock}
    ${older ? '' : `<div>Open as Web App ${tick}</div>`}
  </div>`;
}

export type AppleLayout = { toolbar: Toolbar; sheet: 'automatic' | 'list' | 'compact'; classic: boolean };

export function appleGuide({ device, browser }: Platform, layout: AppleLayout): Guide {
  const safari = browser === 'safari';
  const chrome = browser === 'chrome';
  const { toolbar, sheet, classic } = layout;
  const menu = safari && device === 'iphone' && toolbar !== 'share' ? toolbar : undefined;
  const menuLabel = menu === 'pageMenu' ? 'Page Menu' : 'More';
  const first = menu
    ? `Can’t see it? Open ${icon(menu)} <b>${menuLabel}</b>.`
    : safari || chrome
      ? `In ${browsers[browser]}’s toolbar`
      : `In ${browsers[browser]}’s toolbar or menu`;
  const showList = sheet === 'list' || (classic && sheet === 'automatic');
  const art = showList ? swipe() : actions(safari);
  const ending = `${icon('add')} <b>Add to Home Screen</b> ${icon('arrow')} ${pill('Add')}`;
  const glance =
    lead(`Tap ${icon('share')} ${underline('Share')}`, first) +
    connector +
    picture(showList ? '<b>Swipe up</b> on the list' : 'Tap <b>View More</b> if shown', art) +
    (showList ? '' : '<p class="pg-note">Already see the list? Swipe up.</p>') +
    connector +
    finish(ending) +
    (classic ? '' : `<p class="pg-note pg-toggle">Open as Web App ${tick} if shown</p>`);

  const frames: Frame[] = [];
  if (menu) {
    frames.push({
      label: menuLabel,
      title: `Open ${menuLabel}`,
      note: 'Skip this if you see Share.',
      art:
        menu === 'pageMenu'
          ? bar(icon('left'), icon('tabs'), ring('pageMenu') + address + icon('refresh'))
          : bar(icon('left'), ring('more'), icon('page') + address + icon('refresh')),
    });
  }
  const share = menu
    ? list(row('share', 'Share', true) + row('flag', 'Add to Bookmarks') + row('book', 'Add Bookmark to…'))
    : chrome
      ? bar(ring('share'), icon('more'), address, 'pg-dark')
      : safari && device === 'iphone'
        ? `<div class="pg-safari pg-card">${icon('left')}${icon('right')}${ring('share')}${icon('book')}${icon('tabs')}</div>`
        : bar(icon('left'), ring('share'));
  frames.push(
    {
      label: 'Share',
      title: 'Tap Share',
      note: `Look for the square with the up arrow.`,
      art: share,
    },
    {
      label: showList ? 'Swipe up' : 'View More',
      title: showList ? 'Swipe up' : 'Tap View More',
      note: showList ? 'Slide the list up to see more actions.' : 'Skip this if the list is open.',
      art,
    },
    {
      label: 'Home Screen',
      title: 'Add to Home Screen',
      note: 'Swipe up to find the plus in a square.',
      art: list(
        row('star', 'Add to Favorites') +
          row('page', 'Find on Page') +
          row('add', 'Add to Home Screen', true),
        classic ? 'pg-classic' : chrome ? 'pg-dark' : '',
      ),
    },
    {
      label: 'Add',
      title: 'Tap Add',
      note: classic ? 'Check the app name first.' : 'Leave Open as Web App on if shown.',
      art: confirm(classic),
    },
    {
      label: 'Open',
      title: 'Open the app',
      note: 'Find its icon on your Home Screen.',
      art: '<div class="pg-launch"><span class="pg-app-icon pg-target"></span><b data-app dir="auto"></b></div>',
    },
  );
  return {
    title: 'Add to Home Screen',
    glance,
    frames,
    help: [
      [
        'share',
        'I can’t find Share',
        `Look for ${icon('share')} in the browser toolbar. In Safari it may be inside ${icon('pageMenu')} Page Menu or ${icon('more')} More. Inside another app? Open this page in Safari first.`,
      ],
      [
        'down',
        'I don’t see View More',
        `Look for ${icon('down')} near Copy. The ${icon('more')} More button shows sharing apps. If you already see a list, swipe up on it.`,
      ],
      [
        'add',
        'Add to Home Screen is missing',
        'Use the browser’s Share button and swipe up on the list. If you see Edit Actions, open it and add the missing action. In another browser, try this page in Safari.',
      ],
      [
        'check',
        'I don’t see the switch',
        'If there’s no Open as Web App switch, tap Add. Look for the new icon on your Home Screen.',
      ],
      [
        'home',
        'I already tapped Add',
        'Go to your Home Screen and look for the app’s icon. A browser tab can still show Install. Adding it again can create a second icon.',
      ],
    ],
  };
}
