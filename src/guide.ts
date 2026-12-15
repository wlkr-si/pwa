import { type Platform, browsers, isAppleMobile, isMobile } from './device';
import { type Icon, icon } from './icons';
import {
  type AppleLayout,
  type Guide,
  appleGuide,
  bar,
  connector,
  finish,
  idBlock,
  lead,
  list,
  picture,
  pill,
  ring,
  row,
  underline,
} from './scene';

function openElsewhere({ device, browser }: Platform): Guide {
  const safari = isAppleMobile(device);
  const app = safari ? 'Safari' : 'Chrome';
  const inside = browser === 'inapp';
  const title = `Open in ${app}`;
  const copy = inside ? 'Open the app’s menu' : 'Copy this page’s link';
  const first = inside ? 'Look for three dots or Share.' : `Paste the link in ${app}’s address bar.`;
  return {
    title,
    copy: true,
    glance:
      lead(
        `Open in ${underline(app)}`,
        inside ? 'This app may hide install options.' : 'This browser may hide install options.',
      ) +
      connector +
      picture(
        `<b>${copy}</b>`,
        inside
          ? list(row('copy', 'Copy link') + row('external', 'Open in browser', true))
          : bar(icon('lock'), icon('refresh')),
      ) +
      `<p class="pg-note">${inside ? `Or copy the link and paste it in ${app}.` : first}</p>`,
    frames: [],
    help: [
      [
        'copy',
        'How do I switch browsers?',
        `Copy the link. Open ${app}, tap the address bar, paste and open the page. Then use the install button there.`,
      ],
      ['globe', `I’m already in ${app}`, 'Choose the browser name above and switch to the one you’re using.'],
    ],
  };
}

function android({ browser }: Platform, legacy: boolean): Guide {
  const samsung = browser === 'samsung';
  const firefox = browser === 'firefox';
  const edge = browser === 'edge';
  const iconName = samsung ? 'download' : edge ? 'menu' : 'dots';
  const menu = samsung ? 'Install' : 'Menu';
  const first = samsung ? 'Look in the address bar.' : `In ${browsers[browser]}’s toolbar`;
  const action =
    browser === 'chrome'
      ? legacy
        ? 'Add to Home screen'
        : 'Install and create shortcut'
      : edge
        ? 'Add to phone'
        : firefox
          ? 'Install'
          : 'Install app';
  const alt = samsung
    ? 'Or open the menu and choose Add page to, then Home screen.'
    : legacy && browser === 'chrome'
      ? 'It may say Install and create shortcut.'
      : 'It may say Add to Home screen.';
  const confirm = firefox ? 'Add automatically' : 'Install';
  const chrome = browser === 'chrome';
  const end = firefox
    ? 'Or drag the icon onto your Home screen.'
    : chrome
      ? 'Then Add to home screen if asked.'
      : 'Confirm again if asked.';
  const art = list(
    chrome && legacy
      ? row('find', 'Find in page') +
          row('translate', 'Translate…') +
          row('phoneInstall', action, true) +
          row('computer', 'Desktop site')
      : row('star', 'Bookmarks') + row('download', 'Downloads') + row('phoneInstall', action, true),
  );
  const confirmArt = confirmCard(firefox ? 'Add to Home screen' : 'Install app', confirm, chrome);
  return {
    title: 'Add to Home screen',
    glance:
      lead(`Tap ${icon(iconName)} ${underline(menu)}`, first) +
      connector +
      picture(
        samsung ? '<b>Confirm</b> in the browser' : `Choose <b>${action}</b>`,
        samsung ? confirmArt : art,
      ) +
      `<p class="pg-note">${alt}</p>` +
      (samsung ? '' : `${connector + finish(`Tap ${pill(confirm)}`)}<p class="pg-note">${end}</p>`),
    frames: [
      { label: menu, title: `Tap ${menu}`, note: first, art: bar(icon('home'), ring(iconName)) },
      ...(samsung ? [] : [{ label: 'Menu item', title: action, note: alt, art }]),
      {
        label: 'Confirm',
        title: `Tap ${confirm}`,
        note: chrome ? 'Confirm the app name.' : end,
        art: confirmArt,
      },
      ...(chrome
        ? [
            {
              label: 'Home screen',
              title: 'Add to home screen',
              note: 'Only if Android asks.',
              art:
                '<div class="pg-android-add pg-card"><b>Chrome</b>' +
                idBlock +
                '<div><span>Cancel</span><span class="pg-target">Add to home screen</span></div></div>',
            },
          ]
        : []),
    ],
    help: [
      [
        'phoneInstall',
        'I can’t find Install',
        `${samsung ? alt : 'If you see Install app, tap it directly.'} Use a regular browser tab. Private tabs and browsers inside apps may hide Install.`,
      ],
      [
        'apps',
        'Where did my app go?',
        'If Android asks, tap Add to home screen or drag the icon into place. Check your Home screen and apps before installing again. You could get a second icon.',
      ],
      [
        'external',
        'I only see Create shortcut',
        'A shortcut saves a link. Some sites can only open in the browser. If you see Open, check your apps first.',
      ],
    ],
  };
}

