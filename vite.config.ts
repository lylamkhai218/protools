import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig} from 'vite';

function syncPromoScheduleBrowserScript() {
  const srcPath = path.resolve(__dirname, 'src/utils/promoScheduleCore.js');
  const destPath = path.resolve(__dirname, 'public/murrplastik/assets/js/promo-schedule.js');
  if (!fs.existsSync(srcPath)) return;
  const raw = fs.readFileSync(srcPath, 'utf8').replace(/^export\s+/gm, '');
  const wrapped = [
    '// AUTO-GENERATED FROM src/utils/promoScheduleCore.js - DO NOT EDIT DIRECTLY.',
    '(function (globalScope) {',
    "  'use strict';",
    raw.trimEnd(),
    '  globalScope.ProtoolsPromoSchedule = {',
    '    PROMO_CAMPAIGNS: PROMO_CAMPAIGNS,',
    '    resolvePromoCampaign: resolvePromoCampaign,',
    '    listYearSchedule: listYearSchedule,',
    '    lunarToSolarDate: lunarToSolarDate,',
    '    getVietnamDateParts: getVietnamDateParts,',
    '  };',
    "})(typeof globalThis !== 'undefined' ? globalThis : window);",
    '',
  ].join('\n');
  const existing = fs.existsSync(destPath) ? fs.readFileSync(destPath, 'utf8') : '';
  if (existing !== wrapped) {
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, wrapped, 'utf8');
  }
}

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      {
        name: 'sync-promo-schedule-and-prune-originals',
        buildStart() {
          syncPromoScheduleBrowserScript();
        },
        configureServer(server) {
          syncPromoScheduleBrowserScript();
          const corePath = path.resolve(__dirname, 'src/utils/promoScheduleCore.js');
          server.watcher.add(corePath);
          server.watcher.on('change', (changedPath) => {
            if (path.resolve(changedPath) === corePath) {
              syncPromoScheduleBrowserScript();
            }
          });
        },
        closeBundle() {
          const distOriginals = path.resolve(__dirname, 'dist/murrplastik/assets/images/popup_cta_img/originals');
          if (fs.existsSync(distOriginals)) {
            fs.rmSync(distOriginals, { recursive: true, force: true });
          }
        },
      },
      {
        name: 'serve-murrplastik-static-html',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const rawUrl = req.url || '';
            const urlPath = rawUrl.split('?')[0];
            if (urlPath === '/murrplastik' || urlPath === '/murrplastik/') {
              req.url = '/murrplastik/index.html' + (rawUrl.includes('?') ? '?' + rawUrl.split('?')[1] : '');
            } else if (urlPath.startsWith('/murrplastik/') && !path.extname(urlPath)) {
              const cleanPath = urlPath.endsWith('/') ? urlPath.slice(0, -1) : urlPath;
              const diskPath = path.join(__dirname, 'public', cleanPath, 'index.html');
              if (fs.existsSync(diskPath)) {
                req.url = cleanPath + '/index.html' + (rawUrl.includes('?') ? '?' + rawUrl.split('?')[1] : '');
              }
            }
            next();
          });
        },
      },
      react(),
      tailwindcss()
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0'
    },
    build: {
      emptyOutDir: true,
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('motion')) {
                return 'vendor-motion';
              }
              if (id.includes('react') || id.includes('react-dom')) {
                return 'vendor-react';
              }
              if (id.includes('@google/genai')) {
                return 'vendor-genai';
              }
            }
            if (id.includes('src/data.ts') || id.includes('productTranslations') || id.includes('solutionsTranslations')) {
              return 'catalog-data';
            }
          }
        }
      }
    }
  };
});

