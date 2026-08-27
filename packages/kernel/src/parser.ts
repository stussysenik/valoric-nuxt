// ============================================================
// VALORIC PARSER — human English intent → typed IR (App)
// The compiler front-end. Turns sentences into running apps.
// ============================================================

import {
  type App,
  app,
  bool,
  button,
  type Cell,
  type ChildEntry,
  cell,
  child,
  Dir,
  type EdgeData,
  each,
  edge,
  Fn,
  grid,
  img,
  input,
  int,
  list,
  Node,
  NodeKind,
  NodeKindData,
  Role,
  rec,
  Slot,
  Source,
  SpaceRank,
  stack,
  str,
  Ty,
  TyKind,
  text,
  tyBool,
  tyInt,
  tyList,
  tyRec,
  tyStr,
  Val,
  ValKind,
} from './ir';

// --- Intent patterns ---
interface Intent {
  archetype: string;
  name: string;
  params: Record<string, string>;
  raw: string;
}

// --- Main entry: parse intent string into App ---
export function parseIntent(input: string): App {
  const intent = extractIntent(input);
  return buildFromIntent(intent);
}

function extractIntent(input: string): Intent {
  const raw = input.trim();
  const lower = raw.toLowerCase();

  // Detect archetype
  let archetype = 'landing';
  if (/(restaurant|cafe|pizza|burger|food|menu|dining)/.test(lower))
    archetype = 'restaurant';
  else if (
    /(portfolio|artist|designer|photographer|creative|studio)/.test(lower)
  )
    archetype = 'portfolio';
  else if (/(shop|store|sell|product|commerce|buy|cart)/.test(lower))
    archetype = 'shop';
  else if (/(blog|article|write|journal|post|news)/.test(lower))
    archetype = 'blog';
  else if (/(saas|app|software|tool|platform|dashboard)/.test(lower))
    archetype = 'saas';
  else if (/(event|wedding|conference|meetup|festival|party)/.test(lower))
    archetype = 'event';
  else if (/(comic|book|library|read|story)/.test(lower)) archetype = 'comic';
  else if (/(fitness|gym|health|workout|yoga)/.test(lower))
    archetype = 'fitness';

  // Extract name
  let name = 'Untitled';
  const nameMatch = raw.match(
    /(?:called|named|for)\s+["']?([A-Z][A-Za-z0-9' ]{1,40})["']?/,
  );
  if (nameMatch) name = nameMatch[1].trim();
  else {
    const forMatch = raw.match(/^([A-Z][A-Za-z0-9' ]{1,30})\s+(is|has|with|—)/);
    if (forMatch) name = forMatch[1].trim();
  }

  // Extract params
  const params: Record<string, string> = {};
  const itemsMatch = raw.match(
    /(?:with|featuring|including|offering)\s+(.+?)(?:\.|$)/i,
  );
  if (itemsMatch) params.items = itemsMatch[1].trim();
  const taglineMatch = raw.match(
    /(?:tagline|slogan|about|description)[:\s]+["']?(.+?)["']?(?:\.|$)/i,
  );
  if (taglineMatch) params.tagline = taglineMatch[1].trim();
  const emailMatch = raw.match(/([\w.+-]+@[\w-]+\.\w+)/);
  if (emailMatch) params.email = emailMatch[1];
  const phoneMatch = raw.match(/(\+?\d[\d\s-]{7,15}\d)/);
  if (phoneMatch) params.phone = phoneMatch[1].trim();

  return { archetype, name, params, raw };
}

function buildFromIntent(intent: Intent): App {
  switch (intent.archetype) {
    case 'restaurant':
      return buildRestaurant(intent);
    case 'portfolio':
      return buildPortfolio(intent);
    case 'shop':
      return buildShop(intent);
    case 'blog':
      return buildBlog(intent);
    case 'saas':
      return buildSaas(intent);
    case 'event':
      return buildEvent(intent);
    case 'comic':
      return buildComic(intent);
    case 'fitness':
      return buildFitness(intent);
    default:
      return buildLanding(intent);
  }
}

// --- Archetype builders ---

function buildLanding(intent: Intent): App {
  const tagline = intent.params.tagline || 'Built with intent.';
  const items = parseItems(intent.params.items);
  const cells: Cell[] = [];
  const edges: EdgeData[] = [];

  if (items.length > 0) {
    const recTy = tyRec([
      { name: 'key', ty: tyStr },
      { name: 'label', ty: tyStr },
    ]);
    cells.push(
      cell(
        'features',
        tyList(recTy),
        list(
          recTy,
          items.map((item, i) => rec({ key: str(`f${i}`), label: str(item) })),
        ),
      ),
    );
  }

  const kids: ChildEntry[] = [
    child(
      'hero-title',
      text('hero-title', intent.name, {
        step: '3',
        fg: 'ink-100',
        weight: '700',
      }),
      'a0',
      { step: '3', fg: 'ink-100', weight: '700' },
      Role.RHead,
    ),
    child(
      'hero-tag',
      text('hero-tag', tagline, { step: '1', fg: 'ink-60' }),
      'aG',
      { step: '1', fg: 'ink-60' },
      Role.RBody,
    ),
  ];

  if (items.length > 0) {
    kids.push(
      child(
        'feat-list',
        each(
          'feat-list',
          'features',
          [
            child(
              'feat-item',
              text('feat-item', '', { step: '0', fg: 'ink-90' }),
              'a0',
              { step: '0', fg: 'ink-90' },
              Role.RItem,
            ),
          ],
          { pad: SpaceRank.Within },
          Role.RNone,
        ),
        'aV',
        { pad: SpaceRank.Within },
      ),
    );
    edges.push(
      edge({ kind: 1, name: 'label' }, { kind: 0 }, 'feat-item', Slot.SText),
    );
  }

  if (intent.params.email) {
    child(
      'contact',
      text('contact', intent.params.email, { step: 'mono0', fg: 'ink-50' }),
      'nb',
      { step: 'mono0', fg: 'ink-50' },
      Role.RNote,
    );
  }

  const root = stack('site', Dir.DV, SpaceRank.Between, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app(cells, edges, root);
}

function buildRestaurant(intent: Intent): App {
  const tagline = intent.params.tagline || 'Good food, made with care.';
  const rawItems = parseItems(intent.params.items);
  const menuItems =
    rawItems.length > 0
      ? rawItems
      : ['Pasta', 'Pizza', 'Salad', 'Soup', 'Steak', 'Dessert'];

  const recTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'price', ty: tyStr },
    { name: 'desc', ty: tyStr },
  ]);

  const prices = ['12', '14', '10', '8', '22', '9'];
  const descs = [
    'House specialty',
    'Wood-fired',
    'Fresh daily',
    'Seasonal',
    'Prime cut',
    'Sweet finish',
  ];

  const cells: Cell[] = [
    cell(
      'menu',
      tyList(recTy),
      list(
        recTy,
        menuItems.map((item, i) =>
          rec({
            key: str(`m${i}`),
            name: str(item),
            price: str(prices[i] || '12'),
            desc: str(descs[i] || 'Delicious'),
          }),
        ),
      ),
    ),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      text('hero', intent.name, { step: '4', fg: 'ink-100', weight: '800' }),
      'a0',
      { step: '4', fg: 'ink-100', weight: '800' },
      Role.RHead,
    ),
    child(
      'tag',
      text('tag', tagline, { step: '1', fg: 'ink-60' }),
      'aG',
      { step: '1', fg: 'ink-60' },
      Role.RBody,
    ),
    child(
      'menu-section',
      text('menu-section', 'Menu', { step: '2', fg: 'ink-100', weight: '700' }),
      'aV',
      { step: '2', fg: 'ink-100', weight: '700' },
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
              Dir.DH,
              SpaceRank.Inline,
              [
                child(
                  'm-name',
                  text('m-name', '', {
                    step: '1',
                    fg: 'ink-90',
                    weight: '600',
                  }),
                  'a0',
                  { step: '1', fg: 'ink-90', weight: '600' },
                ),
                child(
                  'm-dots',
                  text('m-dots', '·'.repeat(4), { step: '0', fg: 'ink-30' }),
                  'aG',
                  { step: '0', fg: 'ink-30' },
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
              ],
              { pad: SpaceRank.Inline },
            ),
            'a0',
            { pad: SpaceRank.Inline },
          ),
          child(
            'm-desc',
            text('m-desc', '', { step: '0', fg: 'ink-50' }),
            'aG',
            { step: '0', fg: 'ink-50' },
            Role.RNote,
          ),
        ],
        { pad: SpaceRank.Within },
        Role.RItem,
      ),
      'bC',
      { pad: SpaceRank.Within },
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'm-name', Slot.SText),
    edge({ kind: 1, name: 'price' }, { kind: 0 }, 'm-price', Slot.SText),
    edge({ kind: 1, name: 'desc' }, { kind: 0 }, 'm-desc', Slot.SText),
  ];

  if (intent.params.email) {
    kids.push(
      child(
        'contact',
        text('contact', intent.params.email, { step: 'mono0', fg: 'ink-50' }),
        'nb',
        { step: 'mono0', fg: 'ink-50' },
        Role.RNote,
      ),
    );
  }

  const root = stack('site', Dir.DV, SpaceRank.Between, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app(cells, edges, root);
}

