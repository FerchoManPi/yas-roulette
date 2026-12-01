import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

/**
 * Configures native mobile chrome (StatusBar & SplashScreen) when running inside Capacitor.
 * Safely no-ops on regular web browsers.
 */
export async function initNativeShell(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    await StatusBar.setStyle({ style: Style.Dark });
  } catch {
    // Ignore on unsupported platforms
  }

  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#090612' });
  } catch {
    // Android 15+ enforces edge-to-edge and disables these methods; safe-area CSS handles layout
  }

  try {
    await SplashScreen.hide({ fadeOutDuration: 250 });
  } catch {
    // Ignore if splash is already hidden
  }
}

/**
 * Subscribes to Android hardware/gesture back button events.
 * Returns a cleanup callback to unregister the listener.
 */
export function registerAndroidBackButton(onBack: () => void): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let removed = false;
  let listenerHandle: { remove: () => Promise<void> } | null = null;

  void CapApp.addListener('backButton', () => {
    onBack();
  }).then((handle) => {
    if (removed) {
      void handle.remove();
    } else {
      listenerHandle = handle;
    }
  });

  return () => {
    removed = true;
    if (listenerHandle) {
      void listenerHandle.remove();
      listenerHandle = null;
    }
  };
}

export async function exitOrMinimizeApp(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await CapApp.exitApp();
  } catch {
    // Ignore on platforms where exitApp is unsupported
  }
}
