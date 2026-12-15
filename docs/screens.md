# What the browser actually showed

These are observations from December 15, 2026. Each describes a particular device and browser state. A different toolbar, saved action or operating system can change the path. [Report a different screen](https://pwa.wlkr.si/contribute) or [document a successful install](https://github.com/wlkr-si/pwa/issues/new?template=screen.yml).

Orchard is a local example with its own manifest, icon and launch address. The guide was served from a different origin for the hosted-button checks. All images here come from disposable simulators or emulators. No personal Share sheets are included.

## Safari on iPhone

| iOS 27 · compact toolbar | iOS 18 · Share in the toolbar |
| --- | --- |
| ![The example highlights View More. The real Share sheet shows the matching arrow in the same row as Copy.](screens/safari-27-share.png) | ![The guide shows a swipe. The real Share sheet already has a list of actions.](screens/safari-18-share.png) |
| Page Menu → Share → **View More** near Copy → Add to Home Screen → Add. The three dots in the apps row showed apps. | Share → **swipe up** on the list → Add to Home Screen → Add. No View More tap or Open as Web App switch appeared. |
| [Expanded actions](screens/safari-27-list.png) · [Watch illustration](screens/safari-27-watch.png) · [Native confirmation](screens/safari-27-confirm.png) · [Standalone launch](screens/safari-27-open.png) | [Expanded actions](screens/safari-18-list.png) · [Native confirmation](screens/safari-18-confirm.png) · [Standalone launch](screens/safari-18-open.png) |

- **iPhone 17 Pro, iOS 27.0 Simulator, Safari.** A hosted button opened the guide in a dialog. The native sheet showed Orchard. Open as Web App was on. The icon launched Orchard in its own window. The first cold launch took about 44 seconds before the simulator requested the page. That timing cannot predict a physical phone.
- **iPhone 16, iOS 18.0 Simulator, Safari.** The single-file version used the local manifest. The icon launched Orchard in its own window. The browser toolbar was still accessible while the dialog was open.
- **Chrome on a physical iPhone, versions unknown.** A partial report showed Share on the left of the address, then View More in the row with Copy. The next screen and launch were not observed. Teach the icon and the label. Never assume which side it is on.

## Chrome on Android

| Native prompt | Additional Android confirmation | Standalone launch |
| --- | --- | --- |
| ![Chrome asks to install Orchard.](screens/chrome-133-install.png) | ![The launcher asks to add the icon to the home screen.](screens/chrome-133-confirm.png) | ![Orchard is running without browser controls.](screens/chrome-133-open.png) |

**Pixel 7 emulator, Android 16 (API 36), Chrome 133.0.6943.137.** The button opened Chrome’s prompt on a tap. After Install, Android also asked for **Add to home screen**. The icon opened Orchard in standalone mode. Chrome could report installation before the launcher finished. A delayed manifest produced [the manual guide](screens/chrome-133-menu.png) first, followed by [the native offer](screens/chrome-133-late.png) in the same window.

Chrome 133 used **Add to Home screen** in its browser menu. [Google’s current Android instructions](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en) use **Install and create shortcut**. The guide offers both labels. A shortcut can open in a browser tab.

## When the app already has an icon

On a second visit to the same example in a regular tab, Safari on iOS 27 still offered Add to Home Screen. Chrome 133 on the Android emulator also offered Install again. Both let us add another icon and launch the app. In the standalone window the button was hidden. A second offer in a tab doesn’t tell you whether the first install worked.

When reporting this case, note whether an icon existed **before** opening the tab and what happened when you opened the original icon. Avoid posting a screenshot of your entire Home Screen.

## Particularly useful reports

- Chrome on a physical iPhone from View More through launch. Does the switch appear? What are the exact action labels?
- Safari with the compact, top and bottom toolbars, on iPhone and iPad. Does the menu start collapsed? What changes after editing the action list?
- Current Chrome on Android, Samsung Internet, Firefox and Edge. Include the phone maker, launcher if known and the last confirmation after Install.
- A link opened from another app, an already installed app, private browsing, larger text or a non-English browser. Describe the state that changed the path.

Keep each new observation dated. Include platform, browser version, evidence type, actual sequence, launch outcome and a link to the report. Separate an observed menu from an inferred version or a documentation-only path. See [how to contribute safely](../CONTRIBUTING.md).
