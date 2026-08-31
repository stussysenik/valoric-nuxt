// ============================================================
// VALORIC LOCAL EDIT — rule-based page transformations
// No API. Pure functions over the IR. Fast, deterministic.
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
} from '@valoric/kernel/ir';

export interface EditResult {
  app: App;
  reply: string;
}

// --- Main entry: apply a natural-language-like instruction ---
export function applyEdit(
  currentApp: App,
  instruction: string,
  selectedId?: string | null,
): EditResult {
  const lower = instruction.toLowerCase();

  // Add sections
  if (/(add|insert).*(pricing|price)/.test(lower)) {
    return addPricingSection(currentApp);
  }
  if (/(add|insert).*(testimonial|review)/.test(lower)) {
    return addTestimonialsSection(currentApp);
  }
  if (/(add|insert).*(footer)/.test(lower)) {
    return addFooterSection(currentApp);
  }
  if (/(add|insert).*(contact|form)/.test(lower)) {
    return addContactSection(currentApp);
  }
  if (/(add|insert).*(feature|feature)/.test(lower)) {
    return addFeaturesSection(currentApp);
  }
  if (/(add|insert).*(cta|call.to.action)/.test(lower)) {
    return addCTASection(currentApp);
  }
  if (/(add|insert).*(hero)/.test(lower)) {
    return enhanceHero(currentApp);
  }

  // Style changes
  if (/(make|make it|more).*(minimal|clean|simple)/.test(lower)) {
    return makeMinimal(currentApp);
  }
  if (/(make|make it|more).*(spacious|whitespace|breathing)/.test(lower)) {
    return makeSpacious(currentApp);
  }
  if (/(make|make it|more).*(bold|strong|impactful)/.test(lower)) {
    return makeBold(currentApp);
  }
  if (/(make|make it|more).*(compact|dense|tight)/.test(lower)) {
    return makeCompact(currentApp);
  }

  // Improvements
  if (/(improve|enhance|better).*(hero)/.test(lower)) {
    return enhanceHero(currentApp);
  }
  if (/(improve|enhance|better).*(cta)/.test(lower)) {
    return enhanceCTA(currentApp);
  }

  // Remove sections
  if (/(remove|delete).*(hero)/.test(lower)) {
    return removeSectionByName(currentApp, 'hero');
  }

  // Default: add a generic content section
  return addGenericSection(currentApp, instruction);
}

// --- Section builders ---

