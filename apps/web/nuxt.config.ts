import UnoCSS from '@unocss/vite';

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },
  css: ['tachyons/css/tachyons.min.css', '~/assets/main.css'],
  vite: {
    plugins: [
      UnoCSS(),
      {
        name: 'valoric-kernel-resolver',
        resolveId(source) {
          if (source === '@valoric/kernel') {
            return '/data/valoric-nuxt/packages/kernel/src/index.ts';
          }
          if (source.startsWith('@valoric/kernel/')) {
            return (
              '/data/valoric-nuxt/packages/kernel/src/' +
              source.slice('@valoric/kernel/'.length) +
              '.ts'
            );
          }
          return null;
        },
      },
    ],
  },
  app: {
    head: {
      title: 'Valoric — type a sentence, get a page',
      meta: [
        {
          name: 'description',
          content: 'Generative web builder. Type intent, get a live URL.',
        },
      ],
    },
  },
});
