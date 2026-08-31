// ============================================================
// AXIOM — the reference demo
// A product studio landing page where every pixel earns its
// place. Demonstrates the full IR substrate: typed data,
// edge wiring, repeater instantiation, role-based semantics,
// and precise alignment (horizontal + vertical).
//
// Studio Ghibli principle: nothing accidental. Every character
// in its right place. Every gap intentional. Every role clear.
// ============================================================

import {
  type App,
  app,
  button,
  type Cell,
  type ChildEntry,
  cell,
  child,
  Dir,
  type EdgeData,
  each,
  edge,
  input,
  list,
  Role,
  rec,
  Slot,
  SpaceRank,
  stack,
  str,
  text,
  tyList,
  tyRec,
  tyStr,
} from './ir';

export function buildAxiom(): App {
  // ── Data model ──
  const featureTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'desc', ty: tyStr },
  ]);

  const pricingTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'tier', ty: tyStr },
    { name: 'price', ty: tyStr },
    { name: 'per', ty: tyStr },
    { name: 'feat', ty: tyStr },
  ]);

  const cells: Cell[] = [
    cell(
      'features',
      tyList(featureTy),
      list(featureTy, [
        rec({
          key: str('f0'),
          name: str('Typed IR'),
          desc: str(
            'Every page is a typed document. Structural errors caught before render.',
          ),
        }),
        rec({
          key: str('f1'),
          name: str('Compile-time fold'),
          desc: str(
            'Intent → IR → Rt → HTML. Pure functions, zero runtime surprises.',
          ),
        }),
        rec({
          key: str('f2'),
          name: str('Edge wiring'),
          desc: str(
            'Data flows through typed edges. Cells bind to nodes. No prop drilling.',
          ),
        }),
        rec({
          key: str('f3'),
          name: str('Role semantics'),
          desc: str(
            'Head, Sub, Body, Note — each role maps to a type scale + HTML tag.',
          ),
        }),
        rec({
          key: str('f4'),
          name: str('Alignment substrate'),
          desc: str(
            'Horizontal + vertical alignment is a first-class IR property, not a CSS guess.',
          ),
        }),
        rec({
          key: str('f5'),
          name: str('SSG export'),
          desc: str(
            'The IR you see IS the code that ships. No framework runtime in the output.',
          ),
        }),
      ]),
    ),
    cell(
      'pricing',
      tyList(pricingTy),
      list(pricingTy, [
        rec({
          key: str('p0'),
          tier: str('Starter'),
          price: str('0'),
          per: str('free'),
          feat: str('5 pages · 1 user · community'),
        }),
        rec({
          key: str('p1'),
          tier: str('Pro'),
          price: str('49'),
          per: str('/mo'),
          feat: str('Unlimited · 5 users · API access'),
        }),
        rec({
          key: str('p2'),
          tier: str('Studio'),
          price: str('199'),
          per: str('/mo'),
          feat: str('Everything · SSO · SLA · support'),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'feat-name', Slot.SText),
    edge({ kind: 1, name: 'desc' }, { kind: 0 }, 'feat-desc', Slot.SText),
    edge({ kind: 1, name: 'tier' }, { kind: 0 }, 'price-tier', Slot.SText),
    edge({ kind: 1, name: 'price' }, { kind: 0 }, 'price-amt', Slot.SText),
    edge({ kind: 1, name: 'per' }, { kind: 0 }, 'price-per', Slot.SText),
    edge({ kind: 1, name: 'feat' }, { kind: 0 }, 'price-feat', Slot.SText),
  ];

  // ── Node tree ──
  const kids: ChildEntry[] = [
    // ═══ HERO ═══
    // Vertical stack, centered, large gap. The hero is a "still frame":
    // title + tagline + CTA + proof, all baseline-aligned.
    child(
      'hero',
      stack(
        'hero',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'hero-title',
            text('hero-title', 'Axiom', {
              step: '5',
              fg: 'ink-100',
              weight: '800',
              align: 'center',
            }),
            'a0',
            { step: '5', fg: 'ink-100', weight: '800', align: 'center' },
            Role.RHead,
          ),
          child(
            'hero-tag',
            text(
              'hero-tag',
              'Type a sentence. Get a page. Every pixel intentional.',
              {
                step: '2',
                fg: 'ink-60',
                align: 'center',
              },
            ),
            'aG',
            { step: '2', fg: 'ink-60', align: 'center' },
            Role.RBody,
          ),
          // CTA row: button + input, horizontally centered, baseline-aligned
          child(
            'hero-cta-row',
            stack(
              'hero-cta-row',
              Dir.DH,
              SpaceRank.Within,
              [
                child(
                  'hero-input',
                  input('hero-input', 'email', 'you@studio.com', {
                    pad: SpaceRank.Within,
                    border: '1px solid var(--ink-20)',
                    radius: '8px',
                  }),
                  'a0',
                  {
                    pad: SpaceRank.Within,
                    border: '1px solid var(--ink-20)',
                    radius: '8px',
                  },
                ),
                child(
                  'hero-cta',
                  button(
                    'hero-cta',
                    'Start Building',
                    {
                      kind: 0,
                      cell: 'cta',
                      to: str('clicked'),
                    },
                    {
                      bg: 'ink-100',
                      fg: 'paper-10',
                      pad: SpaceRank.Within,
                      radius: '8px',
                      weight: '600',
                    },
                  ),
                  'aG',
                  {
                    bg: 'ink-100',
                    fg: 'paper-10',
                    pad: SpaceRank.Within,
                    radius: '8px',
                    weight: '600',
                  },
                ),
              ],
              { pad: SpaceRank.Inline, align: 'center' },
            ),
            'aV',
            { pad: SpaceRank.Inline, align: 'center' },
          ),
          // Proof stats: horizontal, between, mono
          child(
            'hero-proof',
            text(
              'hero-proof',
              '50ms generation · 10,000 pages · 99.9% uptime · zero runtime',
              {
                step: 'mono0',
                fg: 'ink-40',
                align: 'center',
              },
            ),
            'bC',
            { step: 'mono0', fg: 'ink-40', align: 'center' },
            Role.RNote,
          ),
        ],
        { pad: SpaceRank.Sections, align: 'center' },
      ),
      'a0',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    // ═══ FEATURES ═══
    child(
      'features-section',
      stack(
        'features-section',
        Dir.DV,
        SpaceRank.Between,
        [
          // Section label: editorial flag, tracked uppercase
          child(
            'feat-label',
            text('feat-label', 'Features', {
              step: '0',
              fg: 'ink-40',
              weight: '600',
              align: 'center',
              label: true,
            }),
            'a0',
            {
              step: '0',
              fg: 'ink-40',
              weight: '600',
              align: 'center',
              label: true,
            },
            Role.RNote,
          ),
          // Section heading
          child(
            'feat-head',
            text('feat-head', 'Everything you need to ship with intent', {
              step: '3',
              fg: 'ink-100',
              weight: '700',
              align: 'center',
            }),
            'aG',
            { step: '3', fg: 'ink-100', weight: '700', align: 'center' },
            Role.RSub,
          ),
          // Feature grid: 3 columns, each card is a vertical stack
          child(
            'feat-grid',
            each(
              'feat-grid',
              'features',
              [
                child(
                  'feat-card',
                  stack(
                    'feat-card',
                    Dir.DV,
                    SpaceRank.Within,
                    [
                      child(
                        'feat-name',
                        text('feat-name', '', {
                          step: '1',
                          fg: 'ink-100',
                          weight: '700',
                        }),
                        'a0',
                        { step: '1', fg: 'ink-100', weight: '700' },
                      ),
                      child(
                        'feat-desc',
                        text('feat-desc', '', {
                          step: '0',
                          fg: 'ink-50',
                        }),
                        'aG',
                        { step: '0', fg: 'ink-50' },
                        Role.RBody,
                      ),
                    ],
                    {
                      pad: SpaceRank.Within,
                      border: '1px solid var(--ink-10)',
                      radius: '12px',
                    },
                  ),
                  'a0',
                  {
                    pad: SpaceRank.Within,
                    border: '1px solid var(--ink-10)',
                    radius: '12px',
                  },
                  Role.RItem,
                ),
              ],
              { pad: SpaceRank.Between },
            ),
            'aV',
            { pad: SpaceRank.Between },
          ),
        ],
        { pad: SpaceRank.Page },
      ),
      'aV',
      { pad: SpaceRank.Page },
    ),

    // ═══ PRICING ═══
    child(
      'pricing-section',
      stack(
        'pricing-section',
        Dir.DV,
        SpaceRank.Between,
        [
          child(
            'price-label',
            text('price-label', 'Pricing', {
              step: '0',
              fg: 'ink-40',
              weight: '600',
              align: 'center',
              label: true,
            }),
            'a0',
            {
              step: '0',
              fg: 'ink-40',
              weight: '600',
              align: 'center',
              label: true,
            },
            Role.RNote,
          ),
          child(
            'price-head',
            text('price-head', 'Simple, transparent pricing', {
              step: '3',
              fg: 'ink-100',
              weight: '700',
              align: 'center',
            }),
            'aG',
            { step: '3', fg: 'ink-100', weight: '700', align: 'center' },
            Role.RSub,
          ),
          // Pricing cards: horizontal on desktop, each card is a column
          child(
            'price-grid',
            each(
              'price-grid',
              'pricing',
              [
                child(
                  'price-card',
                  stack(
                    'price-card',
                    Dir.DV,
                    SpaceRank.Within,
                    [
                      child(
                        'price-tier',
                        text('price-tier', '', {
                          step: '1',
                          fg: 'ink-100',
                          weight: '700',
                        }),
                        'a0',
                        { step: '1', fg: 'ink-100', weight: '700' },
                      ),
                      // Price row: amount + per, baseline-aligned
                      child(
                        'price-row',
                        stack(
                          'price-row',
                          Dir.DH,
                          SpaceRank.Inline,
                          [
                            child(
                              'price-amt',
                              text('price-amt', '', {
                                step: '4',
                                fg: 'ink-100',
                                weight: '800',
                              }),
                              'a0',
                              { step: '4', fg: 'ink-100', weight: '800' },
                            ),
                            child(
                              'price-per',
                              text('price-per', '', {
                                step: '0',
                                fg: 'ink-40',
                              }),
                              'aG',
                              { step: '0', fg: 'ink-40' },
                              Role.RNote,
                            ),
                          ],
                          {},
                        ),
                        'aG',
                        {},
                      ),
                      child(
                        'price-feat',
                        text('price-feat', '', {
                          step: '0',
                          fg: 'ink-50',
                        }),
                        'aV',
                        { step: '0', fg: 'ink-50' },
                        Role.RBody,
                      ),
                    ],
                    {
                      pad: SpaceRank.GroupPad,
                      border: '1px solid var(--ink-10)',
                      radius: '12px',
                    },
                  ),
                  'a0',
                  {
                    pad: SpaceRank.GroupPad,
                    border: '1px solid var(--ink-10)',
                    radius: '12px',
                  },
                  Role.RItem,
                ),
              ],
              { pad: SpaceRank.Between },
            ),
            'aV',
            { pad: SpaceRank.Between },
          ),
        ],
        { pad: SpaceRank.Page },
      ),
      'bD',
      { pad: SpaceRank.Page },
    ),

    // ═══ CTA ═══
    child(
      'cta-section',
      stack(
        'cta-section',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'cta-head',
            text('cta-head', 'Ready to build with intent?', {
              step: '3',
              fg: 'ink-100',
              weight: '700',
              align: 'center',
            }),
            'a0',
            { step: '3', fg: 'ink-100', weight: '700', align: 'center' },
            Role.RSub,
          ),
          child(
            'cta-sub',
            text(
              'cta-sub',
              'No templates. No drag-and-drop. No runtime surprises.',
              {
                step: '0',
                fg: 'ink-50',
                align: 'center',
              },
            ),
            'aG',
            { step: '0', fg: 'ink-50', align: 'center' },
            Role.RBody,
          ),
          child(
            'cta-btn',
            button(
              'cta-btn',
              'Get Started',
              {
                kind: 0,
                cell: 'signup',
                to: str('clicked'),
              },
              {
                bg: 'ink-100',
                fg: 'paper-10',
                pad: SpaceRank.Within,
                radius: '8px',
                weight: '600',
              },
            ),
            'aV',
            {
              bg: 'ink-100',
              fg: 'paper-10',
              pad: SpaceRank.Within,
              radius: '8px',
              weight: '600',
            },
          ),
        ],
        { pad: SpaceRank.Sections, align: 'center' },
      ),
      'bD',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    // ═══ FOOTER ═══
    child(
      'footer',
      text('footer', '© 2025 Axiom · Built with Valoric · Intent → IR → page', {
        step: 'mono0',
        fg: 'ink-30',
        align: 'center',
      }),
      'nb',
      { step: 'mono0', fg: 'ink-30', align: 'center' },
      Role.RNote,
    ),
  ];

  const root = stack('site', Dir.DV, SpaceRank.Between, kids, {
    bg: 'paper-10',
    measure: 'text',
  });

  return app(cells, edges, root);
}
