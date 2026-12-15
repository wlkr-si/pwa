# Help someone install their first web app

You can help with a phone and a few minutes. You don’t need to write code.

## Report what you see

1. Open [PWA Guide](https://pwa.wlkr.si/) in the browser you want to check. Start in a normal tab. If the difference happens in a private tab or inside another app, mention that.
2. Follow the guide. Record the first point where your screen differs, or the whole path if it works. Include any swipe, extra confirmation, or switch.
3. If you install, open the icon. Tell us whether the app opens on its own, in a browser tab, or fails to open.
4. [Review your device and browser](https://pwa.wlkr.si/contribute) or [start a screen report](https://github.com/wlkr-si/pwa/issues/new?template=screen.yml). Add versions if you know them. The website also lets you copy a template to keep locally.

**Crop before uploading.** A Share sheet can expose contacts, photos and recent messages. Capture only the relevant action row. Remove names, faces, tabs, notifications, account data and private links. You can describe the labels in text instead. Only attach images you can share publicly. Use a single report per browser, version and layout.

## Turn a report into a correction

- Look at the [recorded screens](docs/screens.md) and existing [issues](https://github.com/wlkr-si/pwa/issues). Include evidence from the browser that actually shows the behavior. A simulated user agent can check a layout but cannot confirm a system menu.
- Record the evidence type, version, date and tap sequence. Distinguish seeing a button, getting an icon and launching the app. Keep observations with unknown versions explicit.
- Look for the shortest change that explains the new screen. Prefer a recognizable symbol and label over a fixed screen position. If the same browser can show two menus, keep both paths available.
- Update the static illustration and its Watch chapters together. On iPhone, check both the collapsed and already-open Share sheets. The down arrow beside Copy and the three dots beside sharing apps serve different purposes.
- Keep examples private by default. Never add tracking, attach raw user-agent strings to a report or take a destination URL from a query parameter.

## Work on the code

Use Node.js 24 or newer. Fork the repo, create a branch, run `npm ci` and `npm run dev`. No Cloudflare credentials are required. Restart `npm run dev` after source edits.

| Change | Start here |
| --- | --- |
| Device and browser hints | [device.ts](src/device.ts) |
| iPhone or iPad pictures and labels | [scene.ts](src/scene.ts) |
| Android, desktop and in-app recovery | [guide.ts](src/guide.ts) |
| Device picker, help and playback | [panel.ts](src/panel.ts), [panel.css](src/panel.css), [watch.ts](src/watch.ts) |
| Native offer and button | [install.ts](src/install.ts), [launcher.ts](src/launcher.ts) |
| Host identity and embedded frame | [identity.ts](src/identity.ts), [hosted.ts](src/hosted.ts), [frame.ts](src/frame.ts) |

Run `npm run format` and `npm run verify`. Try the changed screen on the intended device and at a narrow width. Also check a different browser, reduced motion, keyboard navigation, close and reopen, and the host page after closing the guide. For an installer change, try the guide from another origin and confirm which app opens from the icon. Use the [local integration instructions](README.md#develop).

Open a focused pull request with the screen report, checks, a cropped example if useful and any gaps. Please follow the [studio code of conduct](https://github.com/wlkr-si/.github/blob/main/CODE_OF_CONDUCT.md). For a sensitive security concern use the [private reporting instructions](https://github.com/wlkr-si/.github/blob/main/SECURITY.md).
