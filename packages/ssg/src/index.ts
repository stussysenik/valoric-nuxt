// ============================================================
// VALORIC SSG — the static site compiler
// App + Rt → self-contained HTML. No runtime, no JS, no Vue.
// The IR you see IS the code that ships.
//
// Studio Ghibli principle: every pixel earns its place. The IR
// says *what* + *where*. The solver says *exactly how big*.
// This compiler is the last mile: IR → bytes that respect every
// alignment, every spacing role, every intentional choice.
// ============================================================

import {
  type App,
  type ChildEntry,
  Cols,
  Dir,
  NodeKind,
  type NodeKindData,
  Role,
  SpaceRank,
  type Style,
  ValKind,
} from '../../kernel/src/ir';
import { getCell, type Rt, resolveSlot } from '../../kernel/src/runtime';

// --- Options ---
export interface SsgOptions {
  title?: string;
  inlineCss?: boolean;
  showGrid?: boolean;
  viewport?: string;
}

export interface SsgResult {
  html: string;
  css: string;
  stats: {
    nodes: number;
    cells: number;
    edges: number;
    slots: number;
    bytes: number;
  };
}

// ──────────────────────────────────────────────────────────────
//  PUBLIC ENTRY
// ──────────────────────────────────────────────────────────────

/** Return the baked CSS stylesheet (for injecting into live previews). */
export function compileCss(): string {
  return [
    CSS_RESET,
    CSS_TOKENS,
    CSS_UTILITIES,
    CSS_ROLES,
    CSS_NODES,
    CSS_EDITORIAL,
  ].join('\n');
}

export function compile(app: App, rt: Rt, options: SsgOptions = {}): SsgResult {
  const inlineCss = options.inlineCss ?? true;
  const showGrid = options.showGrid ?? false;
  const title = options.title ?? 'Valoric Page';
  const viewport = options.viewport ?? 'width=device-width, initial-scale=1';

  let nodeCount = 0;

  const cssParts = [
    CSS_RESET,
    CSS_TOKENS,
    CSS_UTILITIES,
    CSS_ROLES,
    CSS_NODES,
    CSS_EDITORIAL,
  ];
  if (showGrid) cssParts.push(CSS_GRID_OVERLAY);

  // Walk: each call gets a ChildEntry (which carries style + role)
  function walk(entry: ChildEntry, depth: number, prefix?: string): string {
    nodeCount++;
    return renderEntry(entry, depth, prefix, rt, walk);
  }

  // Root: render as a column container with its kids
  const rootEntry: ChildEntry = {
    id: app.root.id,
    pos: 'root',
    k: app.root.k,
    style: app.root.style,
    role: app.root.role,
  };
  const rootHtml = renderEntry(rootEntry, 0, undefined, rt, walk);

  const css = cssParts.join('\n');

  const html = inlineCss
    ? `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="${viewport}" />
<title>${esc(title)}</title>
<style>
${css}
</style>
</head>
<body>
${rootHtml}
</body>
</html>`
    : `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="${viewport}" />
<title>${esc(title)}</title>
<link rel="stylesheet" href="./styles.css" />
</head>
<body>
${rootHtml}
</body>
</html>`;

  return {
    html,
    css,
    stats: {
      nodes: nodeCount,
      cells: app.cells.length,
      edges: app.edges.length,
      slots: Object.keys(rt.slots).length,
      bytes: new Blob([html]).size,
    },
  };
}

// ──────────────────────────────────────────────────────────────
//  ENTRY RENDERER (handles style + role from ChildEntry)
// ──────────────────────────────────────────────────────────────

