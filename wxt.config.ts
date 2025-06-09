import { defineConfig } from 'wxt';
import { loadEnv } from 'vite';
import { resolve } from 'path';

// Load environment variables
const env = loadEnv('', process.cwd(), 'VITE_');

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    name: 'SuperPrompt - Revolutionary AI',
    description: 'Revolutionary prompt engineering with >100% effectiveness - better than expert humans',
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
    background: {
      service_worker: 'entrypoints/background.ts',
      type: 'module'
    },
    permissions: [
      'storage',
      'identity',
      'identity.email',
      'activeTab',
      'scripting',
      'commands'
    ],
    commands: {
      'revolutionary-optimize': {
        suggested_key: {
          default: 'Ctrl+Shift+R',
          mac: 'Command+Shift+R'
        },
        description: 'Revolutionary prompt optimization (>100% effectiveness)'
      }
    },
    host_permissions: [
      "https://*.supabase.co/*",
      "https://*.googleapis.com/*",
      "https://api.portkey.ai/*",
      "<all_urls>"
    ],
    oauth2: {
      client_id: env.VITE_GOOGLE_CLIENT_ID || '812038812897-38cf3v68953gk4top6l8scqqljb4b4k5.apps.googleusercontent.com',
      scopes: [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile',
        'openid',
        'email',
        'profile'
      ],
    },
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'self'; connect-src 'self' https://*.supabase.co https://*.googleapis.com https://accounts.google.com https://api.portkey.ai; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com;"
    },
    web_accessible_resources: [
      {
        resources: ['oauth-callback.html', 'icon.png'],
        matches: ['https://*.google.com/*', 'https://*.googleusercontent.com/*', 'https://*.chromiumapp.org/*', '<all_urls>']
      }
    ],
    key: env.VITE_EXTENSION_KEY // Include extension key if available for consistent extension ID
  },
  publicDir: 'public',
  modules: ['@wxt-dev/auto-icons'],
  vite: () => ({
    define: {
      'process.env.VITE_SUPABASE_URL': JSON.stringify(env.VITE_SUPABASE_URL),
      'process.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(env.VITE_SUPABASE_ANON_KEY),
      'process.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(env.VITE_GOOGLE_CLIENT_ID),
      'process.env.VITE_PORTKEY_API_KEY': JSON.stringify(env.VITE_PORTKEY_API_KEY),
      'process.env.VITE_PORTKEY_VIRTUAL_KEY': JSON.stringify(env.VITE_PORTKEY_VIRTUAL_KEY),
      'process.env.VITE_PORTKEY_PROJECT_NAME': JSON.stringify('APG test'),
    }
  }),
  srcDir: '.',
  outDir: '.output',
  alias: {
    '@': resolve(__dirname, './')
  }
});
