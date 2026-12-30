import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.elarjawy.qurantajwid',
  appName: "elArjawy Qur'an Tajwid",
  webDir: 'dist',
  backgroundColor: '#2E0C40',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#2E0C40',
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