function renderEntry(
  entry: ChildEntry,
  depth: number,
  prefix: string | undefined,
  rt: Rt,
  walk: (e: ChildEntry, depth: number, prefix?: string) => string,
): string {
  const { k, id, style, role } = entry;
  const nid = prefix ? `${prefix}__${id}` : id;

  switch (k.kind) {
    case NodeKind.NText: {
      const slotVal = resolveSlot(rt, nid, 'text');
      const content = slotVal || k.content;
      if (!content) return '';
      const tag = roleToTag(role);
      const cls = styleToClass(style);
      const roleAttr = `data-tag="${tag}"`;
      return `  <${tag}${cls ? ` class="${cls}"` : ''} ${roleAttr}>${esc(content)}</${tag}>`;
    }

    case NodeKind.NButton: {
      const slotVal = resolveSlot(rt, nid, 'label');
      const label = slotVal || k.label;
      const cls = styleToClass(style);
      return `  <button${cls ? ` class="${cls}"` : ''}>${esc(label)}</button>`;
    }

    case NodeKind.NInput: {
      const cls = styleToClass(style);
      return `  <input${cls ? ` class="${cls}"` : ''} placeholder="${esc(k.placeholder)}" />`;
    }

    case NodeKind.NImg: {
      const cls = styleToClass(style);
      return `  <img src="${esc(k.src)}" alt="${esc(k.alt)}"${cls ? ` class="${cls}"` : ''} />`;
    }

    case NodeKind.NStack: {
      const dirClass = k.dir === Dir.DH ? 'v-row' : 'v-col';
      const gapClass = gapToClass(k.gap);
      const layoutClasses = `${dirClass} ${gapClass}`;
      const styleClasses = styleToClass(style);
      const fullCls = mergeClasses(layoutClasses, styleClasses);

      const kids: string[] = [];
      for (const child of k.kids) {
        kids.push(walk(child, depth + 1, nid));
      }
      return `  <div class="${fullCls}">\n${kids.join('\n')}\n  </div>`;
    }

    case NodeKind.NGrid: {
      const colsClass = colsToClass(k.c);
      const gapClass = gapToClass(k.gap);
      const styleClasses = styleToClass(style);
      const fullCls = mergeClasses(
        `v-grid ${colsClass} ${gapClass}`,
        styleClasses,
      );

      const kids: string[] = [];
      for (const child of k.kids) {
        kids.push(walk(child, depth + 1, nid));
      }
      return `  <div class="${fullCls}">\n${kids.join('\n')}\n  </div>`;
    }

    case NodeKind.NEach: {
      const cell = getCell(rt, k.src);
      if (cell.kind !== ValKind.VList) {
        return `  <div class="v-each"></div>`;
      }

      const styleClasses = styleToClass(style);
      const fullCls = mergeClasses('v-each v-each-cols g6', styleClasses);

      const kids: string[] = [];
      cell.items.forEach((_item: unknown, i: number) => {
        for (const tmpl of k.kids) {
          kids.push(walk(tmpl, depth + 1, `${nid}__${i}`));
        }
      });
      return `  <div class="${fullCls}">\n${kids.join('\n')}\n  </div>`;
    }

    case NodeKind.NScreen: {
      const styleClasses = styleToClass(style);
      const fullCls = mergeClasses('v-screen', styleClasses);
      const kids: string[] = [];
      for (const child of k.kids) {
        kids.push(walk(child, depth + 1, nid));
      }
      return `  <div class="${fullCls}">\n${kids.join('\n')}\n  </div>`;
    }

    case NodeKind.NCheckout: {
      const cls = styleToClass(style);
      return `  <div class="v-checkout${cls ? ' ' + cls : ''}">\n    <span>${esc(k.label)}</span>\n  </div>`;
    }

    default:
      return '';
  }
}

// ──────────────────────────────────────────────────────────────
//  STYLE → CLASS MAPPER
// ──────────────────────────────────────────────────────────────

