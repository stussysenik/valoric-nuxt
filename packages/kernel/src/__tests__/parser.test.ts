import { describe, expect, it } from 'vitest';
import { NodeKind, Role } from '../ir';
import { parseIntent } from '../parser';

describe('parseIntent', () => {
  it('extracts name from "called" pattern', () => {
    const app = parseIntent('a saas called Pulse with typed IR');
    const title = findTextContent(app.root, 0);
    expect(title).toBe('Pulse');
  });

  it('extracts name from "named" pattern', () => {
    const app = parseIntent('a shop named Goods with hoodie cap');
    const title = findTextContent(app.root, 0);
    expect(title).toBe('Goods');
  });

  it('detects restaurant archetype', () => {
    const app = parseIntent('a restaurant called Marios with pizza pasta');
    expect(app.cells.length).toBeGreaterThan(0);
    // Menu cell should exist
    expect(app.cells.some((c) => c.id === 'menu')).toBe(true);
  });

  it('detects shop archetype', () => {
    const app = parseIntent('a shop called Goods with t-shirt hoodie');
    expect(app.cells.some((c) => c.id === 'products')).toBe(true);
  });

  it('detects saas archetype', () => {
    const app = parseIntent('a saas called Pulse with typed IR edge runtime');
    expect(app.cells.some((c) => c.id === 'features')).toBe(true);
  });

  it('detects portfolio archetype', () => {
    const app = parseIntent('a portfolio for Studio North with branding web');
    expect(app.cells.some((c) => c.id === 'proj')).toBe(true);
  });

  it('detects event archetype', () => {
    const app = parseIntent('an event called Merge 2025 with talks workshops');
    const title = findTextContent(app.root, 0);
    expect(title).toBe('Merge 2025');
  });

  it('detects fitness archetype', () => {
    const app = parseIntent('a fitness studio called Move with yoga HIIT');
    expect(app.cells.some((c) => c.id === 'classes')).toBe(true);
  });

  it('detects blog archetype', () => {
    const app = parseIntent('a blog called Notes with design code craft');
    expect(app.cells.some((c) => c.id === 'posts')).toBe(true);
  });

  it('falls back to landing for unknown archetype', () => {
    const app = parseIntent('a thing called Whatever with stuff');
    // Landing has no cells by default (no items parsed as features)
    expect(app.root.k.kind).toBe(NodeKind.NStack);
  });

  it('parses comma-separated items from "with" clause', () => {
    const app = parseIntent('a saas called X with foo, bar, baz');
    const featCell = app.cells.find((c) => c.id === 'features');
    if (featCell?.init && featCell.init.kind === 3) {
      expect(featCell.init.items).toHaveLength(3);
    }
  });

  it('parses "and"-separated items', () => {
    const app = parseIntent('a saas called X with foo and bar');
    const featCell = app.cells.find((c) => c.id === 'features');
    if (featCell?.init && featCell.init.kind === 3) {
      expect(featCell.init.items).toHaveLength(2);
    }
  });

  it('extracts email param', () => {
    const app = parseIntent(
      'a landing page for X with typed IR contact@test.com',
    );
    const allText = collectAllText(app.root);
    expect(allText.some((t) => t.includes('contact@test.com'))).toBe(true);
  });

  it('produces a valid tree with root stack', () => {
    const app = parseIntent('a saas called Test with features');
    expect(app.root.k.kind).toBe(NodeKind.NStack);
    expect(app.root.id).toBe('site');
  });

  it('each cell has matching edges', () => {
    const app = parseIntent('a restaurant called R with pizza pasta salad');
    // Each cell with list type should have edges wiring fields to nodes
    const listCells = app.cells.filter(
      (c) => c.ty.kind === 3 && c.ty.of.kind === 4,
    );
    for (const lc of listCells) {
      // Find the each node that references this cell
      const eachNode = findEachNode(app.root, lc.id);
      expect(eachNode).not.toBeNull();
    }
  });
});

// ── Helpers ──

function findTextContent(node: any, depth: number): string | null {
  if (node.k.kind === NodeKind.NText && depth <= 2) {
    return node.k.content;
  }
  const kids = getKids(node.k);
  for (const kid of kids) {
    const found = findTextContent({ k: kid.k }, depth + 1);
    if (found) return found;
  }
  return null;
}

function collectAllText(node: any): string[] {
  const result: string[] = [];
  function walk(n: any) {
    if (n.k.kind === NodeKind.NText) result.push(n.k.content);
    for (const kid of getKids(n.k)) walk({ k: kid.k });
  }
  walk(node);
  return result;
}

function getKids(k: any): any[] {
  if (
    k.kind === NodeKind.NStack ||
    k.kind === NodeKind.NGrid ||
    k.kind === NodeKind.NEach
  ) {
    return k.kids || [];
  }
  return [];
}

function findEachNode(node: any, srcId: string): any {
  if (node.k.kind === NodeKind.NEach && node.k.src === srcId) return node;
  for (const kid of getKids(node.k)) {
    const found = findEachNode({ k: kid.k }, srcId);
    if (found) return found;
  }
  return null;
}