function buildPortfolio(intent: Intent): App {
  const tagline =
    intent.params.tagline || 'Design and software, made in one place.';
  const rawItems = parseItems(intent.params.items);
  const projects =
    rawItems.length > 0
      ? rawItems
      : ['Brand Identity', 'Web App', 'Editorial', 'Motion'];

  const recTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'title', ty: tyStr },
    { name: 'note', ty: tyStr },
  ]);

  const notes = [
    '2024 — ongoing',
    'Selected work',
    'Collaborations',
    'Everything else',
  ];

  const cells: Cell[] = [
    cell(
      'proj',
      tyList(recTy),
      list(
        recTy,
        projects.map((p, i) =>
          rec({ key: str(`p${i}`), title: str(p), note: str(notes[i] || '') }),
        ),
      ),
    ),
  ];

  const kids: ChildEntry[] = [
    child(
      'who',
      text('who', intent.name, { step: '3', fg: 'ink-100', weight: '700' }),
      'a0',
      { step: '3', fg: 'ink-100', weight: '700' },
      Role.RHead,
    ),
    child(
      'say',
      text('say', tagline, { step: '1', fg: 'ink-70' }),
      'aG',
      { step: '1', fg: 'ink-70' },
      Role.RBody,
    ),
    child(
      'proj-list',
      each(
        'proj-list',
        'proj',
        [
          child(
            'proj-row',
            stack(
              'proj-row',
              Dir.DH,
              SpaceRank.Between,
              [
                child(
                  'p-title',
                  text('p-title', '', {
                    step: '1',
                    fg: 'ink-100',
                    weight: '600',
                  }),
                  'a0',
                  { step: '1', fg: 'ink-100', weight: '600' },
                ),
                child(
                  'p-note',
                  text('p-note', '', { step: 'mono0', fg: 'ink-50' }),
                  'aV',
                  { step: 'mono0', fg: 'ink-50' },
                  Role.RNote,
                ),
              ],
              { pad: SpaceRank.Within },
            ),
            'a0',
            { pad: SpaceRank.Within },
            Role.RItem,
          ),
        ],
        { pad: SpaceRank.Between },
        Role.RNone,
      ),
      'bC',
      { pad: SpaceRank.Between },
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'title' }, { kind: 0 }, 'p-title', Slot.SText),
    edge({ kind: 1, name: 'note' }, { kind: 0 }, 'p-note', Slot.SText),
  ];

  if (intent.params.email) {
    kids.push(
      child(
        'mail',
        text('mail', intent.params.email, { step: 'mono0', fg: 'ink-70' }),
        'nb',
        { step: 'mono0', fg: 'ink-70' },
        Role.RNote,
      ),
    );
  }

  const root = stack('site', Dir.DV, SpaceRank.Between, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app(cells, edges, root);
}

