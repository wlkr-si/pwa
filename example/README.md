# Orchard

A minimal site with its own manifest, icons and a local copy of PWA Guide’s install button. It has no backend and makes no requests to the guide service.

## Try it

Unzip [the complete example](https://pwa.wlkr.si/example.zip) into an empty directory. The build supplies `install.js` and both PNG icons. Serve the extracted files together on HTTPS or localhost. Opening the HTML directly from disk skips browser install support.

With Python 3 installed, run `python3 -m http.server 8080 --bind 127.0.0.1` inside the extracted folder and open http://127.0.0.1:8080/ on that computer. For a phone, use an HTTPS site you control. A plain HTTP address on your local network may hide browser install support.

Tap **Install app**. Accept the browser prompt or follow the pictures, then open the Orchard icon. In standalone mode the page says “Opened from the Home Screen.”

## Use it in an existing app

Copy just `install.js` into your app and add the line below where the button belongs. Keep your own manifest, icons and site files.

```html
<script defer src="./install.js"></script>
```

[More options](https://pwa.wlkr.si/button) · [Report a different screen](https://pwa.wlkr.si/contribute) · [Source](https://github.com/wlkr-si/pwa)
