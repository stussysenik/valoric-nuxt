// ============================================================
// VALORIC RUNTIME — fold(ledger) → Rt → render
// The evaluator that turns an App into a live page.
// Handles: cell init, edge wiring, each/repeater instantiation,
// field resolution within repeaters, screen switching.
// ============================================================

import {
  ActionData,
  type App,
  Bin,
  Cell,
  type CellId,
  type ChildEntry,
  Cols,
  Dir,
  EdgeData,
  type Expr,
  type Fn,
  NodeKind,
  type NodeKindData,
  Path,
  Role,
  Source,
  SpaceRank,
  Step,
  Style,
  type Ty,
  TyKind,
  type Val,
  ValKind,
  type VBool,
  type VInt,
  type VList,
  type VRec,
  VStr,
} from './ir';

// --- Rt: the runtime snapshot ---
export interface Rt {
  cells: Record<CellId, Val>;
  slots: Record<string, Record<string, string>>; // nodeId -> {slot -> value}
}

// --- Fold: build Rt from App ---
export function fold(app: App): Rt {
  const cells: Record<CellId, Val> = {};
  for (const c of app.cells) {
    cells[c.id] = c.init ? cloneVal(c.init) : defaultVal(c.ty);
  }
  const slots: Record<string, Record<string, string>> = {};

  // Resolve edges — some are global (SCell), some are per-item (SField in each)
  for (const e of app.edges) {
    if (e.src.kind === 0) {
      // SCell: global resolution
      const srcVal = cells[e.src.id] ?? { kind: ValKind.VStr, s: '' };
      const result = applyFn(e.fn, srcVal, cells);
      if (!slots[e.dst]) slots[e.dst] = {};
      slots[e.dst][e.slot === 0 ? 'text' : 'label'] = valToStr(result);
    }
    // SField edges are resolved during each-instantiation
  }

  // Walk tree to instantiate each/repeaters
  instantiateEach(app.root.k, app.root.id, app, cells, slots);

  return { cells, slots };
}

// --- Instantiate each nodes: resolve field edges per item ---
function instantiateEach(
  k: NodeKindData,
  id: string,
  app: App,
  cells: Record<CellId, Val>,
  slots: Record<string, Record<string, string>>,
) {
  switch (k.kind) {
    case NodeKind.NStack:
    case NodeKind.NGrid:
    case NodeKind.NScreen:
      for (const kid of k.kids) {
        instantiateEach(kid.k, kid.id, app, cells, slots);
      }
      break;
    case NodeKind.NEach: {
      const listVal = cells[k.src] ?? {
        kind: ValKind.VList,
        of: { kind: TyKind.TStr },
        items: [],
      };
      if (listVal.kind !== ValKind.VList) break;

      // Find SField edges that target this each's template kids
      const fieldEdges = app.edges.filter((e) => e.src.kind === 1);

      listVal.items.forEach((item, idx) => {
        const itemRec: VRec =
          item.kind === ValKind.VRec
            ? item
            : { kind: ValKind.VRec, fields: { value: item } };
        const instanceId = `${id}__${idx}`;

        // Resolve field edges for this item
        for (const e of fieldEdges) {
          const fieldName = e.src.kind === 1 ? e.src.name : '';
          const fieldVal = itemRec.fields[fieldName] ?? {
            kind: ValKind.VStr,
            s: '',
          };
          const result = applyFn(e.fn, fieldVal, cells);

          // The edge targets a template kid — map to instance
          const templateKid = findTemplateKid(k.kids, e.dst);
          if (templateKid) {
            const instanceKidId = `${instanceId}__${e.dst}`;
            if (!slots[instanceKidId]) slots[instanceKidId] = {};
            slots[instanceKidId][e.slot === 0 ? 'text' : 'label'] =
              valToStr(result);
          }
        }

        // Recurse into template kids for nested each
        for (const kid of k.kids) {
          instantiateEach(kid.k, `${instanceId}__${kid.id}`, app, cells, slots);
        }
      });
      break;
    }
  }
}

function findTemplateKid(
  kids: ChildEntry[],
  id: string,
): ChildEntry | undefined {
  for (const k of kids) {
    if (k.id === id) return k;
    const found = findTemplateKid(kidsOf(k.k), id);
    if (found) return found;
  }
  return undefined;
}

function kidsOf(k: NodeKindData): ChildEntry[] {
  switch (k.kind) {
    case NodeKind.NStack:
      return k.kids;
    case NodeKind.NEach:
      return k.kids;
    case NodeKind.NGrid:
      return k.kids;
    case NodeKind.NScreen:
      return k.kids;
    default:
      return [];
  }
}

function defaultVal(ty: Ty): Val {
  switch (ty.kind) {
    case TyKind.TInt:
      return { kind: ValKind.VInt, i: 0 };
    case TyKind.TStr:
      return { kind: ValKind.VStr, s: '' };
    case TyKind.TBool:
      return { kind: ValKind.VBool, b: false };
    case TyKind.TList:
      return { kind: ValKind.VList, of: ty.of, items: [] };
    case TyKind.TRec: {
      const fields: Record<string, Val> = {};
      for (const f of ty.fields) fields[f.name] = defaultVal(f.ty);
      return { kind: ValKind.VRec, fields };
    }
  }
}

