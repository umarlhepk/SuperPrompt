import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    name: 'SuperPrompt',
    description: 'AI-powered prompt enhancement for various platforms',
    version: '1.0.0',
    action: {
      default_popup: 'entrypoints/popup/index.html'
    },
    icons: {
      '16': 'icon.png',
      '32': 'icon.png',
      '48': 'icon.png',
      '128': 'icon.png'
    },
    permissions: [
      'storage',
      'activeTab'
    ]
  },
  publicDir: 'public',
  modules: ['@wxt-dev/auto-icons'],
});
