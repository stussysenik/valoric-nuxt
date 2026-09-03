import { describe, expect, it } from 'vitest';
import {
  app,
  bool,
  button,
  Cols,
  cell,
  child,
  Dir,
  each,
  edge,
  grid,
  img,
  input,
  int,
  list,
  NodeKind,
  Role,
  rec,
  SpaceRank,
  stack,
  str,
  text,
  tyList,
  tyRec,
  tyStr,
} from '../ir';

describe('IR constructors', () => {
  it('str/int/bool produce correct Val shapes', () => {
    expect(str('hi')).toEqual({ kind: 1, s: 'hi' });
    expect(int(42)).toEqual({ kind: 0, i: 42 });
    expect(bool(true)).toEqual({ kind: 2, b: true });
  });

  it('list wraps items with type', () => {
    const l = list(tyStr, [str('a'), str('b')]);
    expect(l.kind).toBe(3);
    expect(l.items).toHaveLength(2);
  });

  it('rec builds field map', () => {
    const r = rec({ name: str('Axiom'), count: int(5) });
    expect(r.fields.name).toEqual({ kind: 1, s: 'Axiom' });
    expect(r.fields.count).toEqual({ kind: 0, i: 5 });
  });

  it('tyRec preserves field order', () => {
    const ty = tyRec([
      { name: 'key', ty: tyStr },
      { name: 'val', ty: tyStr },
    ]);
    expect(ty.fields.map((f) => f.name)).toEqual(['key', 'val']);
  });

  it('cell with init', () => {
    const c = cell('data', tyList(tyStr), list(tyStr, [str('x')]));
    expect(c.id).toBe('data');
    expect(c.init?.kind).toBe(3);
  });
});

describe('Node builders', () => {
  it('text node has NText kind + content', () => {
    const n = text('t1', 'Hello', { step: '2' }, Role.RHead);
    expect(n.k.kind).toBe(NodeKind.NText);
    expect((n.k as any).content).toBe('Hello');
    expect(n.role).toBe(Role.RHead);
  });

  it('stack node has kids', () => {
    const n = stack('s1', Dir.DV, SpaceRank.Within, [
      child('c1', text('c1', 'A'), 'a0'),
    ]);
    expect(n.k.kind).toBe(NodeKind.NStack);
    expect((n.k as any).kids).toHaveLength(1);
  });

  it('each node references a cell', () => {
    const n = each('e1', 'items', []);
    expect(n.k.kind).toBe(NodeKind.NEach);
    expect((n.k as any).src).toBe('items');
  });

  it('grid node has columns', () => {
    const n = grid('g1', Cols.C3, SpaceRank.Between, []);
    expect(n.k.kind).toBe(NodeKind.NGrid);
  });

  it('button node has action', () => {
    const n = button('b1', 'Click', { kind: 0, cell: 'c', to: str('x') });
    expect(n.k.kind).toBe(NodeKind.NButton);
  });

  it('input node has placeholder', () => {
    const n = input('i1', 'field', 'Type here');
    expect(n.k.kind).toBe(NodeKind.NInput);
    expect((n.k as any).placeholder).toBe('Type here');
  });

  it('img node has src + alt', () => {
    const n = img('im1', 'photo.jpg', 'A photo');
    expect(n.k.kind).toBe(NodeKind.NImg);
  });
});

describe('child + edge', () => {
  it('child wraps node with pos + style + role', () => {
    const node = text('x', 'Hi');
    const c = child('x', node, 'a0', { step: '1' }, Role.RBody);
    expect(c.id).toBe('x');
    expect(c.pos).toBe('a0');
    expect(c.style?.step).toBe('1');
    expect(c.role).toBe(Role.RBody);
  });

  it('edge wires source to destination slot', () => {
    const e = edge({ kind: 1, name: 'title' }, { kind: 0 }, 'node1');
    expect(e.dst).toBe('node1');
    expect(e.slot).toBe(0);
  });
});

describe('app', () => {
  it('app bundles cells + edges + root', () => {
    const root = stack('site', Dir.DV, SpaceRank.Between, []);
    const a = app([], [], root);
    expect(a.v).toBe(0);
    expect(a.cells).toEqual([]);
    expect(a.root.id).toBe('site');
  });
});
