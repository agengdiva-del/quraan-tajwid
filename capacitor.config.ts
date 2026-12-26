import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.elarjawy.qurantajwid',
  appName: 'EL ARJAWY AL-QURAN TAJWID',
  webDir: 'dist',
  backgroundColor: '#431060',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#431060',
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