function styleToClass(style?: Style): string {
  if (!style) return '';
  const classes: string[] = [];

  // Step (type scale)
  if (style.step) {
    const stepMap: Record<string, string> = {
      '-2': 'step-xs',
      '-1': 'step-sm',
      '0': 'step-base',
      '1': 'step-lg',
      '2': 'step-xl',
      '3': 'step-2xl',
      '4': 'step-3xl',
      '5': 'step-4xl',
      mono0: 'step-sm mono',
      mono1: 'step-base mono',
    };
    if (stepMap[style.step]) classes.push(stepMap[style.step]);
  }

  // Foreground color
  if (style.fg) {
    const fgMap: Record<string, string> = {
      'ink-100': 'c-i100',
      'ink-90': 'c-i90',
      'ink-80': 'c-i80',
      'ink-70': 'c-i70',
      'ink-60': 'c-i60',
      'ink-50': 'c-i50',
      'ink-40': 'c-i40',
      'ink-30': 'c-i30',
    };
    if (fgMap[style.fg]) classes.push(fgMap[style.fg]);
  }

  // Background
  if (style.bg) {
    const bgMap: Record<string, string> = {
      'paper-10': 'bg-p10',
      'paper-20': 'bg-p20',
      'ink-100': 'bg-i100',
    };
    if (bgMap[style.bg]) classes.push(bgMap[style.bg]);
  }

  // Padding (SpaceRank)
  if (style.pad !== undefined) {
    const padClass = padToClass(style.pad);
    if (padClass) classes.push(padClass);
  }

  // Weight
  if (style.weight) {
    const wMap: Record<string, string> = {
      '400': 'fw400',
      '500': 'fw500',
      '600': 'fw600',
      '700': 'fw700',
      '800': 'fw800',
    };
    if (wMap[style.weight]) classes.push(wMap[style.weight]);
  }

  // Text align
  if (style.align) {
    const aMap: Record<string, string> = {
      left: 'ta-left',
      center: 'ta-center',
      right: 'ta-right',
    };
    if (aMap[style.align]) classes.push(aMap[style.align]);
  }

  // Radius
  if (style.radius) {
    const rMap: Record<string, string> = {
      '4px': 'r-sm',
      '6px': 'r-sm',
      '8px': 'r-md',
      '12px': 'r-lg',
      '9999px': 'r-full',
    };
    if (rMap[style.radius]) classes.push(rMap[style.radius]);
  }

  // Font family
  if (style.family === 'mono') classes.push('mono');

  // Label (editorial section flag)
  if (style.label) classes.push('label');

  // Media placeholder
  if (style.media) classes.push('v-media');

  // Measure (text column width)
  if (style.measure === 'text') classes.push('max-w-text w-full mx-auto');

  // Border
  if (style.border) {
    if (style.border.includes('1px')) classes.push('border-hair');
    else classes.push(`border ${style.border}`);
  }

  // Tracking
  if (style.track) classes.push(`tracking-${style.track}`);

  // Shadow
  if (style.shadow) classes.push(`shadow-${style.shadow}`);

  return classes.join(' ');
}

function padToClass(pad: SpaceRank): string {
  const map: Record<number, string> = {
    [SpaceRank.Micro]: 'p1',
    [SpaceRank.Inline]: 'p2',
    [SpaceRank.Within]: 'p3',
    [SpaceRank.GroupPad]: 'p4',
    [SpaceRank.Between]: 'p6',
    [SpaceRank.Sections]: 'py12',
    [SpaceRank.Page]: 'p16',
  };
  return map[pad] ?? '';
}

function gapToClass(gap?: SpaceRank): string {
  const map: Record<number, string> = {
    [SpaceRank.Micro]: 'g1',
    [SpaceRank.Inline]: 'g2',
    [SpaceRank.Within]: 'g3',
    [SpaceRank.GroupPad]: 'g4',
    [SpaceRank.Between]: 'g6',
    [SpaceRank.Sections]: 'g12',
    [SpaceRank.Page]: 'g16',
  };
  return gap !== undefined ? (map[gap] ?? 'g4') : 'g4';
}

function colsToClass(c: Cols): string {
  switch (c) {
    case Cols.C2:
      return 'cols2';
    case Cols.C3:
      return 'cols3';
    case Cols.C4:
      return 'cols4';
    case Cols.C6:
      return 'cols6';
    default:
      return 'cols3';
  }
}

function roleToTag(role?: Role): string {
  switch (role) {
    case Role.RHead:
      return 'h1';
    case Role.RSub:
      return 'h2';
    case Role.RBody:
      return 'p';
    case Role.RNote:
      return 'span';
    case Role.RNav:
      return 'nav';
    case Role.RItem:
      return 'div';
    case Role.RMedia:
      return 'figure';
    case Role.RVal:
      return 'data';
    default:
      return 'div';
  }
}

