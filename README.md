# PWA Guide

[![Part of WLKR.SI](https://wlkr.si/brand/part-of-wlkr-si-light.svg#gh-light-mode-only)](https://wlkr.si)
[![Part of WLKR.SI](https://wlkr.si/brand/part-of-wlkr-si-dark.svg#gh-dark-mode-only)](https://wlkr.si)

Open [pwa.wlkr.si](https://pwa.wlkr.si/) on a phone. The illustrated steps match the browser, and the guide itself is a web app you can install and reopen offline. On a computer, start with the iPhone example, choose a different device, scan the QR code, or install on the computer.

## Embed in another app

Choose **Embed guide** on the site or paste this into the page visitors should install.

```html
<iframe
  src="https://pwa.wlkr.si/embed"
  title="How to install this app"
  width="100%"
  height="540"
  style="border:0"
  loading="lazy"
  referrerpolicy="no-referrer"
></iframe>
```

The frame shows the visitor how to use the top-level browser menu. It has no install prompt, manifest link, service worker registration or target URL field. The host app supplies its own install support. If the host restricts frames, allow `https://pwa.wlkr.si` in its `frame-src` policy. The full guide at `/` opens separately.

## How it works

- Device, browser, browser version, touch support and display mode help choose the instructions locally. Detection can be wrong, especially for iPad desktop mode, custom toolbars and in-app browsers. Change either picker to correct it. Safari’s help menu also switches between Page Menu, More and Share.
- The install button uses the browser’s own prompt when available. The manual steps remain usable if the browser declines or never offers a prompt. The welcome screen appears after the browser reports installation or the guide opens in app mode.
- The service worker saves a versioned set of first-party assets for offline launches. It updates on a change to the built files. The guide also has basic text instructions if JavaScript fails.
- No account, analytics, device profile, third-party script or database. The static site makes ordinary web requests to its own origin, including those for offline files. The Worker serves a small status response at [the health endpoint](https://pwa.wlkr.si/api/health).
- The [original artwork and prompts](art/README.md) live outside the published directory. The build optimizes the illustrations, renders app icons, generates the QR code and bundles Geist with its license.

## Develop

Use Node.js 24 or newer. Run `npm ci`, then `npm run dev`. Refresh the build after changes. Use `npm run format`, `npm run verify` and `npm audit --audit-level=high` before publishing. Verification covers TypeScript, Biome and the production build.

Check the guide in an actual phone browser. Try the three illustrated steps, the browser override, in-app recovery, the embed on another origin, and the Home Screen icon after an offline relaunch. Desktop emulation can reproduce a user agent and viewport while keeping the desktop engine’s native install capabilities.

## Publish

The private [app repository](https://github.com/wlkr-si/pwa) owns the `pwa-guide` Worker. The [studio repository](https://github.com/wlkr-si/website) owns the custom domain receipt at `content/apps/pwa.yaml`. The app is reachable by its address and stays off the studio catalog.

1. Use adjacent `pwa` and `website` checkouts. From clean, pushed `main` in `pwa`, run `npm run deploy`. The script verifies the build, reads the studio account from the sibling checkout and uses the existing Agents vault credential for Wrangler.
2. Check [the release metadata](https://pwa.wlkr.si/build-info.json) against `git rev-parse HEAD`, compare public file hashes and open both routes. The HTML files map to `/` and `/embed`.
3. Keep the current version ID in the release notes. If a code release fails, restore the previous Worker version through Wrangler and confirm the live commit. Keep the domain attached.

For first registration only, use the studio CLI from `website` after deploying the Worker. Dry-run `npx --no-install wlkr app add pwa --target worker:pwa-guide --title "PWA Guide" --dry-run`, review the single custom domain, apply it without `--dry-run`, then verify and commit the generated receipt.

## Browser references

- [Installability and browser prompts](https://web.dev/articles/install-criteria), [MDN installability guide](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [Navigator.install](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/install)
- Safari for [iPhone](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27), [iPad](https://support.apple.com/guide/ipad/bookmark-a-website-ipadc602b75b/27/ipados/27) and [Mac](https://support.apple.com/en-us/104996)
- [Chrome](https://support.google.com/chrome/answer/9658361), [Chrome 150 on Android](https://9to5google.com/2026/07/08/chrome-back-button-android/), [Samsung Internet](https://developer.samsung.com/automation/v2-pwa-guide.html), [Edge](https://support.microsoft.com/en-us/edge/install-manage-or-uninstall-apps-in-microsoft-edge), Firefox for [Android](https://support.mozilla.org/en-US/kb/use-web-apps-firefox-android) and [Windows](https://support.mozilla.org/en-US/kb/web-apps-firefox-windows)
