export type Identity = { name: string; pixels?: ImageData };

export function appName(value: unknown) {
  return typeof value === 'string' ? Array.from(value.trim()).slice(0, 64).join('') : '';
}

// Only follow icon and manifest declarations from this page, on its own
// origin. The hosted frame never receives an asset URL or the host's path.
async function asset(url: URL, signal: AbortSignal) {
  if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
  const response = await fetch(url, {
    signal,
    mode: 'same-origin',
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
  });
  if (response.ok) return response;
}

export async function readApp(declared: string, signal: AbortSignal, present: (identity: Identity) => void) {
  let name = declared;
  const link = (rel: string) => document.querySelector<HTMLLinkElement>(`link[rel~="${rel}"]`)?.href;
  let icon = link('apple-touch-icon') || link('apple-touch-icon-precomposed');
  const manifest = link('manifest');
  if (manifest && (!name || !icon)) {
    try {
      const response = await asset(new URL(manifest), signal);
      const data = await response?.json();
      name ||= appName(data?.short_name) || appName(data?.name);
      if (Array.isArray(data?.icons) && !icon) {
        const icons = data.icons.filter((i: { src?: string }) => typeof i?.src === 'string');
        const candidate =
          icons.find((i: { purpose?: string }) => !i.purpose || i.purpose.includes('any')) || icons[0];
        if (candidate) icon = new URL(candidate.src, manifest).href;
      }
    } catch {
      /* The manifest can be absent, private or unavailable offline. */
    }
  }
  name ||= location.hostname || 'This app';
  if (signal.aborted) return;
  present({ name });
  icon ||= link('icon');
  if (!icon || !('createImageBitmap' in window)) return;
  try {
    const response = await asset(new URL(icon), signal);
    if (!response?.headers.get('content-type')?.startsWith('image/')) return;
    const image = await createImageBitmap(await response.blob());
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(image, 0, 0, 96, 96);
    image.close();
    if (ctx && !signal.aborted) present({ name, pixels: ctx.getImageData(0, 0, 96, 96) });
  } catch {
    /* A missing icon must never delay installation. */
  }
}
