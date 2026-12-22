import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { siteConfig } from './src/data/siteConfig.js';

function normalizeSiteUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/$/, '');
  if (!trimmed || trimmed.toLowerCase().includes('example.com')) return '';
  return trimmed;
}

// Replaces %SITE_URL%, %SITE_NAME% and %SITE_DESCRIPTION% in index.html with
// the resolved site URL (VITE_SITE_URL -> VERCEL_PROJECT_PRODUCTION_URL -> siteConfig.siteUrl).
// Omits canonical and og:url when no real production domain is configured.
function injectSiteConfig() {
  return {
    name: 'inject-site-config',
    transformIndexHtml(html) {
      const siteUrl =
        normalizeSiteUrl(process.env.VITE_SITE_URL) ||
        normalizeSiteUrl(
          process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : ''
        ) ||
        normalizeSiteUrl(siteConfig.siteUrl);

      let output = html
        .replaceAll('%SITE_NAME%', siteConfig.name)
        .replaceAll('%SITE_TAGLINE%', siteConfig.tagline)
        .replaceAll('%SITE_DESCRIPTION%', siteConfig.description);

      if (siteUrl) {
        output = output.replaceAll('%SITE_URL%', siteUrl);
      } else {
        output = output
          .replace(/^\s*<link rel="canonical" href="%SITE_URL%\/" \/>\r?\n?/m, '')
          .replace(/^\s*<meta property="og:url" content="%SITE_URL%\/" \/>\r?\n?/m, '');
      }

      return output;
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), injectSiteConfig()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/react-dom') ||
            id.includes('node_modules/react-router-dom')
          ) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-framer';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
        },
      },
    },
  },
});
