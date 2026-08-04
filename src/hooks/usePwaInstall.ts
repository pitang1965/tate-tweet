import { useEffect, useState } from 'react';

// Chromium が発火する beforeinstallprompt イベントの型
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  // iOS Safari
  (window.navigator as unknown as { standalone?: boolean }).standalone === true;

// iOS / iPadOS 判定。iPadOS 13+ は Macintosh を名乗るため touch でも判定する
const isIOS = () => {
  const ua = window.navigator.userAgent;
  const iOSDevice = /iPad|iPhone|iPod/.test(ua);
  const iPadOS =
    ua.includes('Macintosh') && navigator.maxTouchPoints > 1;
  return iOSDevice || iPadOS;
};

/**
 * PWA のインストール状態と、インストールを促すための情報を返す。
 *
 * - `canInstall`: beforeinstallprompt を捕捉済みで、ボタンからインストールできる状態
 * - `isInstalled`: すでにスタンドアロン（インストール済み）で起動している
 * - `promptInstall`: インストールダイアログを表示する
 */
export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(isStandalone);
  const [ios] = useState<boolean>(isIOS);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // 既定のミニインフォバー表示を抑止し、任意のタイミングで promptできるよう保持
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    // prompt は一度きりしか使えないため破棄する
    setDeferredPrompt(null);
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
  };

  return {
    canInstall: deferredPrompt !== null && !isInstalled,
    // iOS は beforeinstallprompt 非対応のため、未インストール時は手動手順を案内する
    showIOSGuide: ios && !isInstalled,
    isInstalled,
    promptInstall,
  };
}