function mergeClasses(layout: string, style?: string): string {
  if (!style) return layout;
  return `${layout} ${style}`.trim();
}

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ──────────────────────────────────────────────────────────────
//  BAKED CSS
// ──────────────────────────────────────────────────────────────

const CSS_RESET = `*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}
body{margin:0;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:var(--p10);color:var(--i100);line-height:1.5}
img{max-width:100%;display:block}
button,input{font:inherit}
h1,h2,h3,h4,h5,h6,p{margin:0;padding:0}`;

const CSS_TOKENS = `:root{
  --i100:#0a0a0a;--i90:#1a1a1a;--i80:#2a2a2a;--i70:#4a4a4a;
  --i60:#6a6a6a;--i50:#8a8a8a;--i40:#a0a0a0;--i30:#c0c0c0;--i25:#d0d0d0;
  --i20:#e0e0e0;--i15:#e8e8e8;--i12:#ececec;--i10:#f0f0f0;--i8:#f4f4f4;
  --p10:#ffffff;--p20:#fafafa;
  --accent:#2563eb;
  --t-xs:0.75rem;--t-sm:0.875rem;--t-base:1rem;--t-lg:1.125rem;
  --t-xl:1.25rem;--t-2xl:1.5rem;--t-3xl:1.875rem;--t-4xl:2.25rem;--t-5xl:3rem;
  --s1:4px;--s2:8px;--s3:12px;--s4:16px;--s6:24px;--s12:48px;--s16:64px
}`;

const CSS_UTILITIES = `.v-col{display:flex;flex-direction:column}
.v-row{display:flex;flex-direction:row;flex-wrap:wrap}
.v-grid,.v-each{display:grid}
.cols2{grid-template-columns:repeat(2,1fr)}
.cols3{grid-template-columns:repeat(3,1fr)}
.cols4{grid-template-columns:repeat(4,1fr)}
.cols6{grid-template-columns:repeat(6,1fr)}
.v-each-cols{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
.g1{gap:var(--s1)}.g2{gap:var(--s2)}.g3{gap:var(--s3)}.g4{gap:var(--s4)}
.g6{gap:var(--s6)}.g12{gap:var(--s12)}.g16{gap:var(--s16)}
.jc-start{justify-content:flex-start}.jc-center{justify-content:center}
.jc-end{justify-content:flex-end}.jc-between{justify-content:space-between}
.jc-around{justify-content:space-around}
.ai-start{align-items:flex-start}.ai-center{align-items:center}
.ai-end{align-items:flex-end}.ai-stretch{align-items:stretch}.ai-baseline{align-items:baseline}
.ta-left{text-align:left}.ta-center{text-align:center}.ta-right{text-align:right}
.p1{padding:var(--s1)}.p2{padding:var(--s2)}.p3{padding:var(--s3)}.p4{padding:var(--s4)}
.p6{padding:var(--s6)}.p12{padding:var(--s12)}.p16{padding:var(--s16)}
.py12{padding-top:var(--s12);padding-bottom:var(--s12)}
.mx-auto{margin-left:auto;margin-right:auto}
.w-full{width:100%}.max-w-text{max-width:65ch}
.border-hair{border:1px solid var(--i12)}
.r-sm{border-radius:6px}.r-md{border-radius:8px}.r-lg{border-radius:12px}.r-full{border-radius:9999px}`;