function buildShop(intent: Intent): App {
  const tagline = intent.params.tagline || 'Curated goods, shipped to you.';
  const rawItems = parseItems(intent.params.items);
  const products =
    rawItems.length > 0
      ? rawItems
      : ['T-Shirt', 'Hoodie', 'Cap', 'Sticker Pack', 'Poster', 'Mug'];

  const recTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'price', ty: tyStr },
  ]);

  const prices = ['29', '59', '24', '12', '18', '15'];

  const cells: Cell[] = [
    cell(
      'products',
      tyList(recTy),
      list(
        recTy,
        products.map((p, i) =>
          rec({
            key: str(`p${i}`),
            name: str(p),
            price: str(prices[i] || '29'),
          }),
        ),
      ),
    ),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      text('hero', intent.name, { step: '4', fg: 'ink-100', weight: '800' }),
      'a0',
      { step: '4', fg: 'ink-100', weight: '800' },
      Role.RHead,
    ),
    child(
      'tag',
      text('tag', tagline, { step: '1', fg: 'ink-60' }),
      'aG',
      { step: '1', fg: 'ink-60' },
      Role.RBody,
    ),
    child(
      'grid',
      each(
        'grid',
        'products',
        [
          child(
            'card',
            stack(
              'card',
              Dir.DV,
              SpaceRank.Within,
              [
                child(
                  'card-img',
                  text('card-img', '▪', {
                    step: '4',
                    fg: 'ink-20',
                    align: 'center',
                  }),
                  'a0',
                  { step: '4', fg: 'ink-20', align: 'center' },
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
        Role.RNone,
      ),
      'aV',
      { pad: SpaceRank.Between },
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'card-name', Slot.SText),
    edge({ kind: 1, name: 'price' }, { kind: 1 }, 'card-price', Slot.SText),
  ];

  const root = stack('site', Dir.DV, SpaceRank.Between, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app(cells, edges, root);
}

function buildBlog(intent: Intent): App {
  const tagline =
    intent.params.tagline || 'Writing on design, code, and craft.';
  const rawItems = parseItems(intent.params.items);
  const posts =
    rawItems.length > 0
      ? rawItems
      : ['Starting Fresh', 'The Art of Less', 'Why Typed', 'On Craft'];

  const recTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'title', ty: tyStr },
    { name: 'date', ty: tyStr },
    { name: 'excerpt', ty: tyStr },
  ]);

  const dates = ['Jan 15', 'Feb 3', 'Mar 22', 'Apr 8'];
  const excerpts = [
    'A new beginning in design.',
    'Less is more when done right.',
    'Types catch bugs before they ship.',
    'The details make the work.',
  ];

  const cells: Cell[] = [
    cell(
      'posts',
      tyList(recTy),
      list(
        recTy,
        posts.map((p, i) =>
          rec({
            key: str(`b${i}`),
            title: str(p),
            date: str(dates[i] || ''),
            excerpt: str(excerpts[i] || ''),
          }),
        ),
      ),
    ),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      text('hero', intent.name, { step: '4', fg: 'ink-100', weight: '800' }),
      'a0',
      { step: '4', fg: 'ink-100', weight: '800' },
      Role.RHead,
    ),
    child(
      'tag',
      text('tag', tagline, { step: '1', fg: 'ink-60' }),
      'aG',
      { step: '1', fg: 'ink-60' },
      Role.RBody,
    ),
    child(
      'post-list',
      each(
        'post-list',
        'posts',
        [
          child(
            'post-row',
            stack(
              'post-row',
              Dir.DV,
              SpaceRank.Inline,
              [
                child(
                  'b-title',
                  text('b-title', '', {
                    step: '2',
                    fg: 'ink-100',
                    weight: '700',
                  }),
                  'a0',
                  { step: '2', fg: 'ink-100', weight: '700' },
                ),
                child(
                  'b-excerpt',
                  text('b-excerpt', '', { step: '0', fg: 'ink-60' }),
                  'aG',
                  { step: '0', fg: 'ink-60' },
                ),
                child(
                  'b-date',
                  text('b-date', '', { step: 'mono0', fg: 'ink-40' }),
                  'aV',
                  { step: 'mono0', fg: 'ink-40' },
                  Role.RNote,
                ),
              ],
              { pad: SpaceRank.Within },
            ),
            'a0',
            { pad: SpaceRank.Within },
            Role.RItem,
          ),
        ],
        { pad: SpaceRank.Between },
        Role.RNone,
      ),
      'bC',
      { pad: SpaceRank.Between },
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'title' }, { kind: 0 }, 'b-title', Slot.SText),
    edge({ kind: 1, name: 'excerpt' }, { kind: 0 }, 'b-excerpt', Slot.SText),
    edge({ kind: 1, name: 'date' }, { kind: 0 }, 'b-date', Slot.SText),
  ];

  const root = stack('site', Dir.DV, SpaceRank.Between, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app(cells, edges, root);
}

