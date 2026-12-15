export const devices = {
  iphone: 'iPhone',
  ipad: 'iPad',
  android: 'Android',
  mac: 'Mac',
  windows: 'Windows',
  linux: 'Computer',
} as const;

export const browsers = {
  safari: 'Safari',
  chrome: 'Chrome',
  samsung: 'Samsung Internet',
  firefox: 'Firefox',
  edge: 'Edge',
  brave: 'Brave',
  inapp: 'In-app browser',
  other: 'Other browser',
} as const;

export type Device = keyof typeof devices;
export type Browser = keyof typeof browsers;
export type Platform = { device: Device; browser: Browser };

const ios: Browser[] = ['safari', 'chrome', 'firefox', 'edge', 'brave', 'inapp', 'other'];
const desktop: Browser[] = ['chrome', 'edge', 'firefox', 'brave', 'other'];
export const choices: Record<Device, Browser[]> = {
  iphone: ios,
  ipad: ios,
  android: ['chrome', 'samsung', 'firefox', 'edge', 'brave', 'inapp', 'other'],
  mac: ['safari', ...desktop],
  windows: desktop,
  linux: desktop,
};
export const isAppleMobile = (device: Device) => device === 'iphone' || device === 'ipad';
export const isMobile = (device: Device) => device === 'android' || isAppleMobile(device);

interface DeviceNavigator extends Navigator {
  userAgentData?: { platform: string; brands?: ReadonlyArray<{ brand: string }> };
  standalone?: boolean;
  brave?: { isBrave?: () => Promise<boolean> };
  install?: () => Promise<unknown>;
}
export const client: DeviceNavigator = navigator;

// Browser identification is a hint for matching menu labels, never an installability check.
// Use only locally available signals. Some tablets request desktop pages by default.
export function detect(n: DeviceNavigator): Platform {
  const ua = n.userAgent;
  const platform = n.userAgentData?.platform || n.platform || '';
  const brand = n.userAgentData?.brands?.map((item) => item.brand).join(' ') || '';
  let device: Device;
  if (/iPhone|iPod/i.test(ua)) device = 'iphone';
  else if (/Android/i.test(`${ua} ${platform}`)) device = 'android';
  else if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && n.maxTouchPoints > 1)) device = 'ipad';
  else if (/Mac/i.test(platform + ua)) device = 'mac';
  else if (/Win(?:dows|32|64)/i.test(platform + ua)) device = 'windows';
  else device = 'linux';

  let browser: Browser = 'other';
  if (
    isMobile(device) &&
    /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|MicroMessenger|GSA\/|TikTok|BytedanceWebview|Snapchat|LinkedInApp|Pinterest\/|Twitter for|;\s*wv\b|\bWebView\b/i.test(
      ua,
    )
  )
    browser = 'inapp';
  else if (/SamsungBrowser\//i.test(ua)) browser = 'samsung';
  else if (/Edg(?:e|A|iOS)?\//i.test(ua) || /Microsoft Edge/i.test(brand)) browser = 'edge';
  else if (/FxiOS\/|Firefox\//i.test(ua)) browser = 'firefox';
  else if (n.brave?.isBrave || /Brave\//i.test(ua) || /Brave/i.test(brand)) browser = 'brave';
  else if (/DuckDuckGo|OPR\/|OPiOS|Vivaldi|YaBrowser|Silk\/|UCBrowser|MiuiBrowser|HuaweiBrowser/i.test(ua))
    browser = 'other';
  else if (/CriOS\/|Chrome\/|Chromium\//i.test(ua) || /Google Chrome/i.test(brand)) browser = 'chrome';
  else if (/Safari\//i.test(ua) && (device === 'mac' || isAppleMobile(device))) browser = 'safari';
  else if (isAppleMobile(device) && /AppleWebKit/i.test(ua)) browser = n.standalone ? 'safari' : 'inapp';

  if (!choices[device].includes(browser)) browser = 'other';
  // Before 16.4 only Safari could add an iOS web app. Do not infer a modern
  // OS revision from the frozen OS token used by current Safari releases.
  const os = ua.match(/OS (\d+)[_.](\d+)/);
  if (
    isAppleMobile(device) &&
    os &&
    (Number(os[1]) < 16 || (Number(os[1]) === 16 && Number(os[2]) < 4)) &&
    browser !== 'safari' &&
    browser !== 'inapp'
  )
    browser = 'other';
  return { device, browser };
}

// Compact Safari moved Share into More in 26 and Page Menu in 27.
// The tab layout itself is private, so the guide also lets the person choose.
export type Toolbar = 'pageMenu' | 'more' | 'share';
export function safariToolbar(n: DeviceNavigator): Toolbar {
  const revision = Number(n.userAgent.match(/Version\/(\d+)/)?.[1]);
  if (revision === 26) return 'more';
  if (revision && revision < 26) return 'share';
  return 'pageMenu';
}

// Chrome 150 changed the name of the Android menu item during a staged rollout.
export function hasLegacyChromeMenu(n: DeviceNavigator) {
  const major = Number(n.userAgent.match(/Chrome\/(\d+)/)?.[1]);
  return major > 0 && major < 150;
}

export const displayMode = window.matchMedia(
  '(display-mode: standalone), (display-mode: window-controls-overlay), (display-mode: minimal-ui)',
);
export function isApp() {
  return client.standalone === true || displayMode.matches;
}