function confirmCard(title: string, button: string, chrome = false) {
  return `<div class="pg-dialog-art pg-card${chrome ? ' pg-android-prompt' : ''}"><b>${title}</b>${idBlock}<div>Cancel <span class="pg-target">${pill(button)}</span></div></div>`;
}

function desktop({ browser }: Platform): Guide {
  const safari = browser === 'safari';
  const firefox = browser === 'firefox';
  const start = safari ? 'File' : firefox ? 'Web apps' : 'Install';
  const first = safari ? 'In Safari’s menu bar' : `In ${browsers[browser]}’s address bar`;
  const name = safari ? 'Add to Dock' : firefox ? 'Pin to taskbar' : 'Install app';
  const button = safari ? 'Add' : firefox ? 'Yes' : 'Install';
  const iconName: Icon = safari ? 'add' : 'install';
  const art = safari
    ? list(row('tabs', 'New Window') + row('download', 'Save As…') + row('add', 'Add to Dock…', true))
    : bar(icon('left'), icon('dots'), `<span class="pg-domain" dir="auto"></span>${ring('install')}`);
  const result = safari
    ? 'Open it from your Dock.'
    : firefox
      ? 'Keep the app on your taskbar.'
      : 'The app opens in its own window.';
  const hint = safari
    ? 'Choose Share, then Add to Dock. This requires macOS Sonoma 14 or later.'
    : browser === 'edge'
      ? 'Open Settings and more, then More tools, Apps and Install this site as an app.'
      : firefox
        ? 'Try updating Firefox or open this site in Edge.'
        : 'Open the three-dot menu. Under Cast, save, and share, choose Install page as app.';
  return {
    title: name,
    glance:
      lead(`Click ${safari ? '' : icon(iconName)} ${underline(start)}`, first) +
      connector +
      picture(safari ? 'Choose <b>Add to Dock</b>' : 'Look for the install icon', art) +
      connector +
      finish(`Click ${pill(button)}${firefox ? ' if asked' : ''}`) +
      `<p class="pg-note">${result}</p>`,
    frames: [
      {
        label: start,
        title: `Click ${start}`,
        note: first,
        art: safari
          ? '<div class="pg-menubar pg-card">Safari <span class="pg-target">File</span> Edit View History</div>'
          : art,
      },
      ...(safari
        ? [{ label: 'Dock', title: 'Choose Add to Dock', note: 'Look in the File menu.', art }]
        : []),
      {
        label: button,
        title: `Click ${button}${firefox ? ' if asked' : ''}`,
        note: result,
        art: confirmCard(name, button),
      },
    ],
    help: [
      [iconName, `I don’t see ${safari ? name : start}`, hint],
      [
        'apps',
        'The app is already installed',
        'Check your apps. The browser may also offer to open the app instead.',
      ],
    ],
  };
}

export function instructions(platform: Platform, layout: AppleLayout, legacy: boolean): Guide {
  const { browser, device } = platform;
  if (
    browser === 'inapp' ||
    browser === 'other' ||
    (browser === 'firefox' && !isMobile(device) && device !== 'windows')
  )
    return openElsewhere(platform);
  if (isAppleMobile(device)) return appleGuide(platform, layout);
  if (device === 'android') return android(platform, legacy);
  return desktop(platform);
}