function buildSaas(intent: Intent): App {
  const tagline = intent.params.tagline || 'Ship faster with less.';
  const rawItems = parseItems(intent.params.items);
  const features =
    rawItems.length > 0
      ? rawItems
      : ['Typed IR', 'One-page deploy', 'BYOK pricing', 'Edge runtime'];

  const recTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'label', ty: tyStr },
  ]);

  const cells: Cell[] = [
    cell(
      'features',
      tyList(recTy),
      list(
        recTy,
        features.map((f, i) => rec({ key: str(`f${i}`), label: str(f) })),
      ),
    ),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      text('hero', intent.name, {
        step: '4',
        fg: 'ink-100',
        weight: '800',
        align: 'center',
      }),
      'a0',
      { step: '4', fg: 'ink-100', weight: '800', align: 'center' },
      Role.RHead,
    ),
    child(
      'tag',
      text('tag', tagline, { step: '1', fg: 'ink-60', align: 'center' }),
      'aG',
      { step: '1', fg: 'ink-60', align: 'center' },
      Role.RBody,
    ),
    child(
      'cta',
      button(
        'cta',
        'Get Started',
        { kind: 0, cell: 'cta', to: str('clicked') },
        {
          bg: 'ink-100',
          fg: 'paper-10',
          pad: SpaceRank.Within,
          radius: '6px',
          weight: '600',
        },
      ),
      'aV',
      {
        bg: 'ink-100',
        fg: 'paper-10',
        pad: SpaceRank.Within,
        radius: '6px',
        weight: '600',
      },
    ),
    child(
      'feat-list',
      each(
        'feat-list',
        'features',
        [
          child(
            'feat-item',
            text('feat-item', '', { step: '1', fg: 'ink-80' }),
            'a0',
            { step: '1', fg: 'ink-80' },
            Role.RItem,
          ),
        ],
        { pad: SpaceRank.Within, align: 'center' },
        Role.RNone,
      ),
      'bC',
      { pad: SpaceRank.Within, align: 'center' },
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'label' }, { kind: 0 }, 'feat-item', Slot.SText),
  ];

  const root = stack('site', Dir.DV, SpaceRank.Sections, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app(cells, edges, root);
}

