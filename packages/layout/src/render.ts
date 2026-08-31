// ============================================================
// VALORIC LAYOUT RENDERER — geometry → visual mockup
// Turns a solved Rect tree into a self-contained HTML file:
// the "still frame" artifact you open and judge.
// Gray = exists (a real block). Clean, theme-aware, no chrome.
// ============================================================

import type { Rect } from './solve';

export interface RenderOptions {
  /** Show dimension labels on each box (default true). */
  labels?: boolean;
  /** Show the box id as a caption (default false). */
  showIds?: boolean;
  /** Pixel scale: geometry px → css px (default 1). */
  scale?: number;
  /** Page background (default: system-aware via CSS vars). */
  bg?: string;
}

const COLORS = [
  '#cbd5e1', // slate-300
  '#a5b4fc', // indigo-300
  '#6ee7b7', // emerald-300
  '#fca5a5', // red-300
  '#fcd34d', // amber-300
  '#93c5fd', // blue-300
  '#c4b5fd', // violet-300
  '#f9a8d4', // pink-300
];

/**
 * Render a rect tree to a self-contained HTML document.
 * Each box becomes a positioned div; leaf boxes get a tint.
 */
export function renderToHtml(root: Rect, options: RenderOptions = {}): string {
  const labels = options.labels ?? true;
  const showIds = options.showIds ?? false;
  const scale = options.scale ?? 1;

  const blocks: string[] = [];
  emit(root, 0, blocks, labels, showIds, scale);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Valoric Layout — still frame</title>
<style>
  :root { --bg: #f8fafc; --fg: #0f172a; --line: #e2e8f0; --muted: #64748b; }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #0f172a; --fg: #e2e8f0; --line: #1e293b; --muted: #94a3b8; }
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body {
    background: var(--bg);
    color: var(--fg);
    font: 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
    display: grid;
    place-items: center;
    min-height: 100vh;
    padding: 24px;
  }
  .stage {
    position: relative;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 6px;
    box-shadow: 0 1px 2px rgba(0,0,0,.04);
  }
  .block {
    position: absolute;
    border: 1px solid rgba(0,0,0,.18);
    border-radius: 3px;
    display: grid;
    place-items: center;
    overflow: hidden;
  }
  .block .meta {
    color: rgba(0,0,0,.55);
    font-size: 10px;
    text-align: center;
    padding: 2px 4px;
    line-height: 1.2;
    user-select: none;
  }
  @media (prefers-color-scheme: dark) {
    .block { border-color: rgba(255,255,255,.18); }
    .block .meta { color: rgba(255,255,255,.6); }
  }
</style>
</head>
<body>
  <div class="stage" style="width:${root.w * scale}px;height:${root.h * scale}px">
${blocks.join('\n')}
  </div>
</body>
</html>`;
}

function emit(
  r: Rect,
  depth: number,
  out: string[],
  labels: boolean,
  showIds: boolean,
  scale: number,
): void {
  const color = COLORS[depth % COLORS.length];
  const w = r.w * scale;
  const h = r.h * scale;
  const x = r.x * scale;
  const y = r.y * scale;

  const meta = labels
    ? `<div class="meta">${showIds ? r.id + '<br>' : ''}${Math.round(r.w)}×${Math.round(r.h)}</div>`
    : '';

  out.push(
    `    <div class="block" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${color}">${meta}</div>`,
  );

  if (r.children) {
    for (const child of r.children) {
      emit(child, depth + 1, out, labels, showIds, scale);
    }
  }
}

/** Render to an inline HTML string (for embedding, no <html> wrapper). */
export function renderInline(root: Rect, options: RenderOptions = {}): string {
  const labels = options.labels ?? true;
  const showIds = options.showIds ?? false;
  const scale = options.scale ?? 1;
  const blocks: string[] = [];
  emit(root, 0, blocks, labels, showIds, scale);
  return `<div style="position:relative;width:${root.w * scale}px;height:${root.h * scale}px;background:var(--bg);border:1px solid var(--line);border-radius:6px">\n${blocks.join('\n')}\n</div>`;
}
