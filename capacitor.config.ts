import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.farangas.macrosprout',
  appName: 'MacroSprout',
  webDir: 'dist',
  backgroundColor: '#FFF9EE',
  ios: {
    contentInset: 'never',
    backgroundColor: '#FFF9EE',
    preferredContentMode: 'mobile',
  },
  android: {
    backgroundColor: '#FFF9EE',
    allowMixedContent: false,
  },
  plugins: {
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#FFF9EE',
    },
  },
};

export default config;