function buildEvent(intent: Intent): App {
  const tagline = intent.params.tagline || 'Join us for something special.';
  const kids: ChildEntry[] = [
    child(
      'hero',
      text('hero', intent.name, {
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
      'tag',
      text('tag', tagline, { step: '1', fg: 'ink-60', align: 'center' }),
      'aG',
      { step: '1', fg: 'ink-60', align: 'center' },
      Role.RBody,
    ),
    child(
      'date',
      text('date', intent.params.date || 'Spring 2026', {
        step: '2',
        fg: 'ink-80',
        weight: '600',
        align: 'center',
      }),
      'aV',
      { step: '2', fg: 'ink-80', weight: '600', align: 'center' },
      Role.RSub,
    ),
    child(
      'cta',
      button(
        'cta',
        'RSVP',
        { kind: 0, cell: 'rsvp', to: str('clicked') },
        {
          bg: 'ink-100',
          fg: 'paper-10',
          pad: SpaceRank.Within,
          radius: '6px',
          weight: '600',
        },
      ),
      'bC',
      {
        bg: 'ink-100',
        fg: 'paper-10',
        pad: SpaceRank.Within,
        radius: '6px',
        weight: '600',
      },
    ),
  ];

  const root = stack('site', Dir.DV, SpaceRank.Sections, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app([], [], root);
}

function buildComic(intent: Intent): App {
  const tagline = intent.params.tagline || 'Stories worth reading.';
  const rawItems = parseItems(intent.params.items);
  const books =
    rawItems.length > 0
      ? rawItems
      : [
          'Vol. 1 — Origins',
          'Vol. 2 — Rising',
          'Vol. 3 — Fall',
          'Vol. 4 — Return',
        ];

  const recTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'title', ty: tyStr },
    { name: 'price', ty: tyStr },
  ]);

  const prices = ['12', '12', '14', '14'];

  const cells: Cell[] = [
    cell(
      'books',
      tyList(recTy),
      list(
        recTy,
        books.map((b, i) =>
          rec({
            key: str(`c${i}`),
            title: str(b),
            price: str(prices[i] || '12'),
          }),
        ),
      ),
    ),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      text('hero', intent.name, { step: '4', fg: 'ink-100', weight: '800' }),
      'a0',
      { step: '4', fg: 'ink-100', weight: '800' },
      Role.RHead,
    ),
    child(
      'tag',
      text('tag', tagline, { step: '1', fg: 'ink-60' }),
      'aG',
      { step: '1', fg: 'ink-60' },
      Role.RBody,
    ),
    child(
      'book-grid',
      each(
        'book-grid',
        'books',
        [
          child(
            'book-card',
            stack(
              'book-card',
              Dir.DV,
              SpaceRank.Within,
              [
                child(
                  'book-cover',
                  text('book-cover', '▪', {
                    step: '5',
                    fg: 'ink-20',
                    align: 'center',
                  }),
                  'a0',
                  { step: '5', fg: 'ink-20', align: 'center' },
                ),
                child(
                  'book-title',
                  text('book-title', '', {
                    step: '1',
                    fg: 'ink-90',
                    weight: '600',
                  }),
                  'aG',
                  { step: '1', fg: 'ink-90', weight: '600' },
                ),
                child(
                  'book-price',
                  text('book-price', '', { step: '0', fg: 'ink-60' }),
                  'aV',
                  { step: '0', fg: 'ink-60' },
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
        Role.RNone,
      ),
      'aV',
      { pad: SpaceRank.Between },
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'title' }, { kind: 0 }, 'book-title', Slot.SText),
    edge({ kind: 1, name: 'price' }, { kind: 1 }, 'book-price', Slot.SText),
  ];

  const root = stack('site', Dir.DV, SpaceRank.Between, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app(cells, edges, root);
}

function buildFitness(intent: Intent): App {
  const tagline = intent.params.tagline || 'Move with purpose.';
  const rawItems = parseItems(intent.params.items);
  const classes =
    rawItems.length > 0
      ? rawItems
      : ['Yoga', 'HIIT', 'Strength', 'Pilates', 'Running', 'Boxing'];

  const recTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'time', ty: tyStr },
  ]);

  const times = [
    '6:00 AM',
    '7:30 AM',
    '9:00 AM',
    '10:30 AM',
    '12:00 PM',
    '5:30 PM',
  ];

  const cells: Cell[] = [
    cell(
      'classes',
      tyList(recTy),
      list(
        recTy,
        classes.map((c, i) =>
          rec({ key: str(`f${i}`), name: str(c), time: str(times[i] || '') }),
        ),
      ),
    ),
  ];

  const kids: ChildEntry[] = [
    child(
      'hero',
      text('hero', intent.name, { step: '4', fg: 'ink-100', weight: '800' }),
      'a0',
      { step: '4', fg: 'ink-100', weight: '800' },
      Role.RHead,
    ),
    child(
      'tag',
      text('tag', tagline, { step: '1', fg: 'ink-60' }),
      'aG',
      { step: '1', fg: 'ink-60' },
      Role.RBody,
    ),
    child(
      'class-list',
      each(
        'class-list',
        'classes',
        [
          child(
            'class-row',
            stack(
              'class-row',
              Dir.DH,
              SpaceRank.Between,
              [
                child(
                  'f-name',
                  text('f-name', '', {
                    step: '1',
                    fg: 'ink-90',
                    weight: '600',
                  }),
                  'a0',
                  { step: '1', fg: 'ink-90', weight: '600' },
                ),
                child(
                  'f-time',
                  text('f-time', '', { step: 'mono0', fg: 'ink-50' }),
                  'aV',
                  { step: 'mono0', fg: 'ink-50' },
                  Role.RNote,
                ),
              ],
              {
                pad: SpaceRank.Within,
                border: '1px solid var(--ink-10)',
                radius: '6px',
              },
            ),
            'a0',
            {
              pad: SpaceRank.Within,
              border: '1px solid var(--ink-10)',
              radius: '6px',
            },
            Role.RItem,
          ),
        ],
        { pad: SpaceRank.Within },
        Role.RNone,
      ),
      'aV',
      { pad: SpaceRank.Within },
    ),
  ];

  const edges: EdgeData[] = [
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'f-name', Slot.SText),
    edge({ kind: 1, name: 'time' }, { kind: 0 }, 'f-time', Slot.SText),
  ];

  const root = stack('site', Dir.DV, SpaceRank.Between, kids, {
    bg: 'paper-10',
    pad: SpaceRank.Page,
    measure: 'text',
  });
  return app(cells, edges, root);
}

// --- Helpers ---
function parseItems(itemsStr?: string): string[] {
  if (!itemsStr) return [];
  return itemsStr
    .split(/[,;]|\band\b|\bor\b/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length < 60);
}
