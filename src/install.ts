import { client, displayMode, isApp } from './device';

interface PromptEvent extends Event {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type Installer = ReturnType<typeof installer>;

// Only the top-level page can offer to install itself. Never send a target URL.
export function installer() {
  const top = window.top === window && window.isSecureContext;
  const changes = new EventTarget();
  const notify = () => changes.dispatchEvent(new Event('change'));
  let saved: PromptEvent | undefined;
  let webInstall = top && typeof client.install === 'function';
  let installed = false;
  let busy = false;

  const done = () => installed || isApp();
  const available = () => !done() && (busy || !!saved || webInstall);
  const finish = () => {
    installed = true;
    saved = undefined;
    notify();
  };
  if (top) {
    window.addEventListener('beforeinstallprompt', (event) => {
      if (done()) return;
      event.preventDefault();
      saved = event as PromptEvent;
      notify();
    });
    window.addEventListener('appinstalled', finish);
    displayMode.addEventListener?.('change', notify);
  }

  async function request() {
    if (busy || done()) return 'none';
    if (!available()) return 'manual';
    const prompt = saved;
    saved = undefined;
    busy = true;
    notify();
    try {
      if (prompt) {
        await prompt.prompt();
        // Acceptance and a completed install are distinct browser signals.
        const choice = await prompt.userChoice;
        return choice.outcome;
      }
      if (webInstall && client.install) {
        await client.install();
        finish();
        return 'accepted';
      }
    } catch (error) {
      if (!prompt) webInstall = false;
      if (error instanceof DOMException && error.name === 'AbortError') return 'dismissed';
    } finally {
      busy = false;
      notify();
    }
    return 'manual';
  }
  return { done, available, request, pending: () => busy, changes };
}
