import { describe, expect, it } from 'vitest';
import {
  app,
  cell,
  child,
  Dir,
  each,
  edge,
  FnKind,
  list,
  NodeKind,
  rec,
  Slot,
  SpaceRank,
  stack,
  str,
  text,
  tyList,
  tyRec,
  tyStr,
  ValKind,
} from '../ir';
import { fold, getCell, type Rt, resolveSlot, valToStr } from '../runtime';

describe('valToStr', () => {
  it('formats int', () => {
    expect(valToStr({ kind: ValKind.VInt, i: 42 })).toBe('42');
  });
  it('formats str', () => {
    expect(valToStr({ kind: ValKind.VStr, s: 'hi' })).toBe('hi');
  });
  it('formats bool', () => {
    expect(valToStr({ kind: ValKind.VBool, b: true })).toBe('true');
    expect(valToStr({ kind: ValKind.VBool, b: false })).toBe('false');
  });
  it('formats list', () => {
    expect(
      valToStr({
        kind: ValKind.VList,
        of: tyStr,
        items: [
          { kind: ValKind.VStr, s: 'a' },
          { kind: ValKind.VStr, s: 'b' },
        ],
      }),
    ).toBe('a, b');
  });
  it('formats rec', () => {
    expect(
      valToStr({
        kind: ValKind.VRec,
        fields: { name: { kind: ValKind.VStr, s: 'X' } },
      }),
    ).toBe('name: X');
  });
});

describe('fold', () => {
  it('folds empty app', () => {
    const root = stack('site', Dir.DV, SpaceRank.Between, []);
    const a = app([], [], root);
    const rt = fold(a);
    expect(rt.cells).toEqual({});
    expect(rt.slots).toEqual({});
  });

  it('folds cells with init values', () => {
    const root = stack('site', Dir.DV, SpaceRank.Between, []);
    const a = app([cell('counter', tyStr, str('hello'))], [], root);
    const rt = fold(a);
    expect(rt.cells.counter).toEqual({ kind: ValKind.VStr, s: 'hello' });
  });

  it('resolves edges from cell to slot', () => {
    const itemTy = tyRec([
      { name: 'key', ty: tyStr },
      { name: 'label', ty: tyStr },
    ]);
    const root = stack('site', Dir.DV, SpaceRank.Between, [
      child(
        'feat-list',
        each(
          'feat-list',
          'features',
          [child('feat-item', text('feat-item', '', { step: '0' }), 'a0')],
          { pad: SpaceRank.Within },
        ),
        'a0',
        { pad: SpaceRank.Within },
      ),
    ]);
    const a = app(
      [
        cell(
          'features',
          tyList(itemTy),
          list(itemTy, [
            rec({ key: str('f0'), label: str('Typed IR') }),
            rec({ key: str('f1'), label: str('Edge runtime') }),
          ]),
        ),
      ],
      [
        edge(
          { kind: 1, name: 'label' },
          { kind: FnKind.FIdStr },
          'feat-item',
          Slot.SText,
        ),
      ],
      root,
    );

    const rt = fold(a);

    // Slot for first item instance should resolve
    const slot0 = resolveSlot(rt, 'feat-list__0__feat-item', 'text');
    expect(slot0).toBe('Typed IR');

    const slot1 = resolveSlot(rt, 'feat-list__1__feat-item', 'text');
    expect(slot1).toBe('Edge runtime');
  });

  it('getCell returns default for missing cell', () => {
    const root = stack('site', Dir.DV, SpaceRank.Between, []);
    const rt = fold(app([], [], root));
    expect(getCell(rt, 'nonexistent')).toEqual({ kind: ValKind.VStr, s: '' });
  });

  it('resolveSlot returns empty for missing slot', () => {
    const root = stack('site', Dir.DV, SpaceRank.Between, []);
    const rt = fold(app([], [], root));
    expect(resolveSlot(rt, 'nope', 'text')).toBe('');
  });

  it('FUpper transforms value', () => {
    const itemTy = tyRec([
      { name: 'key', ty: tyStr },
      { name: 'name', ty: tyStr },
    ]);
    const root = stack('site', Dir.DV, SpaceRank.Between, [
      child(
        'list',
        each('list', 'data', [child('item', text('item', ''), 'a0')]),
        'a0',
      ),
    ]);
    const a = app(
      [
        cell(
          'data',
          tyList(itemTy),
          list(itemTy, [rec({ key: str('k'), name: str('hello') })]),
        ),
      ],
      [
        edge(
          { kind: 1, name: 'name' },
          { kind: FnKind.FUpper },
          'item',
          Slot.SText,
        ),
      ],
      root,
    );
    const rt = fold(a);
    expect(resolveSlot(rt, 'list__0__item', 'text')).toBe('HELLO');
  });
});
