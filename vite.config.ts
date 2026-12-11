import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const ciBranch = (process.env.WORKERS_CI_BRANCH || process.env.CF_PAGES_BRANCH || '').trim();
  const isWorkersProdCi = process.env.WORKERS_CI === '1' && ciBranch === 'main';
  const isNonMainCiPreview = Boolean(ciBranch) && ciBranch !== 'main';

  let resolvedSiteUrl = (process.env.VITE_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  let resolvedEnableIndexing = (process.env.VITE_ENABLE_INDEXING || '').trim();
  const hasExplicitGa4 = typeof process.env.VITE_GA4_MEASUREMENT_ID === 'string';
  let resolvedGa4Id = (process.env.VITE_GA4_MEASUREMENT_ID || '').trim();

  if (isNonMainCiPreview) {
    resolvedSiteUrl = '';
    resolvedEnableIndexing = 'false';
    resolvedGa4Id = '';
  } else if (isWorkersProdCi && resolvedEnableIndexing !== 'false') {
    resolvedSiteUrl = resolvedSiteUrl || 'https://embarqueviagem.com';
    resolvedEnableIndexing = resolvedEnableIndexing || 'true';
    if (!hasExplicitGa4) {
      resolvedGa4Id = 'G-FEV326GT89';
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.VITE_PUBLIC_SITE_URL': JSON.stringify(resolvedSiteUrl),
      'import.meta.env.VITE_ENABLE_INDEXING': JSON.stringify(resolvedEnableIndexing),
      'import.meta.env.VITE_GA4_MEASUREMENT_ID': JSON.stringify(resolvedGa4Id),
    },
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
