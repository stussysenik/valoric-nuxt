import { resolve } from 'node:path';
import UnoCSS from '@unocss/vite';

const kernelSrc = resolve(__dirname, '../../packages/kernel/src');
const ssgSrc = resolve(__dirname, '../../packages/ssg/src');
const storageSrc = resolve(__dirname, '../../packages/storage/src');

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },
  imports: { autoImport: true },
  typescript: { strict: true },
  nitro: {
    preset: 'vercel',
    alias: {
      '@valoric/kernel': resolve(kernelSrc, 'index.ts'),
      '@valoric/kernel/runtime': resolve(kernelSrc, 'runtime.ts'),
      '@valoric/kernel/ir': resolve(kernelSrc, 'ir.ts'),
      '@valoric/kernel/parser': resolve(kernelSrc, 'parser.ts'),
      '@valoric/kernel/render': resolve(kernelSrc, 'render.ts'),
      '@valoric/kernel/demos': resolve(kernelSrc, 'demos.ts'),
      '@valoric/ssg': resolve(ssgSrc, 'index.ts'),
      '@valoric/storage': resolve(storageSrc, 'index.ts'),
    },
  },
  css: ['tachyons/css/tachyons.min.css', '~/assets/main.css'],
  vite: {
    plugins: [
      UnoCSS(),
      {
        name: 'valoric-kernel-resolver',
        resolveId(source) {
          if (source === '@valoric/kernel') {
            return resolve(kernelSrc, 'index.ts');
          }
          if (source.startsWith('@valoric/kernel/')) {
            return resolve(
              kernelSrc,
              `${source.slice('@valoric/kernel/'.length)}.ts`,
            );
          }
          if (source === '@valoric/ssg') {
            return resolve(ssgSrc, 'index.ts');
          }
          if (source.startsWith('@valoric/ssg/')) {
            return resolve(
              ssgSrc,
              `${source.slice('@valoric/ssg/'.length)}.ts`,
            );
          }
          if (source === '@valoric/storage') {
            return resolve(storageSrc, 'index.ts');
          }
          if (source.startsWith('@valoric/storage/')) {
            return resolve(
              storageSrc,
              `${source.slice('@valoric/storage/'.length)}.ts`,
            );
          }
          return undefined;
        },
      },
    ],
  },
  runtimeConfig: {
    longcatApiKey: process.env.LONGCAT_API_KEY || '',
    tavilyApiKey: process.env.TAVILY_API_KEY || '',
  },
  app: {
    head: {
      title: 'Valoric — type a sentence, get a page',
      meta: [
        {
          name: 'description',
          content:
            'Generative web builder. Type intent, get a live page. No server, no lock-in.',
        },
      ],
    },
  },
});