const CSS_ROLES = `[data-tag="h1"]{font-size:var(--t-5xl);line-height:1.05;font-weight:800;letter-spacing:-.04em;color:var(--i100)}
[data-tag="h2"]{font-size:var(--t-3xl);line-height:1.15;font-weight:700;letter-spacing:-.02em;color:var(--i100)}
[data-tag="h3"]{font-size:var(--t-xl);line-height:1.3;font-weight:600;letter-spacing:-.01em;color:var(--i100)}
[data-tag="p"]{font-size:var(--t-base);line-height:1.6;font-weight:400}
[data-tag="span"]{font-size:var(--t-sm);line-height:1.5}
.fw400{font-weight:400}.fw500{font-weight:500}.fw600{font-weight:600}
.fw700{font-weight:700}.fw800{font-weight:800}
.c-i100{color:var(--i100)}.c-i90{color:var(--i90)}.c-i80{color:var(--i80)}
.c-i70{color:var(--i70)}.c-i60{color:var(--i60)}.c-i50{color:var(--i50)}
.c-i40{color:var(--i40)}.c-i30{color:var(--i30)}
.bg-p10{background:var(--p10)}.bg-p20{background:var(--p20)}.bg-i100{background:var(--i100)}
.step-xs{font-size:var(--t-xs);line-height:1.4}
.step-sm{font-size:var(--t-sm);line-height:1.45}
.step-base{font-size:var(--t-base);line-height:1.5}
.step-lg{font-size:var(--t-lg);line-height:1.5}
.step-xl{font-size:var(--t-xl);line-height:1.35}
.step-2xl{font-size:var(--t-2xl);line-height:1.2}
.step-3xl{font-size:var(--t-3xl);line-height:1.1}
.step-4xl{font-size:var(--t-4xl);line-height:1.05}
.mono{font-family:ui-monospace,"SF Mono","Cascadia Code","Menlo",monospace}
.label{font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--i40)}`;

const CSS_NODES = `button,.ssg-btn{display:inline-flex;align-items:center;justify-content:center;
  border:none;cursor:pointer;font-family:inherit;font-size:var(--t-sm);
  padding:var(--s2) var(--s4);border-radius:8px;transition:opacity .15s,transform .15s}
button:hover{opacity:.85;transform:translateY(-1px)}
input{width:100%;border:1px solid var(--i20);border-radius:6px;
  padding:var(--s2) var(--s3);font-size:var(--t-base);background:var(--p10);color:var(--i100);outline:none}
input::placeholder{color:var(--i40)}
.v-media{display:flex;align-items:center;justify-content:center;aspect-ratio:1;
  background:repeating-linear-gradient(45deg,var(--i8),var(--i8) 6px,var(--i10) 6px,var(--i10) 12px);
  border-radius:8px;color:var(--i25);font-weight:700;font-size:var(--t-4xl)}
.v-screen{min-height:60vh}`;

const CSS_EDITORIAL = `.v-root{max-width:1200px;margin:0 auto;padding:var(--s16) var(--s6)}
.v-section{padding:var(--s12) 0}
.v-section:nth-child(even){background:var(--p20)}
.v-card{background:var(--p10);border:1px solid var(--i12);border-radius:12px;
  padding:var(--s4);transition:transform .18s,box-shadow .18s,border-color .18s}
.v-card:hover{transform:translateY(-2px);box-shadow:0 8px 30px rgba(0,0,0,.06);border-color:var(--i20)}
.v-hero{background:radial-gradient(120% 80% at 50% -10%,var(--i8),transparent 60%),var(--p10);
  position:relative;overflow:hidden}
.v-hero::before{content:"";position:absolute;inset:0;
  background-image:radial-gradient(var(--i10) 1px,transparent 1px);background-size:16px 16px;
  opacity:.5;pointer-events:none;
  -webkit-mask-image:radial-gradient(80% 60% at 50% 40%,#000,transparent);
  mask-image:radial-gradient(80% 60% at 50% 40%,#000,transparent)}
.dot-leader{flex:1;border-bottom:1.5px dotted var(--i30);margin:0 var(--s2);align-self:flex-end;margin-bottom:.3em;min-width:24px}
@media(max-width:768px){
  .v-root{padding:var(--s12) var(--s4)}
  .v-row{flex-direction:column}
  .cols2,.cols3,.cols4,.cols6,.v-each-cols{grid-template-columns:1fr}
}`;

const CSS_GRID_OVERLAY = `body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:9999;
  background-image:linear-gradient(to bottom,rgba(37,99,235,.06) 1px,transparent 1px);
  background-size:100% 8px}`;