function addPricingSection(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  const priceTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'tier', ty: tyStr },
    { name: 'price', ty: tyStr },
    { name: 'per', ty: tyStr },
    { name: 'feat', ty: tyStr },
  ]);

  const cells: Cell[] = [
    ...currentApp.cells,
    cell(
      'pricing_data',
      tyList(priceTy),
      list(priceTy, [
        rec({
          key: str('p0'),
          tier: str('Starter'),
          price: str('0'),
          per: str('free'),
          feat: str('3 pages, 1 user'),
        }),
        rec({
          key: str('p1'),
          tier: str('Pro'),
          price: str('29'),
          per: str('/mo'),
          feat: str('Unlimited, 5 users, API'),
        }),
        rec({
          key: str('p2'),
          tier: str('Team'),
          price: str('99'),
          per: str('/mo'),
          feat: str('Everything, SSO, support'),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    ...currentApp.edges,
    edge({ kind: 1, name: 'tier' }, { kind: 0 }, 'price-tier', Slot.SText),
    edge({ kind: 1, name: 'price' }, { kind: 0 }, 'price-amt', Slot.SText),
    edge({ kind: 1, name: 'per' }, { kind: 0 }, 'price-per', Slot.SText),
    edge({ kind: 1, name: 'feat' }, { kind: 0 }, 'price-feat', Slot.SText),
  ];

  const pricingSection = child(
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
        child(
          'price-grid',
          each(
            'price-grid',
            'pricing_data',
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
      ],
      { pad: SpaceRank.Page },
    ),
    'aV',
    { pad: SpaceRank.Page },
  );

  kids.push(pricingSection);
  return {
    app: rebuildRoot(currentApp, kids, cells, edges),
    reply: 'Added a pricing section with 3 tiers.',
  };
}

function addTestimonialsSection(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  const testTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'quote', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'role', ty: tyStr },
  ]);

  const cells: Cell[] = [
    ...currentApp.cells,
    cell(
      'testimonials_data',
      tyList(testTy),
      list(testTy, [
        rec({
          key: str('t0'),
          quote: str(
            'This tool changed how we build pages. From idea to production in minutes.',
          ),
          name: str('Sarah Chen'),
          role: str('CTO, Meridian'),
        }),
        rec({
          key: str('t1'),
          quote: str(
            'The typed IR approach means no more broken layouts. Everything just works.',
          ),
          name: str('Alex Rivera'),
          role: str('Founder, Northwind'),
        }),
        rec({
          key: str('t2'),
          quote: str(
            'We replaced three tools with this. The conversational editing is incredible.',
          ),
          name: str('Maya Patel'),
          role: str('Lead, Scale'),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    ...currentApp.edges,
    edge({ kind: 1, name: 'quote' }, { kind: 0 }, 'test-quote', Slot.SText),
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'test-name', Slot.SText),
    edge({ kind: 1, name: 'role' }, { kind: 0 }, 'test-role', Slot.SText),
  ];

  const section = child(
    'testimonials-section',
    stack(
      'testimonials-section',
      Dir.DV,
      SpaceRank.Between,
      [
        child(
          'test-label',
          text('test-label', 'Testimonials', {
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
          'test-head',
          text('test-head', 'What people are saying', {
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
          'test-grid',
          each(
            'test-grid',
            'testimonials_data',
            [
              child(
                'test-card',
                stack(
                  'test-card',
                  Dir.DV,
                  SpaceRank.Within,
                  [
                    child(
                      'test-quote',
                      text('test-quote', '', { step: '1', fg: 'ink-70' }),
                      'a0',
                      { step: '1', fg: 'ink-70' },
                      Role.RBody,
                    ),
                    child(
                      'test-name',
                      text('test-name', '', {
                        step: '0',
                        fg: 'ink-100',
                        weight: '600',
                      }),
                      'aG',
                      { step: '0', fg: 'ink-100', weight: '600' },
                    ),
                    child(
                      'test-role',
                      text('test-role', '', { step: 'mono0', fg: 'ink-40' }),
                      'aV',
                      { step: 'mono0', fg: 'ink-40' },
                      Role.RNote,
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
  );

  kids.push(section);
  return {
    app: rebuildRoot(currentApp, kids, cells, edges),
    reply: 'Added a testimonials section with 3 quotes.',
  };
}

function addFooterSection(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  const footer = child(
    'footer-section',
    stack(
      'footer-section',
      Dir.DV,
      SpaceRank.Within,
      [
        child(
          'footer-links',
          stack(
            'footer-links',
            Dir.DH,
            SpaceRank.Between,
            [
              child(
                'footer-col1',
                text('footer-col1', 'Product', {
                  step: '0',
                  fg: 'ink-50',
                  weight: '600',
                }),
                'a0',
                { step: '0', fg: 'ink-50', weight: '600' },
              ),
              child(
                'footer-col2',
                text('footer-col2', 'Company', {
                  step: '0',
                  fg: 'ink-50',
                  weight: '600',
                }),
                'aG',
                { step: '0', fg: 'ink-50', weight: '600' },
              ),
              child(
                'footer-col3',
                text('footer-col3', 'Legal', {
                  step: '0',
                  fg: 'ink-50',
                  weight: '600',
                }),
                'aV',
                { step: '0', fg: 'ink-50', weight: '600' },
              ),
            ],
            { pad: SpaceRank.Within },
          ),
          'a0',
          { pad: SpaceRank.Within },
        ),
        child(
          'footer-copy',
          text('footer-copy', '© 2025 — Built with Valoric', {
            step: 'mono0',
            fg: 'ink-30',
            align: 'center',
          }),
          'aG',
          { step: 'mono0', fg: 'ink-30', align: 'center' },
          Role.RNote,
        ),
      ],
      { pad: SpaceRank.Page, border: '1px solid var(--ink-10)' },
    ),
    'nb',
    { pad: SpaceRank.Page, border: '1px solid var(--ink-10)' },
  );

  kids.push(footer);
  return {
    app: rebuildRoot(currentApp, kids),
    reply: 'Added a footer with links and copyright.',
  };
}

function addContactSection(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  const section = child(
    'contact-section',
    stack(
      'contact-section',
      Dir.DV,
      SpaceRank.Within,
      [
        child(
          'contact-label',
          text('contact-label', 'Contact', {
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
          'contact-head',
          text('contact-head', "Let's talk", {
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
          'contact-sub',
          text(
            'contact-sub',
            "Fill out the form and we'll get back within 24 hours.",
            { step: '0', fg: 'ink-50', align: 'center' },
          ),
          'aV',
          { step: '0', fg: 'ink-50', align: 'center' },
          Role.RBody,
        ),
        child(
          'contact-name',
          input('contact-name', 'name', 'Your name', {
            pad: SpaceRank.Within,
            border: '1px solid var(--ink-20)',
            radius: '8px',
          }),
          'aG',
          {
            pad: SpaceRank.Within,
            border: '1px solid var(--ink-20)',
            radius: '8px',
          },
        ),
        child(
          'contact-email',
          input('contact-email', 'email', 'you@company.com', {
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
          'contact-msg',
          input('contact-msg', 'message', 'Your message…', {
            pad: SpaceRank.Within,
            border: '1px solid var(--ink-20)',
            radius: '8px',
          }),
          'bD',
          {
            pad: SpaceRank.Within,
            border: '1px solid var(--ink-20)',
            radius: '8px',
          },
        ),
        child(
          'contact-btn',
          button(
            'contact-btn',
            'Send Message',
            { kind: 0, cell: 'sent', to: str('sent') },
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
      { pad: SpaceRank.Page, align: 'center' },
    ),
    'bD',
    { pad: SpaceRank.Page, align: 'center' },
  );

  kids.push(section);
  return {
    app: rebuildRoot(currentApp, kids),
    reply: 'Added a contact section with name, email, and message form.',
  };
}

function addFeaturesSection(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  const featTy = tyRec([
    { name: 'key', ty: tyStr },
    { name: 'name', ty: tyStr },
    { name: 'desc', ty: tyStr },
  ]);

  const cells: Cell[] = [
    ...currentApp.cells,
    cell(
      'features_data',
      tyList(featTy),
      list(featTy, [
        rec({
          key: str('f0'),
          name: str('Fast'),
          desc: str('Sub-second generation. No waiting, no loading states.'),
        }),
        rec({
          key: str('f1'),
          name: str('Portable'),
          desc: str('Pure JSON IR. No lock-in, no proprietary format.'),
        }),
        rec({
          key: str('f2'),
          name: str('Editable'),
          desc: str('Click anything to edit. Visual + conversational.'),
        }),
        rec({
          key: str('f3'),
          name: str('Typed'),
          desc: str('Structural correctness guaranteed before render.'),
        }),
        rec({
          key: str('f4'),
          name: str('Offline'),
          desc: str('Runs entirely in the browser. No server needed.'),
        }),
        rec({
          key: str('f5'),
          name: str('Composable'),
          desc: str('Sections snap together. Reuse, remix, rebuild.'),
        }),
      ]),
    ),
  ];

  const edges: EdgeData[] = [
    ...currentApp.edges,
    edge({ kind: 1, name: 'name' }, { kind: 0 }, 'feat-name', Slot.SText),
    edge({ kind: 1, name: 'desc' }, { kind: 0 }, 'feat-desc', Slot.SText),
  ];

  const section = child(
    'features-section',
    stack(
      'features-section',
      Dir.DV,
      SpaceRank.Between,
      [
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
          text('feat-head', 'Everything you need', {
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
            'features_data',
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
      ],
      { pad: SpaceRank.Page },
    ),
    'aV',
    { pad: SpaceRank.Page },
  );

  kids.push(section);
  return {
    app: rebuildRoot(currentApp, kids, cells, edges),
    reply: 'Added a features section with 6 cards.',
  };
}

function addCTASection(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  const section = child(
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
          text('cta-sub', 'Start creating. No signup, no limits.', {
            step: '0',
            fg: 'ink-50',
            align: 'center',
          }),
          'aG',
          { step: '0', fg: 'ink-50', align: 'center' },
          Role.RBody,
        ),
        child(
          'cta-btn',
          button(
            'cta-btn',
            'Get Started',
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
      ],
      { pad: SpaceRank.Sections, align: 'center' },
    ),
    'bD',
    { pad: SpaceRank.Sections, align: 'center' },
  );

  kids.push(section);
  return { app: rebuildRoot(currentApp, kids), reply: 'Added a CTA section.' };
}

function enhanceHero(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  // Find hero text node and enhance it
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i].k;
    if (k.kind === 1 && kids[i].id.includes('hero')) {
      kids[i] = { ...kids[i], style: { ...k, step: '5', weight: '800' } };
    }
  }
  return {
    app: rebuildRoot(currentApp, kids),
    reply: 'Enhanced the hero section.',
  };
}

function enhanceCTA(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i].k;
    if (k.kind === 2 && kids[i].id.includes('cta')) {
      kids[i] = {
        ...kids[i],
        style: {
          ...kids[i].style,
          bg: 'ink-100',
          fg: 'paper-10',
          weight: '700',
        },
      };
    }
  }
  return {
    app: rebuildRoot(currentApp, kids),
    reply: 'Enhanced the CTA button.',
  };
}

function makeMinimal(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  // Increase spacing, reduce visual noise
  for (const kid of kids) {
    if (kid.style?.pad !== undefined && kid.style.pad < SpaceRank.Page) {
      kid.style = {
        ...kid.style,
        pad: Math.min(kid.style.pad + 1, SpaceRank.Page),
      };
    }
  }
  return {
    app: rebuildRoot(currentApp, kids),
    reply:
      'Made the design more minimal — increased whitespace, reduced noise.',
  };
}

function makeSpacious(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  for (const kid of kids) {
    if (kid.style?.pad !== undefined) {
      kid.style = {
        ...kid.style,
        pad: Math.min(kid.style.pad + 2, SpaceRank.Page),
      };
    }
  }
  return {
    app: rebuildRoot(currentApp, kids),
    reply: 'Added more breathing room between sections.',
  };
}

function makeBold(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  for (const kid of kids) {
    if (kid.style?.weight && Number(kid.style.weight) < 700) {
      kid.style = { ...kid.style, weight: '700' };
    }
  }
  return {
    app: rebuildRoot(currentApp, kids),
    reply: 'Made text bolder for more impact.',
  };
}

function makeCompact(currentApp: App): EditResult {
  const kids = getRootKids(currentApp);
  for (const kid of kids) {
    if (kid.style?.pad !== undefined && kid.style.pad > SpaceRank.Within) {
      kid.style = {
        ...kid.style,
        pad: Math.max(kid.style.pad - 1, SpaceRank.Within),
      };
    }
  }
  return {
    app: rebuildRoot(currentApp, kids),
    reply: 'Made the layout more compact.',
  };
}

function removeSectionByName(currentApp: App, name: string): EditResult {
  const kids = getRootKids(currentApp).filter((k) => !k.id.includes(name));
  return {
    app: rebuildRoot(currentApp, kids),
    reply: `Removed the ${name} section.`,
  };
}

function addGenericSection(currentApp: App, description: string): EditResult {
  const kids = getRootKids(currentApp);
  const sectionId = `section_${Date.now().toString(36)}`;
  const section = child(
    sectionId,
    stack(
      sectionId,
      Dir.DV,
      SpaceRank.Within,
      [
        child(
          `${sectionId}-head`,
          text(`${sectionId}-head`, description.slice(0, 60), {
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
          `${sectionId}-body`,
          text(`${sectionId}-body`, description, {
            step: '0',
            fg: 'ink-60',
            align: 'center',
          }),
          'aG',
          { step: '0', fg: 'ink-60', align: 'center' },
          Role.RBody,
        ),
      ],
      { pad: SpaceRank.Page, align: 'center' },
    ),
    'aV',
    { pad: SpaceRank.Page, align: 'center' },
  );
  kids.push(section);
  return {
    app: rebuildRoot(currentApp, kids),
    reply: `Added a new section: "${description.slice(0, 40)}..."`,
  };
}

// --- Helpers ---

function getRootKids(app: App): ChildEntry[] {
  const k = app.root.k;
  if (k.kind === 0) return k.kids;
  return [];
}

function rebuildRoot(
  currentApp: App,
  kids: ChildEntry[],
  cells?: Cell[],
  edges?: EdgeData[],
): App {
  const rootK = currentApp.root.k;
  const newRoot = {
    ...currentApp.root,
    k: { ...rootK, kids } as typeof rootK,
  };
  return {
    ...currentApp,
    root: newRoot,
    cells: cells || currentApp.cells,
    edges: edges || currentApp.edges,
  };
}
