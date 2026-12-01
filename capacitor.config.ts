import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ferchomanpi.yasroulette',
  appName: 'Yas! Roulette',
  webDir: 'dist',
  backgroundColor: '#090612',
  android: {
    backgroundColor: '#090612',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      launchFadeOutDuration: 250,
      backgroundColor: '#090612',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#090612',
    },
  },
};

export default config;
