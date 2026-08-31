// ============================================================
// VALORIC DEMOS — hand-crafted showcase apps
// Pre-built, impressive demo pages for B2B sales.
// ============================================================

import { buildAxiom } from './axiom';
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

export interface DemoConfig {
  id: string;
  name: string;
  archetype: string;
  description: string;
  intent: string;
  build: () => App;
}

// ---- helper: make a section wrapper ----
function section(
  id: string,
  gap: SpaceRank,
  kids: ChildEntry[],
  pad: SpaceRank = SpaceRank.Page,
): ChildEntry {
  return child(id, stack(id, Dir.DV, gap, kids, { pad }), 'a0', { pad });
}

// ---- PULSE — SaaS landing ----
function buildPulse(): App {
  const featTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'desc', ty: tyStr },
  ]);
  const priceTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'tier', ty: tyStr },
    { name: 'price', ty: tyStr },
    { name: 'per', ty: tyStr },
    { name: 'feat', ty: tyStr },
  ]);

  const cells: Cell[] = [
    cell(
      'features',
      tyList(featTy),
      list(featTy, [
        rec({
          key: str('f0'),
          name: str('Typed IR'),
          desc: str(
            'Every page is a typed document. Structural errors caught before render.',
          ),
        }),
        rec({
          key: str('f1'),
          name: str('One-page deploy'),
          desc: str('Push to edge in one command. No config, no build step.'),
        }),
        rec({
          key: str('f2'),
          name: str('BYOK Keys'),
          desc: str('Bring your own keys. Your data stays in your infra.'),
        }),
        rec({
          key: str('f3'),
          name: str('Edge Runtime'),
          desc: str('Sub-50ms generation at the edge. No origin roundtrip.'),
        }),
        rec({
          key: str('f4'),
          name: str('Version History'),
          desc: str('Every generation is versioned. Diff, revert, branch.'),
        }),
        rec({
          key: str('f5'),
          name: str('Team Collab'),
          desc: str(
            'Multiplayer editing. See changes live, resolve conflicts.',
          ),
        }),
      ]),
    ),
    cell(
      'pricing',
      tyList(priceTy),
      list(priceTy, [
        rec({
          key: str('p0'),
          tier: str('Starter'),
          price: str('0'),
          per: str('free'),
          feat: str('5 pages, 1 user, community'),
        }),
        rec({
          key: str('p1'),
          tier: str('Pro'),
          price: str('49'),
          per: str('/mo'),
          feat: str('Unlimited pages, 5 users, API'),
        }),
        rec({
          key: str('p2'),
          tier: str('Enterprise'),
          price: str('199'),
          per: str('/mo'),
          feat: str('Unlimited everything, SSO, SLA'),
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

  const kids: ChildEntry[] = [
    // Hero
    child(
      'hero',
      stack(
        'hero',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'hero-title',
            text('hero-title', 'Pulse', {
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
            text('hero-tag', 'Type a sentence. Get a page.', {
              step: '2',
              fg: 'ink-60',
              align: 'center',
            }),
            'aG',
            { step: '2', fg: 'ink-60', align: 'center' },
            Role.RBody,
          ),
          child(
            'hero-cta',
            button(
              'hero-cta',
              'Start Building',
              { kind: 0, cell: 'cta', to: str('clicked') },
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
          child(
            'hero-stats',
            text(
              'hero-stats',
              '50ms generation . 10,000 pages . 99.9% uptime',
              { step: 'mono0', fg: 'ink-40', align: 'center' },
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

    // Features
    section('features-section', SpaceRank.Between, [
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
      child(
        'feat-head',
        text('feat-head', 'Everything you need to ship fast', {
          step: '3',
          fg: 'ink-100',
          weight: '700',
          align: 'center',
        }),
        'aG',
        { step: '3', fg: 'ink-100', weight: '700', align: 'center' },
        Role.RSub,
      ),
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
                    text('feat-desc', '', { step: '0', fg: 'ink-50' }),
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
    ]),

    // Pricing
    section('pricing-section', SpaceRank.Between, [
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
                  child(
                    'price-amt',
                    text('price-amt', '', {
                      step: '4',
                      fg: 'ink-100',
                      weight: '800',
                    }),
                    'aG',
                    { step: '4', fg: 'ink-100', weight: '800' },
                  ),
                  child(
                    'price-per',
                    text('price-per', '', { step: '0', fg: 'ink-40' }),
                    'aV',
                    { step: '0', fg: 'ink-40' },
                    Role.RNote,
                  ),
                  child(
                    'price-feat',
                    text('price-feat', '', { step: '0', fg: 'ink-50' }),
                    'bD',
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
    ]),

    // CTA
    child(
      'cta-section',
      stack(
        'cta-section',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'cta-head',
            text('cta-head', 'Ready to build?', {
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
              'Enter your email to get started. No credit card.',
              { step: '0', fg: 'ink-50', align: 'center' },
            ),
            'aG',
            { step: '0', fg: 'ink-50', align: 'center' },
            Role.RBody,
          ),
          child(
            'cta-input',
            input('cta-input', 'email', 'you@company.com', {
              pad: SpaceRank.Within,
              border: '1px solid var(--ink-20)',
              radius: '8px',
            }),
            'aV',
            {
              pad: SpaceRank.Within,
              border: '1px solid var(--ink-20)',
              radius: '8px',
            },
          ),
          child(
            'cta-btn',
            button(
              'cta-btn',
              'Get Early Access',
              { kind: 0, cell: 'signup', to: str('clicked') },
              {
                bg: 'ink-100',
                fg: 'paper-10',
                pad: SpaceRank.Within,
                radius: '8px',
                weight: '600',
              },
            ),
            'bC',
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

    // Footer
    child(
      'footer',
      text('footer', '(c) 2025 Pulse - Built with Valoric', {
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

// ---- MARIO'S — Restaurant ----
function buildMarios(): App {
  const menuTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'price', ty: tyStr },
    { name: 'desc', ty: tyStr },
  ]);

  const cells: Cell[] = [
    cell(
      'menu',
      tyList(menuTy),
      list(menuTy, [
        rec({
          key: str('m0'),
          name: str('Burrata'),
          price: str('14'),
          desc: str('Creamy burrata, heirloom tomatoes, basil oil'),
        }),
        rec({
          key: str('m1'),
          name: str('Bruschetta'),
          price: str('11'),
          desc: str('Grilled bread, garlic, tomato, basil'),
        }),
        rec({
          key: str('m2'),
          name: str('Calamari'),
          price: str('12'),
          desc: str('Crispy fried, lemon aioli, marinara'),
        }),
        rec({
          key: str('m3'),
          name: str('Margherita'),
          price: str('16'),
          desc: str('San Marzano, fresh mozzarella, basil'),
        }),
        rec({
          key: str('m4'),
          name: str('Diavola'),
          price: str('18'),
          desc: str('Spicy salame, chili oil, honey drizzle'),
        }),
        rec({
          key: str('m5'),
          name: str('Quattro Formaggi'),
          price: str('19'),
          desc: str('Mozzarella, gorgonzola, parm, fontina'),
        }),
        rec({
          key: str('m6'),
          name: str('Carbonara'),
          price: str('22'),
          desc: str('Guanciale, egg, pecorino, black pepper'),
        }),
        rec({
          key: str('m7'),
          name: str('Cacio e Pepe'),
          price: str('19'),
          desc: str('Pecorino romano, tellicherry pepper'),
        }),
        rec({
          key: str('m8'),
          name: str('Bistecca'),
          price: str('38'),
          desc: str('12oz ribeye, rosemary butter, seasonal veg'),
        }),
        rec({
          key: str('m9'),
          name: str('Branzino'),
          price: str('34'),
          desc: str('Whole roasted, lemon caper, olive oil'),
        }),
        rec({
          key: str('m10'),
          name: str('Tiramisu'),
          price: str('11'),
          desc: str('Espresso-soaked, mascarpone, cocoa'),
        }),
        rec({
          key: str('m11'),
          name: str('Panna Cotta'),
          price: str('10'),
          desc: str('Vanilla bean, berry compote'),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'm-name', Slot.SText),
    edge({ kind: 1, name: 'price' }, { kind: 0 }, 'm-price', Slot.SText),
    edge({ kind: 1, name: 'desc' }, { kind: 0 }, 'm-desc', Slot.SText),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      stack(
        'hero',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'hero-title',
            text('hero-title', 'Marios', {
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
            text('hero-tag', 'Wood-fired Italian - Est. 1987', {
              step: '1',
              fg: 'ink-50',
              align: 'center',
            }),
            'aG',
            { step: '1', fg: 'ink-50', align: 'center' },
            Role.RBody,
          ),
          child(
            'hero-hours',
            text('hero-hours', 'Open Daily - 11am to 11pm - 123 Pasta Lane', {
              step: 'mono0',
              fg: 'ink-40',
              align: 'center',
            }),
            'aV',
            { step: 'mono0', fg: 'ink-40', align: 'center' },
            Role.RNote,
          ),
        ],
        { pad: SpaceRank.Sections, align: 'center' },
      ),
      'a0',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    section('menu-section', SpaceRank.Between, [
      child(
        'menu-label',
        text('menu-label', 'Menu', {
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
        'menu-head',
        text('menu-head', 'From our kitchen to your table', {
          step: '3',
          fg: 'ink-100',
          weight: '700',
          align: 'center',
        }),
        'aG',
        { step: '3', fg: 'ink-100', weight: '700', align: 'center' },
        Role.RSub,
      ),
      child(
        'menu-list',
        each(
          'menu-list',
          'menu',
          [
            child(
              'menu-row',
              stack(
                'menu-row',
                Dir.DV,
                SpaceRank.Micro,
                [
                  child(
                    'menu-top',
                    stack('menu-top', Dir.DH, SpaceRank.Between, [
                      child(
                        'm-name',
                        text('m-name', '', {
                          step: '1',
                          fg: 'ink-100',
                          weight: '700',
                        }),
                        'a0',
                        { step: '1', fg: 'ink-100', weight: '700' },
                      ),
                      child(
                        'm-dots',
                        text('m-dots', ' . . . . . .', {
                          step: '0',
                          fg: 'ink-20',
                        }),
                        'aG',
                        { step: '0', fg: 'ink-20' },
                      ),
                      child(
                        'm-price',
                        text('m-price', '', {
                          step: '1',
                          fg: 'ink-70',
                          weight: '600',
                        }),
                        'aV',
                        { step: '1', fg: 'ink-70', weight: '600' },
                      ),
                    ]),
                    'a0',
                  ),
                  child(
                    'm-desc',
                    text('m-desc', '', { step: '0', fg: 'ink-50' }),
                    'aG',
                    { step: '0', fg: 'ink-50' },
                    Role.RNote,
                  ),
                ],
                {
                  pad: SpaceRank.Within,
                  border: '1px solid var(--ink-10)',
                  radius: '8px',
                },
              ),
              'a0',
              {
                pad: SpaceRank.Within,
                border: '1px solid var(--ink-10)',
                radius: '8px',
              },
              Role.RItem,
            ),
          ],
          { pad: SpaceRank.Between },
        ),
        'aV',
        { pad: SpaceRank.Between },
      ),
    ]),

    child(
      'res-section',
      stack(
        'res-section',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'res-head',
            text('res-head', 'Reserve a table', {
              step: '2',
              fg: 'ink-100',
              weight: '700',
              align: 'center',
            }),
            'a0',
            { step: '2', fg: 'ink-100', weight: '700', align: 'center' },
            Role.RSub,
          ),
          child(
            'res-btn',
            button(
              'res-btn',
              'Book Now',
              { kind: 0, cell: 'res', to: str('clicked') },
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
        { pad: SpaceRank.Sections, align: 'center' },
      ),
      'bD',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    child(
      'footer',
      text('footer', 'marios@kitchen.com - (555) 234-5678 - 123 Pasta Lane', {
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

// ---- GOODS — E-commerce ----
function buildGoods(): App {
  const prodTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'price', ty: tyStr },
    { name: 'tag', ty: tyStr },
  ]);

  const cells: Cell[] = [
    cell(
      'products',
      tyList(prodTy),
      list(prodTy, [
        rec({
          key: str('p0'),
          name: str('Classic Tee'),
          price: str('29'),
          tag: str('Bestseller'),
        }),
        rec({
          key: str('p1'),
          name: str('Heavy Hoodie'),
          price: str('59'),
          tag: str('New'),
        }),
        rec({
          key: str('p2'),
          name: str('Dad Cap'),
          price: str('24'),
          tag: str(''),
        }),
        rec({
          key: str('p3'),
          name: str('Sticker Pack'),
          price: str('12'),
          tag: str('Popular'),
        }),
        rec({
          key: str('p4'),
          name: str('Art Print'),
          price: str('35'),
          tag: str('Limited'),
        }),
        rec({
          key: str('p5'),
          name: str('Ceramic Mug'),
          price: str('16'),
          tag: str(''),
        }),
        rec({
          key: str('p6'),
          name: str('Tote Bag'),
          price: str('22'),
          tag: str(''),
        }),
        rec({
          key: str('p7'),
          name: str('Enamel Pin'),
          price: str('8'),
          tag: str('New'),
        }),
        rec({
          key: str('p8'),
          name: str('Journal'),
          price: str('18'),
          tag: str(''),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'card-name', Slot.SText),
    edge({ kind: 1, name: 'price' }, { kind: 0 }, 'card-price', Slot.SText),
    edge({ kind: 1, name: 'tag' }, { kind: 0 }, 'card-tag', Slot.SText),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      stack(
        'hero',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'hero-title',
            text('hero-title', 'Goods', {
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
            text('hero-tag', 'Curated essentials for everyday life', {
              step: '1',
              fg: 'ink-50',
              align: 'center',
            }),
            'aG',
            { step: '1', fg: 'ink-50', align: 'center' },
            Role.RBody,
          ),
          child(
            'hero-ship',
            text('hero-ship', 'Free shipping on orders over $50', {
              step: 'mono0',
              fg: 'ink-40',
              align: 'center',
            }),
            'aV',
            { step: 'mono0', fg: 'ink-40', align: 'center' },
            Role.RNote,
          ),
        ],
        { pad: SpaceRank.Sections, align: 'center' },
      ),
      'a0',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    section('shop-section', SpaceRank.Between, [
      child(
        'shop-label',
        text('shop-label', 'Shop', {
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
        'shop-head',
        text('shop-head', "This season's collection", {
          step: '3',
          fg: 'ink-100',
          weight: '700',
          align: 'center',
        }),
        'aG',
        { step: '3', fg: 'ink-100', weight: '700', align: 'center' },
        Role.RSub,
      ),
      child(
        'shop-grid',
        each(
          'shop-grid',
          'products',
          [
            child(
              'prod-card',
              stack(
                'prod-card',
                Dir.DV,
                SpaceRank.Within,
                [
                  child(
                    'card-img',
                    text('card-img', '', {
                      step: '5',
                      fg: 'ink-15',
                      align: 'center',
                      media: true,
                    }),
                    'a0',
                    { step: '5', fg: 'ink-15', align: 'center', media: true },
                  ),
                  child(
                    'card-name',
                    text('card-name', '', {
                      step: '1',
                      fg: 'ink-90',
                      weight: '600',
                    }),
                    'aG',
                    { step: '1', fg: 'ink-90', weight: '600' },
                  ),
                  child(
                    'card-price',
                    text('card-price', '', { step: '0', fg: 'ink-60' }),
                    'aV',
                    { step: '0', fg: 'ink-60' },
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
    ]),

    child(
      'nl-section',
      stack(
        'nl-section',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'nl-head',
            text('nl-head', 'Stay in the loop', {
              step: '2',
              fg: 'ink-100',
              weight: '700',
              align: 'center',
            }),
            'a0',
            { step: '2', fg: 'ink-100', weight: '700', align: 'center' },
            Role.RSub,
          ),
          child(
            'nl-sub',
            text('nl-sub', 'New drops, restocks, and exclusive offers.', {
              step: '0',
              fg: 'ink-50',
              align: 'center',
            }),
            'aG',
            { step: '0', fg: 'ink-50', align: 'center' },
            Role.RBody,
          ),
          child(
            'nl-input',
            input('nl-input', 'email', 'you@email.com', {
              pad: SpaceRank.Within,
              border: '1px solid var(--ink-20)',
              radius: '8px',
            }),
            'aV',
            {
              pad: SpaceRank.Within,
              border: '1px solid var(--ink-20)',
              radius: '8px',
            },
          ),
          child(
            'nl-btn',
            button(
              'nl-btn',
              'Subscribe',
              { kind: 0, cell: 'nl', to: str('clicked') },
              {
                bg: 'ink-100',
                fg: 'paper-10',
                pad: SpaceRank.Within,
                radius: '8px',
                weight: '600',
              },
            ),
            'bC',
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

    child(
      'footer',
      text('footer', '(c) 2025 Goods - hello@goods.co', {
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

// ---- STUDIO NORTH — Portfolio ----
function buildStudioNorth(): App {
  const projTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'title', ty: tyStr },
    { name: 'year', ty: tyStr },
    { name: 'area', ty: tyStr },
  ]);

  const cells: Cell[] = [
    cell(
      'projects',
      tyList(projTy),
      list(projTy, [
        rec({
          key: str('p0'),
          title: str('Northwind Brand'),
          year: str('2025'),
          area: str('Brand Identity'),
        }),
        rec({
          key: str('p1'),
          title: str('Atlas Dashboard'),
          year: str('2024'),
          area: str('Web Application'),
        }),
        rec({
          key: str('p2'),
          title: str('Field Notes 12'),
          year: str('2024'),
          area: str('Editorial Design'),
        }),
        rec({
          key: str('p3'),
          title: str('Kinetic Type'),
          year: str('2024'),
          area: str('Motion Design'),
        }),
        rec({
          key: str('p4'),
          title: str('Meridian App'),
          year: str('2023'),
          area: str('Product Design'),
        }),
        rec({
          key: str('p5'),
          title: str('Volume Magazine'),
          year: str('2023'),
          area: str('Art Direction'),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'title' }, { kind: 0 }, 'proj-title', Slot.SText),
    edge({ kind: 1, name: 'year' }, { kind: 0 }, 'proj-year', Slot.SText),
    edge({ kind: 1, name: 'area' }, { kind: 0 }, 'proj-area', Slot.SText),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      stack(
        'hero',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'hero-title',
            text('hero-title', 'Studio North', {
              step: '5',
              fg: 'ink-100',
              weight: '800',
            }),
            'a0',
            { step: '5', fg: 'ink-100', weight: '800' },
            Role.RHead,
          ),
          child(
            'hero-tag',
            text('hero-tag', 'Design and software, made in one place.', {
              step: '1',
              fg: 'ink-60',
            }),
            'aG',
            { step: '1', fg: 'ink-60' },
            Role.RBody,
          ),
          child(
            'hero-status',
            text('hero-status', 'Available for projects Q2 2026', {
              step: 'mono0',
              fg: 'ink-40',
            }),
            'aV',
            { step: 'mono0', fg: 'ink-40' },
            Role.RNote,
          ),
        ],
        { pad: SpaceRank.Sections },
      ),
      'a0',
      { pad: SpaceRank.Sections },
    ),

    section('proj-section', SpaceRank.Between, [
      child(
        'proj-label',
        text('proj-label', 'Selected Work', {
          step: '0',
          fg: 'ink-40',
          weight: '600',
          label: true,
        }),
        'a0',
        { step: '0', fg: 'ink-40', weight: '600', label: true },
        Role.RNote,
      ),
      child(
        'proj-list',
        each(
          'proj-list',
          'projects',
          [
            child(
              'proj-row',
              stack(
                'proj-row',
                Dir.DH,
                SpaceRank.Between,
                [
                  child(
                    'proj-left',
                    stack('proj-left', Dir.DV, SpaceRank.Micro, [
                      child(
                        'proj-title',
                        text('proj-title', '', {
                          step: '2',
                          fg: 'ink-100',
                          weight: '700',
                        }),
                        'a0',
                        { step: '2', fg: 'ink-100', weight: '700' },
                      ),
                      child(
                        'proj-area',
                        text('proj-area', '', { step: 'mono0', fg: 'ink-50' }),
                        'aG',
                        { step: 'mono0', fg: 'ink-50' },
                        Role.RNote,
                      ),
                    ]),
                    'a0',
                  ),
                  child(
                    'proj-year',
                    text('proj-year', '', { step: 'mono0', fg: 'ink-40' }),
                    'aV',
                    { step: 'mono0', fg: 'ink-40' },
                    Role.RNote,
                  ),
                ],
                {
                  pad: SpaceRank.Within,
                  border: '1px solid var(--ink-10)',
                  radius: '8px',
                },
              ),
              'a0',
              {
                pad: SpaceRank.Within,
                border: '1px solid var(--ink-10)',
                radius: '8px',
              },
              Role.RItem,
            ),
          ],
          { pad: SpaceRank.Within },
        ),
        'aV',
        { pad: SpaceRank.Within },
      ),
    ]),

    child(
      'svc-section',
      stack(
        'svc-section',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'svc-head',
            text('svc-head', 'What we do', {
              step: '2',
              fg: 'ink-100',
              weight: '700',
            }),
            'a0',
            { step: '2', fg: 'ink-100', weight: '700' },
            Role.RSub,
          ),
          child(
            'svc-list',
            stack(
              'svc-list',
              Dir.DH,
              SpaceRank.Between,
              [
                child(
                  'svc-1',
                  text('svc-1', 'Brand Identity', {
                    step: '1',
                    fg: 'ink-70',
                    weight: '600',
                  }),
                  'a0',
                  { step: '1', fg: 'ink-70', weight: '600' },
                ),
                child(
                  'svc-2',
                  text('svc-2', 'Web Applications', {
                    step: '1',
                    fg: 'ink-70',
                    weight: '600',
                  }),
                  'aG',
                  { step: '1', fg: 'ink-70', weight: '600' },
                ),
                child(
                  'svc-3',
                  text('svc-3', 'Editorial Design', {
                    step: '1',
                    fg: 'ink-70',
                    weight: '600',
                  }),
                  'aV',
                  { step: '1', fg: 'ink-70', weight: '600' },
                ),
                child(
                  'svc-4',
                  text('svc-4', 'Motion and 3D', {
                    step: '1',
                    fg: 'ink-70',
                    weight: '600',
                  }),
                  'bD',
                  { step: '1', fg: 'ink-70', weight: '600' },
                ),
              ],
              { pad: SpaceRank.Within },
            ),
            'aG',
            { pad: SpaceRank.Within },
          ),
        ],
        { pad: SpaceRank.Sections },
      ),
      'bC',
      { pad: SpaceRank.Sections },
    ),

    child(
      'contact-section',
      stack(
        'contact-section',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'ct-head',
            text('ct-head', "Let's work together", {
              step: '2',
              fg: 'ink-100',
              weight: '700',
              align: 'center',
            }),
            'a0',
            { step: '2', fg: 'ink-100', weight: '700', align: 'center' },
            Role.RSub,
          ),
          child(
            'ct-btn',
            button(
              'ct-btn',
              'Start a Project',
              { kind: 0, cell: 'contact', to: str('clicked') },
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
          child(
            'ct-email',
            text('ct-email', 'hello@studionorth.co', {
              step: 'mono0',
              fg: 'ink-40',
              align: 'center',
            }),
            'aV',
            { step: 'mono0', fg: 'ink-40', align: 'center' },
            Role.RNote,
          ),
        ],
        { pad: SpaceRank.Sections, align: 'center' },
      ),
      'bD',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    child(
      'footer',
      text('footer', '(c) 2025 Studio North', {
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

// ---- MERGE 2025 — Event ----
function buildMerge(): App {
  const spkTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'role', ty: tyStr },
    { name: 'talk', ty: tyStr },
  ]);

  const cells: Cell[] = [
    cell(
      'speakers',
      tyList(spkTy),
      list(spkTy, [
        rec({
          key: str('s0'),
          name: str('Dr. Sarah Chen'),
          role: str('CTO, Meridian Labs'),
          talk: str('The Future of Typed Systems'),
        }),
        rec({
          key: str('s1'),
          name: str('Alex Rivera'),
          role: str('Founder, Northwind'),
          talk: str('Building for the Long Term'),
        }),
        rec({
          key: str('s2'),
          name: str('Maya Patel'),
          role: str('Principal Eng, Scale'),
          talk: str('Edge Computing at Scale'),
        }),
        rec({
          key: str('s3'),
          name: str('James Okonkwo'),
          role: str('Design Lead, Studio'),
          talk: str('Designing with Constraints'),
        }),
        rec({
          key: str('s4'),
          name: str('Lin Zhang'),
          role: str('VP Eng, Platform'),
          talk: str('Zero to Million Users'),
        }),
        rec({
          key: str('s5'),
          name: str('Eva Muller'),
          role: str('Research Director'),
          talk: str('AI-Assisted Development'),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'spk-name', Slot.SText),
    edge({ kind: 1, name: 'role' }, { kind: 0 }, 'spk-role', Slot.SText),
    edge({ kind: 1, name: 'talk' }, { kind: 0 }, 'spk-talk', Slot.SText),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      stack(
        'hero',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'hero-title',
            text('hero-title', 'Merge 2025', {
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
            text('hero-tag', 'The conference for builders who ship', {
              step: '1',
              fg: 'ink-50',
              align: 'center',
            }),
            'aG',
            { step: '1', fg: 'ink-50', align: 'center' },
            Role.RBody,
          ),
          child(
            'hero-meta',
            text('hero-meta', 'Mar 15-17 - San Francisco - 500 attendees', {
              step: 'mono0',
              fg: 'ink-40',
              align: 'center',
            }),
            'aV',
            { step: 'mono0', fg: 'ink-40', align: 'center' },
            Role.RNote,
          ),
          child(
            'hero-cta',
            button(
              'hero-cta',
              'Register Now - $299',
              { kind: 0, cell: 'reg', to: str('clicked') },
              {
                bg: 'ink-100',
                fg: 'paper-10',
                pad: SpaceRank.Within,
                radius: '8px',
                weight: '600',
              },
            ),
            'bC',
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
      'a0',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    section('spk-section', SpaceRank.Between, [
      child(
        'spk-label',
        text('spk-label', 'Speakers', {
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
        'spk-head',
        text('spk-head', 'Learn from the best', {
          step: '3',
          fg: 'ink-100',
          weight: '700',
          align: 'center',
        }),
        'aG',
        { step: '3', fg: 'ink-100', weight: '700', align: 'center' },
        Role.RSub,
      ),
      child(
        'spk-grid',
        each(
          'spk-grid',
          'speakers',
          [
            child(
              'spk-card',
              stack(
                'spk-card',
                Dir.DV,
                SpaceRank.Within,
                [
                  child(
                    'spk-name',
                    text('spk-name', '', {
                      step: '1',
                      fg: 'ink-100',
                      weight: '700',
                    }),
                    'a0',
                    { step: '1', fg: 'ink-100', weight: '700' },
                  ),
                  child(
                    'spk-role',
                    text('spk-role', '', { step: 'mono0', fg: 'ink-50' }),
                    'aG',
                    { step: 'mono0', fg: 'ink-50' },
                    Role.RNote,
                  ),
                  child(
                    'spk-talk',
                    text('spk-talk', '', { step: '0', fg: 'ink-60' }),
                    'aV',
                    { step: '0', fg: 'ink-60' },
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
    ]),

    child(
      'sched-section',
      stack(
        'sched-section',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'sched-head',
            text('sched-head', 'Three days of talks, workshops, networking', {
              step: '2',
              fg: 'ink-100',
              weight: '700',
              align: 'center',
            }),
            'a0',
            { step: '2', fg: 'ink-100', weight: '700', align: 'center' },
            Role.RSub,
          ),
          child(
            'sched-sub',
            text('sched-sub', 'Full schedule announced February 1', {
              step: '0',
              fg: 'ink-50',
              align: 'center',
            }),
            'aG',
            { step: '0', fg: 'ink-50', align: 'center' },
            Role.RBody,
          ),
        ],
        { pad: SpaceRank.Sections, align: 'center' },
      ),
      'bC',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    child(
      'footer',
      text('footer', 'mergeconf.io - @mergeconf - #merge2025', {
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

// ---- MOVE — Fitness ----
function buildMove(): App {
  const clsTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'time', ty: tyStr },
    { name: 'inst', ty: tyStr },
  ]);

  const cells: Cell[] = [
    cell(
      'classes',
      tyList(clsTy),
      list(clsTy, [
        rec({
          key: str('c0'),
          name: str('Vinyasa Flow'),
          time: str('Mon 6:00 AM'),
          inst: str('Sarah K.'),
        }),
        rec({
          key: str('c1'),
          name: str('HIIT Express'),
          time: str('Mon 7:30 AM'),
          inst: str('Mike R.'),
        }),
        rec({
          key: str('c2'),
          name: str('Power Yoga'),
          time: str('Tue 9:00 AM'),
          inst: str('Lena P.'),
        }),
        rec({
          key: str('c3'),
          name: str('Strength'),
          time: str('Wed 6:00 AM'),
          inst: str('James T.'),
        }),
        rec({
          key: str('c4'),
          name: str('Pilates Mat'),
          time: str('Wed 10:30 AM'),
          inst: str('Ana M.'),
        }),
        rec({
          key: str('c5'),
          name: str('Boxing'),
          time: str('Thu 7:00 AM'),
          inst: str('Devon L.'),
        }),
        rec({
          key: str('c6'),
          name: str('Spin Cycle'),
          time: str('Fri 6:30 AM'),
          inst: str('Chris B.'),
        }),
        rec({
          key: str('c7'),
          name: str('Restorative'),
          time: str('Sat 10:00 AM'),
          inst: str('Lena P.'),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'cls-name', Slot.SText),
    edge({ kind: 1, name: 'time' }, { kind: 0 }, 'cls-time', Slot.SText),
    edge({ kind: 1, name: 'inst' }, { kind: 0 }, 'cls-inst', Slot.SText),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      stack(
        'hero',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'hero-title',
            text('hero-title', 'Move', {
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
            text('hero-tag', 'Move with purpose. Train with intention.', {
              step: '1',
              fg: 'ink-50',
              align: 'center',
            }),
            'aG',
            { step: '1', fg: 'ink-50', align: 'center' },
            Role.RBody,
          ),
          child(
            'hero-cta',
            button(
              'hero-cta',
              'First Class Free',
              { kind: 0, cell: 'trial', to: str('clicked') },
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
      'a0',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    section('sched-section', SpaceRank.Between, [
      child(
        'sched-label',
        text('sched-label', 'Schedule', {
          step: '0',
          fg: 'ink-40',
          weight: '600',
          label: true,
        }),
        'a0',
        { step: '0', fg: 'ink-40', weight: '600', label: true },
        Role.RNote,
      ),
      child(
        'sched-head',
        text('sched-head', "This week's classes", {
          step: '3',
          fg: 'ink-100',
          weight: '700',
        }),
        'aG',
        { step: '3', fg: 'ink-100', weight: '700' },
        Role.RSub,
      ),
      child(
        'sched-list',
        each(
          'sched-list',
          'classes',
          [
            child(
              'cls-row',
              stack(
                'cls-row',
                Dir.DH,
                SpaceRank.Between,
                [
                  child(
                    'cls-left',
                    stack('cls-left', Dir.DV, SpaceRank.Micro, [
                      child(
                        'cls-name',
                        text('cls-name', '', {
                          step: '1',
                          fg: 'ink-100',
                          weight: '700',
                        }),
                        'a0',
                        { step: '1', fg: 'ink-100', weight: '700' },
                      ),
                      child(
                        'cls-inst',
                        text('cls-inst', '', { step: 'mono0', fg: 'ink-50' }),
                        'aG',
                        { step: 'mono0', fg: 'ink-50' },
                        Role.RNote,
                      ),
                    ]),
                    'a0',
                  ),
                  child(
                    'cls-time',
                    text('cls-time', '', {
                      step: 'mono0',
                      fg: 'ink-60',
                      align: 'right',
                    }),
                    'aV',
                    { step: 'mono0', fg: 'ink-60', align: 'right' },
                  ),
                ],
                {
                  pad: SpaceRank.Within,
                  border: '1px solid var(--ink-10)',
                  radius: '8px',
                },
              ),
              'a0',
              {
                pad: SpaceRank.Within,
                border: '1px solid var(--ink-10)',
                radius: '8px',
              },
              Role.RItem,
            ),
          ],
          { pad: SpaceRank.Within },
        ),
        'aV',
        { pad: SpaceRank.Within },
      ),
    ]),

    child(
      'mem-section',
      stack(
        'mem-section',
        Dir.DV,
        SpaceRank.Within,
        [
          child(
            'mem-head',
            text('mem-head', 'Membership', {
              step: '2',
              fg: 'ink-100',
              weight: '700',
              align: 'center',
            }),
            'a0',
            { step: '2', fg: 'ink-100', weight: '700', align: 'center' },
            Role.RSub,
          ),
          child(
            'mem-row',
            stack(
              'mem-row',
              Dir.DH,
              SpaceRank.Between,
              [
                child(
                  'mem-1',
                  text('mem-1', 'Drop-in / $25', {
                    step: '1',
                    fg: 'ink-70',
                    weight: '600',
                  }),
                  'a0',
                  { step: '1', fg: 'ink-70', weight: '600' },
                ),
                child(
                  'mem-2',
                  text('mem-2', 'Monthly / $149', {
                    step: '1',
                    fg: 'ink-70',
                    weight: '600',
                  }),
                  'aG',
                  { step: '1', fg: 'ink-70', weight: '600' },
                ),
                child(
                  'mem-3',
                  text('mem-3', 'Annual / $1299', {
                    step: '1',
                    fg: 'ink-70',
                    weight: '600',
                  }),
                  'aV',
                  { step: '1', fg: 'ink-70', weight: '600' },
                ),
              ],
              { pad: SpaceRank.Within },
            ),
            'aG',
            { pad: SpaceRank.Within },
          ),
          child(
            'mem-btn',
            button(
              'mem-btn',
              'Join Now',
              { kind: 0, cell: 'join', to: str('clicked') },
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
      'bC',
      { pad: SpaceRank.Sections, align: 'center' },
    ),

    child(
      'footer',
      text('footer', 'move.studio - hello@move.studio - 456 Fitness Ave', {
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

// ---- Demo registry ----
export const demos: DemoConfig[] = [
  {
    id: 'axiom',
    name: 'Axiom',
    archetype: 'Reference',
    description: 'Every pixel intentional. The full substrate.',
    intent:
      'a product studio called Axiom with typed IR compile-time fold edge wiring',
    build: buildAxiom,
  },
  {
    id: 'pulse',
    name: 'Pulse',
    archetype: 'SaaS',
    description: 'Type a sentence. Get a page.',
    intent: 'a saas called Pulse with typed IR one-page deploy BYOK',
    build: buildPulse,
  },
  {
    id: 'marios',
    name: 'Marios',
    archetype: 'Restaurant',
    description: 'Wood-fired Italian - Est. 1987',
    intent: 'a restaurant called Marios with pizza pasta salad and steak',
    build: buildMarios,
  },
  {
    id: 'goods',
    name: 'Goods',
    archetype: 'E-commerce',
    description: 'Curated essentials for everyday life',
    intent: 'a shop called Goods with t-shirt hoodie cap mug poster',
    build: buildGoods,
  },
  {
    id: 'studio-north',
    name: 'Studio North',
    archetype: 'Portfolio',
    description: 'Design and software, made in one place',
    intent: 'a portfolio for Studio North with branding web app editorial',
    build: buildStudioNorth,
  },
  {
    id: 'merge',
    name: 'Merge 2025',
    archetype: 'Event',
    description: 'The conference for builders who ship',
    intent: 'a event called Merge 2025 with workshops talks networking',
    build: buildMerge,
  },
  {
    id: 'move',
    name: 'Move',
    archetype: 'Fitness',
    description: 'Move with purpose. Train with intention.',
    intent: 'a fitness studio called Move with yoga HIIT strength pilates',
    build: buildMove,
  },
];

export function getDemo(id: string): DemoConfig | undefined {
  return demos.find((d) => d.id === id);
}

/** Axiom — the hero demo (reference page, shows the full substrate) */
export const axiomDemo = demos.find((d) => d.id === 'axiom')!;

/** Archived demos — accessible but not prominent */
export const archivedDemos = demos.filter((d) => d.id !== 'axiom');
