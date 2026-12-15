# PWA Guide

[![Part of WLKR.SI](https://wlkr.si/brand/part-of-wlkr-si-light.svg#gh-light-mode-only)](https://wlkr.si)
[![Part of WLKR.SI](https://wlkr.si/brand/part-of-wlkr-si-dark.svg#gh-dark-mode-only)](https://wlkr.si)

One line adds an **Install app** button to your website. On a tap, it opens the browser’s own install prompt when available. Otherwise, it shows a short visual guide for that browser. Your app keeps its own name, icon and launch address.

[Try the guide](https://pwa.wlkr.si/) · [Get the button](https://pwa.wlkr.si/button) · [Download a working example](https://pwa.wlkr.si/example.zip) · [Report a screen](https://pwa.wlkr.si/contribute)

## Add the button

Paste this where you want the button in your HTML.

```html
<script defer src="https://pwa.wlkr.si/v1/install.js" referrerpolicy="no-referrer"></script>
```

Place it in `<head>` for a floating button. Use a classic script once, early in the original document, so it can catch the browser’s install offer. Your site supplies HTTPS, a [web app manifest and icons](https://web.dev/articles/install-criteria). Check your start URL and open the icon to confirm the right page launches.

**Prefer to host everything yourself?** Save [install.js](https://pwa.wlkr.si/install.js) at the root of your site. It includes the button, illustrations and playback controls. No framework, build step, external frame or guide service is needed.

```html
<script defer src="/install.js"></script>
```

If you’re starting from scratch, unzip [Orchard](https://pwa.wlkr.si/example.zip) and follow [its instructions](example/README.md). It comes with a working manifest and a Home Screen icon.

### Use an existing button

```html
<button type="button" data-pwa-install>Get the app</button>
<script defer data-manual src="https://pwa.wlkr.si/v1/install.js" referrerpolicy="no-referrer"></script>
```

`data-manual` binds clicks on `[data-pwa-install]`, including buttons rendered later. Add any of these attributes to either version of the script.

| Attribute | Effect |
| --- | --- |
| `data-label="Get the app"` | Changes the supplied button’s label. |
| `data-name="Orchard"` | Supplies the name for the examples. The browser still uses your own app metadata. |
| `data-private` | Skips looking up the name and icon. The guide uses “This app”. |

The hosted version loads the illustrations in a dialog only when needed. Allow `https://pwa.wlkr.si` in `script-src` and `frame-src` if your content policy restricts them. [Get the button](https://pwa.wlkr.si/button) → **Setup and options** → **Copy pinned version with integrity** fixes the launcher to a specific release. Browser illustrations in the hosted frame can still update. The single-file download keeps both at the version you saved.

<details>
<summary>Show the instructions without a button</summary>

```html
<iframe title="How to install this app" src="https://pwa.wlkr.si/embed"
  width="100%" height="600" loading="lazy" style="border:0"
  referrerpolicy="no-referrer"></iframe>
```

The frame explains how to use the browser menu. It has no manifest, install prompt or service worker.

</details>

## Help map the menus

A phone and a minute are enough. **[Report what you saw](https://pwa.wlkr.si/contribute)**, even if installing worked. Include the exact taps, any swipes or extra prompts and what happened when you opened the icon. A text description is useful. If you share an image, crop out contacts, messages, tabs and personal details first.

| Safari on iOS 27 | Safari on iOS 18 | Chrome on Android 16 |
| --- | --- | --- |
| ![View More appears near Copy in the collapsed Share sheet.](docs/screens/safari-27-share.png) | ![The list of actions is already visible and can be swiped up.](docs/screens/safari-18-share.png) | ![The browser offers to install the example app.](docs/screens/chrome-133-install.png) |
| Look for the down arrow near **Copy**. | Swipe up on the list. | Tap **Install**, then confirm if Android asks. |

These are simulator and emulator captures. [See the devices, versions, and launch results](docs/screens.md). To contribute a fix, [start here](CONTRIBUTING.md). For an integration problem, [open an issue](https://github.com/wlkr-si/pwa/issues/new?template=integration.yml).

## What happens on a tap

- The host page handles the native offer and installation events. The button hides while running in app mode or after this page receives an install confirmation. A regular tab can’t always tell whether an icon already exists. The browser may offer a shortcut instead.
- On iPhone, use the browser’s own **Share** control. **Glance** puts the action to look for near the top. **Watch how** plays the steps one at a time with pause, replay and a step picker. **Looks different?** lets people change the toolbar or Share sheet layout. Detection is a starting point. The page can’t inspect a system menu or confirm a Home Screen addition on iOS.
- Device, browser and display hints are read locally. The hosted launcher can read a same-origin app manifest and icon without credentials after a tap. It passes the name (or hostname) and a small icon to the frame in memory. It never passes the page path, query string or icon URL. Hosted resources involve ordinary web requests. There is no analytics service, database or automatic report submission.
- Only the [guide website](https://pwa.wlkr.si/) registers its own offline service worker. The button leaves your app’s manifest and service worker alone.

## Develop

Use Node.js 24 or newer. Run `npm ci` and `npm run dev`. Open the local address printed by Wrangler. Try `/`, `/button`, `/embed` and `/contribute`. Restart `npm run dev` after editing the source so the local server picks up the new filenames.

For a separate host, unzip `dist/example.zip` into an empty folder and run `python3 -m http.server 8080 --bind 127.0.0.1` there. Open http://127.0.0.1:8080/ to try your local single-file build. Swap its script tag for the hosted snippet to check the live frame. No deployment credentials are needed.

Run `npm run format`, `npm run verify` and `npm audit --audit-level=high`. Verification covers TypeScript, Biome and the production build. Check narrow screens, keyboard navigation, reduced motion, a blocked frame and the actual device menus. Install the example from a different origin and launch it from its icon. Check the guide itself offline.

On iPhone, identify Share by the square and up arrow. Chrome can put it on either side. Check the action list both collapsed and expanded. The down arrow near Copy reveals actions. The three dots beside sharing apps reveal more apps. Keep the next action recognizable while the real Share sheet covers part of the page.

### Maintainer releases

The hosted launcher builds to `dist/v1/install.js`. To pin a new release, copy that file to a **new** `public/vX.Y.Z/install.js`, add its immutable rule to [the headers](public/_headers), point `versionPath` in [the build script](scripts/build.mjs) to it, and rebuild. Preserve every previous pin byte for byte.

The studio deploys from a clean, pushed `main` with `npm run deploy`. Check the [release metadata](https://pwa.wlkr.si/build-info.json) against the commit, compare the public file hashes and verify a cross-origin install. Keep the previous Worker version available for rollback.

## License

[MIT](LICENSE). Keep the copyright and permission notice with copies or substantial portions of the software. The downloadable files include the notice. Geist ships with [its own license](https://pwa.wlkr.si/geist-license.txt). Browser names, marks and interface screenshots belong to their respective owners.

## Browser references

- [Installability and browser prompts](https://web.dev/articles/install-criteria), [MDN installability guide](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [Navigator.install](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/install)
- Safari for [iPhone](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27), [iPad](https://support.apple.com/guide/ipad/bookmark-a-website-ipadc602b75b/27/ipados/27) and [Mac](https://support.apple.com/en-us/104996)
- [Chrome](https://support.google.com/chrome/answer/9658361), [Chrome 150 on Android](https://9to5google.com/2026/07/08/chrome-back-button-android/), [Samsung Internet](https://developer.samsung.com/automation/v2-pwa-guide.html), [Edge](https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge), Firefox for [Android](https://support.mozilla.org/en-US/kb/use-web-apps-firefox-android) and [Windows](https://support.mozilla.org/en-US/kb/web-apps-firefox-windows)
