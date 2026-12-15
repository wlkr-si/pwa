import { type Toolbar, type Platform, browsers, isAppleMobile, isMobile } from './device';
import type { Icon } from './icons';

export type Step = {
  title: string;
  hint: string;
  icon?: Icon;
  menu?: Toolbar;
};
export type Guide = {
  title: [string, string];
  steps: [Step, Step, Step];
  help: string[];
  intro?: string;
  recovery?: boolean;
};

const phoneTitle: [string, string] = ['Add to your', 'Home Screen'];
const computerTitle: [string, string] = ['Install on', 'your computer'];
const androidHelp = [
  'Use a regular tab. Private tabs and browsers inside other apps often hide the install option.',
  'If you see Open instead, look for the app on your phone. A shortcut may still open in a browser tab.',
];

export function instructions(
  { device, browser }: Platform,
  embedded: boolean,
  toolbar: Toolbar,
  legacyChrome: boolean,
): Guide {
  const name = browsers[browser];
  const where = embedded ? 'the site’s address' : 'pwa.wlkr.si';
  const apple = isAppleMobile(device);
  if (browser === 'other' || browser === 'inapp') {
    const target = apple ? 'Safari' : 'Chrome';
    const inside = browser === 'inapp';
    return {
      title: ['Open in', target],
      intro: inside
        ? 'The browser inside this app may hide install options.'
        : `For the easiest setup, use ${target}.`,
      recovery: true,
      steps: [
        {
          title: inside ? 'Open the app’s menu' : 'Copy the link',
          icon: inside ? 'more' : 'copy',
          hint: inside ? 'Look for three dots or a Share button.' : `Copy ${where}.`,
        },
        {
          title: inside ? 'Choose Open in browser' : `Open ${target}`,
          icon: inside ? 'external' : undefined,
          hint: inside
            ? `Or copy the link and paste it into ${target}.`
            : 'Paste the link into the address bar.',
        },
        {
          title: apple ? 'Tap Share' : isMobile(device) ? 'Open the browser menu' : 'Choose Install',
          icon: apple ? 'share' : isMobile(device) ? 'dots' : 'install',
          hint: apple
            ? 'Choose Add to Home Screen, then Add.'
            : isMobile(device)
              ? 'Look for Install or Add to Home screen.'
              : 'Use the install icon in the address bar.',
        },
      ],
      help: [
        `Open ${where} directly in ${target}. Then come back to this guide in that browser.`,
        'Already there? Choose your browser from the list above the steps.',
      ],
    };
  }
  if (apple) {
    const menu = browser === 'safari' && device === 'iphone' && toolbar !== 'share' ? toolbar : undefined;
    let share: string;
    if (browser === 'safari')
      share =
        device === 'ipad'
          ? 'Look in the toolbar at the top of Safari.'
          : menu
            ? 'If Safari shows Share, tap it directly.'
            : 'Look for the square with an up arrow.';
    else if (browser === 'chrome') share = 'It’s on the right of the address bar.';
    else share = `Look in the toolbar or open the ${name} menu.`;
    return {
      title: phoneTitle,
      steps: [
        { title: menu ? 'Tap the menu, then Share' : 'Tap Share', icon: 'share', menu, hint: share },
        {
          title: 'Tap Add to Home Screen',
          icon: 'add',
          hint: 'Scroll down or tap View More to find it.',
        },
        { title: 'Tap Add', hint: 'Leave Open as Web App on if it appears.' },
      ],
      help: [
        browser === 'safari'
          ? 'Tap the page menu or the three dots beside the address, then Share. Some Safari layouts show Share directly.'
          : `If Share is missing, open ${where} in Safari. Older iPhones and iPads require Safari.`,
        'In the share menu, tap View More if it appears. If Add to Home Screen is still missing, scroll to Edit Actions and add it.',
        'After tapping Add, look for the icon on your Home Screen.',
      ],
    };
  }
  if (device === 'android') {
    if (browser === 'samsung')
      return {
        title: phoneTitle,
        steps: [
          {
            title: 'Tap the install icon',
            icon: 'download',
            hint: 'Look in the address bar in Samsung Internet.',
          },
          { title: 'Confirm the installation', hint: 'Choose Install or Add when prompted.' },
          { title: 'Open the app', icon: 'apps', hint: 'Look on your Apps screen or Home screen.' },
        ],
        help: [
          'No install icon? Open the three-line menu and try Add page to, then Home screen. This may add a shortcut.',
          ...androidHelp,
        ],
      };
    if (browser === 'firefox')
      return {
        title: phoneTitle,
        steps: [
          { title: 'Open the menu', icon: 'dots', hint: 'Tap the three dots beside the address.' },
          { title: 'Tap Install', icon: 'install', hint: 'You may see Add to Home screen instead.' },
          { title: 'Tap Add automatically', hint: 'Or drag the icon where you want it.' },
        ],
        help: ['If Firefox shows a Save section, check there for Add to Home screen.', ...androidHelp],
      };
    if (browser === 'edge' || browser === 'brave')
      return {
        title: phoneTitle,
        steps: [
          {
            title: `Open the ${name} menu`,
            icon: browser === 'edge' ? 'menu' : 'dots',
            hint: 'Look in the browser toolbar.',
          },
          {
            title: 'Look for Install',
            icon: 'add',
            hint:
              browser === 'edge'
                ? 'It may say Add to phone or Add to Home screen.'
                : 'It may say Add to Home screen.',
          },
          { title: 'Confirm your choice', hint: 'Tap Install or Add to finish.' },
        ],
        help: [`If this option is missing, open ${where} in Chrome.`, ...androidHelp],
      };
    return {
      title: phoneTitle,
      steps: [
        { title: 'Open the menu', icon: 'dots', hint: 'Tap the three dots next to the address bar.' },
        {
          title: legacyChrome ? 'Add to Home screen' : 'Install and create shortcut',
          icon: 'phoneInstall',
          hint: legacyChrome
            ? 'It may say Install and create shortcut.'
            : 'Or choose Add to Home screen if shown.',
        },
        { title: 'Tap Install', hint: 'Confirm if Chrome asks again.' },
      ],
      help: [
        'If Chrome shows Install app in the menu, tap it directly. If you only see Create shortcut, that saves a link.',
        ...androidHelp,
      ],
    };
  }
  if (browser === 'safari')
    return {
      title: ['Add to', 'your Dock'],
      steps: [
        { title: 'Open the File menu', hint: 'Look in the menu bar at the top of your Mac.' },
        { title: 'Choose Add to Dock', icon: 'add', hint: 'You can also find it under Share.' },
        { title: 'Click Add', hint: 'Then open the app from your Dock.' },
      ],
      help: ['Add to Dock requires macOS Sonoma 14 or later. On an older Mac, try Chrome.'],
    };
  if (browser === 'firefox' && device === 'windows')
    return {
      title: ['Pin to your', 'taskbar'],
      steps: [
        { title: 'Find the web apps button', icon: 'install', hint: 'Look on the right of the address bar.' },
        { title: 'Click the button', hint: 'The site opens in a separate window.' },
        { title: 'Choose Yes if asked', hint: 'Keep the app pinned to your taskbar.' },
      ],
      help: ['If the web apps button is missing, try updating Firefox or open this site in Edge.'],
    };
  if (browser === 'firefox')
    return {
      title: ['Open in', 'Chrome'],
      intro: 'Firefox on this computer may not offer installation.',
      recovery: true,
      steps: [
        { title: 'Copy the link', icon: 'copy', hint: `Copy ${where}.` },
        { title: 'Open Chrome', hint: 'Paste the link into the address bar.' },
        { title: 'Click the install icon', icon: 'install', hint: 'Confirm by clicking Install.' },
      ],
      help: ['On a Mac with macOS Sonoma or later, Safari also offers File, then Add to Dock.'],
    };
  return {
    title: device === 'mac' ? ['Install on', 'your Mac'] : computerTitle,
    steps: [
      { title: 'Find the install icon', icon: 'install', hint: 'Look on the right of the address bar.' },
      { title: 'Click the icon', hint: `${name} will ask you to confirm.` },
      { title: 'Click Install', hint: 'The app opens in its own window.' },
    ],
    help: [
      browser === 'edge'
        ? 'Open Settings and more, then More tools, Apps, and Install this site as an app.'
        : browser === 'chrome'
          ? 'Open the three-dot menu. Under Cast, save, and share, choose Install page as app.'
          : 'Open the main browser menu and look for Install. You can also try Chrome.',
      'Use a regular window. If the app is already installed, the browser may offer to open it instead.',
    ],
  };
}
