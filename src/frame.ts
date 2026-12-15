import { panel } from './panel';
import { appName } from './identity';

const params = new URLSearchParams(location.hash.slice(1));
const modal = window.parent !== window && params.has('window');
const root = document.getElementById('guide') as HTMLElement;
// Only layout events leave the frame. It never directs the parent to install.
const close = () => window.parent.postMessage('pwa-guide:close', '*');
const guide = panel(root, {
  surface: 'frame',
  name: modal ? 'This app' : 'Install this app',
  close: modal ? close : undefined,
});
if (modal) {
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.data?.type !== 'pwa-guide:app') return;
    const { name, pixels } = event.data;
    guide.identify({
      name: appName(name) || 'This app',
      pixels: pixels instanceof ImageData && pixels.width === 96 && pixels.height === 96 ? pixels : undefined,
    });
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented) close();
  });
  window.parent.postMessage('pwa-guide:ready', '*');
  new ResizeObserver(() => {
    const height = root.getBoundingClientRect().height;
    if (height) window.parent.postMessage({ type: 'pwa-guide:height', height }, '*');
  }).observe(root);
}
