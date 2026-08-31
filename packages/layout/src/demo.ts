// ============================================================
// DEMO — a real web-app layout expressed as the box IR,
// solved, and rendered. The "still frame" of a dashboard.
// ============================================================

import { box, fill, insets, px } from './ir';
import { renderToHtml } from './render';
import { solve } from './solve';

// A dashboard: sidebar (fixed) + main column (header, content grid, footer).
const dashboard = box('root', {
  dir: 'row',
  w: fill(),
  h: fill(),
  children: [
    box('sidebar', {
      w: px(220),
      h: fill(),
      pad: insets(16),
      gap: 12,
      children: [
        box('brand', { w: fill(), h: px(40) }),
        box('nav', {
          w: fill(),
          h: fill(),
          gap: 8,
          children: [
            box('nav-item-1', { w: fill(), h: px(32) }),
            box('nav-item-2', { w: fill(), h: px(32) }),
            box('nav-item-3', { w: fill(), h: px(32) }),
            box('nav-item-4', { w: fill(), h: px(32) }),
          ],
        }),
        box('user', { w: fill(), h: px(48) }),
      ],
    }),
    box('main', {
      dir: 'col',
      w: fill(),
      h: fill(),
      children: [
        box('header', {
          dir: 'row',
          w: fill(),
          h: px(56),
          pad: insets(0, 24),
          main: 'between',
          cross: 'center',
          children: [
            box('search', { w: px(320), h: px(32) }),
            box('actions', {
              dir: 'row',
              w: px(120),
              h: px(36),
              gap: 8,
              children: [
                box('bell', { w: px(36), h: px(36) }),
                box('avatar', { w: px(36), h: px(36) }),
              ],
            }),
          ],
        }),
        box('content', {
          dir: 'row',
          w: fill(),
          h: fill(),
          gap: 24,
          pad: insets(24),
          children: [
            box('cards', {
              dir: 'col',
              w: fill(2),
              h: fill(),
              gap: 16,
              children: [
                box('stat-1', { w: fill(), h: px(96) }),
                box('stat-2', { w: fill(), h: px(96) }),
                box('chart', { w: fill(), h: fill() }),
              ],
            }),
            box('sidepanel', {
              dir: 'col',
              w: px(300),
              h: fill(),
              gap: 16,
              children: [
                box('activity', { w: fill(), h: fill(2) }),
                box('tasks', { w: fill(), h: fill(3) }),
              ],
            }),
          ],
        }),
        box('footer', {
          dir: 'row',
          w: fill(),
          h: px(44),
          pad: insets(0, 24),
          main: 'between',
          cross: 'center',
          children: [
            box('crumbs', { w: px(200), h: px(16) }),
            box('pagination', { w: px(160), h: px(28) }),
          ],
        }),
      ],
    }),
  ],
});

export const solved = solve(dashboard, { w: 1280, h: 800 });
export const html = renderToHtml(solved, {
  labels: true,
  showIds: false,
  scale: 1,
});
