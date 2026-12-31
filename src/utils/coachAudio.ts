let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playCoachTone(kind: 'tick' | 'finish' | 'start' | 'reminder'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const beep = (freq: number, offset: number, duration: number, gainValue = 0.08) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(gainValue, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + duration + 0.02);
    };

    if (kind === 'tick') {
      beep(660, 0, 0.09, 0.05);
    } else if (kind === 'start') {
      beep(523.25, 0, 0.12, 0.08);
      beep(659.25, 0.13, 0.18, 0.09);
    } else if (kind === 'finish') {
      beep(587.33, 0, 0.14, 0.08);
      beep(783.99, 0.15, 0.14, 0.08);
      beep(1046.5, 0.3, 0.28, 0.1);
    } else {
      beep(523.25, 0, 0.16, 0.09);
      beep(659.25, 0.18, 0.16, 0.09);
      beep(783.99, 0.36, 0.25, 0.1);
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export async function sendBrowserNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'azm-gym-reminder',
          renotify: true,
        } as NotificationOptions);
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: 'azm-gym-reminder',
    });
    return true;
  } catch {
    return false;
  }
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