function cloneVal(v: Val): Val {
  switch (v.kind) {
    case ValKind.VInt:
      return { kind: ValKind.VInt, i: v.i };
    case ValKind.VStr:
      return { kind: ValKind.VStr, s: v.s };
    case ValKind.VBool:
      return { kind: ValKind.VBool, b: v.b };
    case ValKind.VList:
      return { kind: ValKind.VList, of: v.of, items: v.items.map(cloneVal) };
    case ValKind.VRec: {
      const fields: Record<string, Val> = {};
      for (const k of Object.keys(v.fields)) fields[k] = cloneVal(v.fields[k]);
      return { kind: ValKind.VRec, fields };
    }
  }
}

function applyFn(fn: Fn, val: Val, _cells: Record<CellId, Val>): Val {
  switch (fn.kind) {
    case 0:
      return val; // FIdStr
    case 1: // FUpper
      return { kind: ValKind.VStr, s: valToStr(val).toUpperCase() };
    case 2: // FShowInt
      return { kind: ValKind.VStr, s: String((val as VInt).i) };
    case 3: // FShowBool
      return { kind: ValKind.VStr, s: (val as VBool).b ? 'yes' : 'no' };
    case 4: // FReadInt
      return { kind: ValKind.VInt, i: parseInt(valToStr(val)) || 0 };
    case 5: // FCount
      return { kind: ValKind.VInt, i: (val as VList).items.length };
    case 6: // FProject
      return (val as VRec).fields[fn.field] ?? { kind: ValKind.VStr, s: '' };
    case 7: {
      // FSort
      const items = [...(val as VList).items];
      items.sort((a, b) => {
        const av = valToStr(
          (a as VRec).fields[fn.field] ?? { kind: ValKind.VStr, s: '' },
        );
        const bv = valToStr(
          (b as VRec).fields[fn.field] ?? { kind: ValKind.VStr, s: '' },
        );
        return fn.dir === 0 ? av.localeCompare(bv) : bv.localeCompare(av);
      });
      return { kind: ValKind.VList, of: (val as VList).of, items };
    }
    case 8: // FFilter
      return {
        kind: ValKind.VList,
        of: (val as VList).of,
        items: (val as VList).items.filter((item) => {
          const fieldVal = (item as VRec).fields[fn.pred.field];
          return (
            valToStr(fieldVal ?? { kind: ValKind.VStr, s: '' }) ===
            valToStr(evalExpr(fn.pred.to, _cells))
          );
        }),
      };
    default:
      return val;
  }
}

function evalExpr(expr: Expr, cells: Record<CellId, Val>): Val {
  switch (expr.kind) {
    case 0:
      return expr.v; // XLit
    case 1:
      return cells[expr.c] ?? { kind: ValKind.VStr, s: '' }; // XCell
    case 2:
      return { kind: ValKind.VStr, s: '' }; // XField (needs repeater context)
    case 3: {
      // XBin
      const l = evalExpr(expr.l, cells);
      const r = evalExpr(expr.r, cells);
      const li = (l as VInt).i ?? (parseInt(valToStr(l)) || 0);
      const ri = (r as VInt).i ?? (parseInt(valToStr(r)) || 0);
      switch (expr.op) {
        case 0:
          return { kind: ValKind.VInt, i: li + ri };
        case 1:
          return { kind: ValKind.VInt, i: li - ri };
        case 2:
          return { kind: ValKind.VInt, i: li * ri };
        case 3:
          return { kind: ValKind.VInt, i: ri !== 0 ? Math.floor(li / ri) : 0 };
        case 4:
          return { kind: ValKind.VInt, i: ri !== 0 ? li % ri : 0 };
        default:
          return { kind: ValKind.VInt, i: 0 };
      }
    }
    case 4:
      return applyFn(expr.f, evalExpr(expr.of, cells), cells); // XFn
  }
  return { kind: ValKind.VStr, s: '' };
}

export function valToStr(v: Val): string {
  switch (v.kind) {
    case ValKind.VInt:
      return String(v.i);
    case ValKind.VStr:
      return v.s;
    case ValKind.VBool:
      return v.b ? 'true' : 'false';
    case ValKind.VList:
      return v.items.map(valToStr).join(', ');
    case ValKind.VRec:
      return Object.entries(v.fields)
        .map(([k, val]) => `${k}: ${valToStr(val)}`)
        .join(', ');
  }
}

// --- Walk: iterate all nodes in the tree ---
export function walkNodes(
  app: App,
  fn: (node: NodeKindData, id: string, parent?: ChildEntry) => void,
) {
  function walkNode(id: string, k: NodeKindData, parent?: ChildEntry) {
    fn(k, id, parent);
    const kids = kidsOf(k);
    for (const c of kids) walkNode(c.id, c.k, c);
  }
  walkNode(app.root.id, app.root.k);
}

// --- Resolve slot value for a node ---
export function resolveSlot(
  rt: Rt,
  nodeId: string,
  slot: 'text' | 'label',
): string {
  return rt.slots[nodeId]?.[slot] ?? '';
}

// --- Get cell value ---
export function getCell(rt: Rt, id: CellId): Val {
  return rt.cells[id] ?? { kind: ValKind.VStr, s: '' };
}
