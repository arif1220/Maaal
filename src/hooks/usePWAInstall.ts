import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    __mqDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
    __mqIsAppInstalled?: boolean;
  }
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    Boolean(window.__mqIsAppInstalled) ||
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as unknown as { MSStream?: unknown }).MSStream
  );
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    typeof window !== 'undefined' ? window.__mqDeferredInstallPrompt ?? null : null,
  );
  const [isInstalled, setIsInstalled] = useState(detectStandalone);
  const [isIOS] = useState(detectIOS);

  useEffect(() => {
    const syncFromWindow = () => {
      setDeferredPrompt(window.__mqDeferredInstallPrompt ?? null);
      if (detectStandalone()) {
        setIsInstalled(true);
      }
    };

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__mqDeferredInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
      window.dispatchEvent(new CustomEvent('mq:pwa-prompt-ready'));
    };

    const onAppInstalled = () => {
      window.__mqDeferredInstallPrompt = null;
      window.__mqIsAppInstalled = true;
      setDeferredPrompt(null);
      setIsInstalled(true);
      window.dispatchEvent(new CustomEvent('mq:pwa-installed'));
    };

    syncFromWindow();
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    window.addEventListener('mq:pwa-prompt-ready', syncFromWindow);
    window.addEventListener('mq:pwa-installed', syncFromWindow);

    const media = window.matchMedia('(display-mode: standalone)');
    const onDisplayChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        window.__mqIsAppInstalled = true;
        setIsInstalled(true);
      }
    };
    media.addEventListener?.('change', onDisplayChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      window.removeEventListener('mq:pwa-prompt-ready', syncFromWindow);
      window.removeEventListener('mq:pwa-installed', syncFromWindow);
      media.removeEventListener?.('change', onDisplayChange);
    };
  }, []);

  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    let promptEvt =
      (typeof window !== 'undefined' ? window.__mqDeferredInstallPrompt : null) ?? deferredPrompt;

    // Give the service worker a brief moment if the user clicked right on page load
    if (!promptEvt && typeof window !== 'undefined') {
      await new Promise((resolve) => window.setTimeout(resolve, 350));
      promptEvt = window.__mqDeferredInstallPrompt ?? null;
    }

    if (promptEvt) {
      try {
        await promptEvt.prompt();
        const { outcome } = await promptEvt.userChoice;
        window.__mqDeferredInstallPrompt = null;
        setDeferredPrompt(null);
        window.dispatchEvent(new CustomEvent('mq:pwa-prompt-ready'));
        if (outcome === 'accepted') {
          window.__mqIsAppInstalled = true;
          setIsInstalled(true);
          window.dispatchEvent(new CustomEvent('mq:pwa-installed'));
        }
        return outcome;
      } catch {
        return 'unavailable';
      }
    }

    // iOS Safari / mobile devices without beforeinstallprompt: open native OS Share sheet ("Add to Home Screen")
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      (isIOS || /Android|Mobi/i.test(navigator.userAgent))
    ) {
      try {
        await navigator.share({
          title: 'Mall of Qadirabad by Riwaj',
          text: 'Install Mall of Qadirabad app — Tap "Add to Home Screen"',
          url: window.location.origin,
        });
        return 'accepted';
      } catch {
        return 'dismissed';
      }
    }

    return 'unavailable';
  };

  return {
    isInstallable: Boolean(deferredPrompt || (typeof window !== 'undefined' && window.__mqDeferredInstallPrompt)),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
