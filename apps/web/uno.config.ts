import { defineConfig, presetMini, presetWind } from 'unocss';

export default defineConfig({
  presets: [presetMini(), presetWind()],
  shortcuts: {
    'valoric-card': 'bg-white rounded-lg border border-gray-200 p-4',
  },
  theme: {
    colors: {
      ink: {
        100: '#0a0a0a',
        90: '#1a1a1a',
        80: '#2a2a2a',
        70: '#4a4a4a',
        60: '#6a6a6a',
        50: '#8a8a8a',
        40: '#a0a0a0',
        30: '#c0c0c0',
        20: '#e0e0e0',
        10: '#f0f0f0',
      },
      paper: {
        10: '#ffffff',
        20: '#fafafa',
      },
    },
  },
});
