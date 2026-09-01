/**
 * Valoric IR — the interlingua.
 *
 * An app is a typed document: `cells` (data) + `edges` (wiring) + `root` (tree).
 * The renderer walks the closed NodeKind set. The runtime folds cells into slots.
 * Nothing else reaches into app structure — this is the one contract.
 *
 * Reading order: App → Node → NodeKindData → Cell → EdgeData → Style → Role.
 */
export type NodeId = string;
export type CellId = string;

export enum Dir {
  DH,
  DV,
}
export enum Cols {
  C2,
  C3,
  C4,
  C6,
}
export enum SpaceRank {
  Micro,
  Inline,
  Within,
  GroupPad,
  Between,
  Sections,
  Page,
}

export enum TyKind {
  TInt,
  TStr,
  TBool,
  TList,
  TRec,
}
export interface TyInt {
  kind: TyKind.TInt;
}
export interface TyStr {
  kind: TyKind.TStr;
}
export interface TyBool {
  kind: TyKind.TBool;
}
export interface TyList {
  kind: TyKind.TList;
  of: Ty;
}
export interface TyRec {
  kind: TyKind.TRec;
  fields: { name: string; ty: Ty }[];
}
export type Ty = TyInt | TyStr | TyBool | TyList | TyRec;

export enum ExprKind {
  XLit,
  XCell,
  XField,
  XBin,
  XFn,
}
export interface XLit {
  kind: ExprKind.XLit;
  v: Val;
}
export interface XCell {
  kind: ExprKind.XCell;
  c: CellId;
}
export interface XField {
  kind: ExprKind.XField;
  name: string;
}
export interface XBin {
  kind: ExprKind.XBin;
  op: Bin;
  l: Expr;
  r: Expr;
}
export interface XFn {
  kind: ExprKind.XFn;
  f: Fn;
  of: Expr;
}
export type Expr = XLit | XCell | XField | XBin | XFn;

export enum Bin {
  BAdd,
  BSub,
  BMul,
  BDiv,
  BMod,
}
export enum FnKind {
  FIdStr,
  FUpper,
  FShowInt,
  FShowBool,
  FReadInt,
  FCount,
  FProject,
  FSort,
  FFilter,
}
export interface FIdStr {
  kind: FnKind.FIdStr;
}
export interface FUpper {
  kind: FnKind.FUpper;
}
export interface FShowInt {
  kind: FnKind.FShowInt;
}
export interface FShowBool {
  kind: FnKind.FShowBool;
}
export interface FReadInt {
  kind: FnKind.FReadInt;
}
export interface FCount {
  kind: FnKind.FCount;
}
export interface FProject {
  kind: FnKind.FProject;
  field: string;
}
export interface FSort {
  kind: FnKind.FSort;
  field: string;
  dir: Ord;
}
export interface FFilter {
  kind: FnKind.FFilter;
  pred: Pred;
}
export type Fn =
  | FIdStr
  | FUpper
  | FShowInt
  | FShowBool
  | FReadInt
  | FCount
  | FProject
  | FSort
  | FFilter;

export enum Ord {
  Up,
  Down,
}
export interface Pred {
  field: string;
  to: Expr;
}

export enum ValKind {
  VInt,
  VStr,
  VBool,
  VList,
  VRec,
}
export interface VInt {
  kind: ValKind.VInt;
  i: number;
}
export interface VStr {
  kind: ValKind.VStr;
  s: string;
}
export interface VBool {
  kind: ValKind.VBool;
  b: boolean;
}
export interface VList {
  kind: ValKind.VList;
  of: Ty;
  items: Val[];
}
export interface VRec {
  kind: ValKind.VRec;
  fields: Record<string, Val>;
}
export type Val = VInt | VStr | VBool | VList | VRec;

export enum Slot {
  SText,
  SLabel,
}

export enum SourceKind {
  SCell,
  SField,
}
export interface SCell {
  kind: SourceKind.SCell;
  id: CellId;
}
export interface SField {
  kind: SourceKind.SField;
  name: string;
}
export type Source = SCell | SField;

export interface EdgeData {
  src: Source;
  fn: Fn;
  dst: NodeId;
  slot: Slot;
}

export enum ActionKind {
  ASet,
  AToggle,
  AIncr,
  AAppend,
  ADrop,
  APatch,
  AMove,
}
export interface ASet {
  kind: ActionKind.ASet;
  cell: CellId;
  to: Val;
}
export interface AToggle {
  kind: ActionKind.AToggle;
  path: Path;
}
export interface AIncr {
  kind: ActionKind.AIncr;
  cell: CellId;
}
export interface AAppend {
  kind: ActionKind.AAppend;
  list: CellId;
  seq: CellId;
  fields: AField[];
}
export interface ADrop {
  kind: ActionKind.ADrop;
  list: CellId;
  key: Expr;
}
export interface APatch {
  kind: ActionKind.APatch;
  path: Path;
  to: Val;
}
export interface AMove {
  kind: ActionKind.AMove;
  from: CellId;
  to: CellId;
  key: string;
  before: string | null;
}
export type ActionData =
  | ASet
  | AToggle
  | AIncr
  | AAppend
  | ADrop
  | APatch
  | AMove;

export interface AField {
  name: string;
  from: Expr;
}

export interface Path {
  root: CellId;
  steps: Step[];
}
export enum StepKind {
  PKey,
  PField,
  PRow,
}
export interface PKey {
  kind: StepKind.PKey;
  k: string;
}
export interface PField {
  kind: StepKind.PField;
  name: string;
}
export interface PRow {
  kind: StepKind.PRow;
}
export type Step = PKey | PField | PRow;

/** Visual styling resolved from design tokens. No hex/px literals. */
export interface Style {
  align?: 'left' | 'center' | 'right';
  bg?: string;
  border?: string;
  family?: string;
  fg?: string;
  label?: boolean; // render as an editorial section flag (tracked, uppercase)
  media?: boolean; // render as a textured monochrome media placeholder
  measure?: string;
  motion?: string;
  pad?: SpaceRank;
  radius?: string;
  shadow?: string;
  step?: string;
  track?: string;
  weight?: string;
}

/** Semantic role drives typography + spacing. Closed set. */
export enum Role {
  RHead,
  RSub,
  RBody,
  RNote,
  RNav,
  RItem,
  RMedia,
  RVal,
  RNone,
}

/** The 7 node constructors. A new kind is the only extension point. */
export enum NodeKind {
  NStack,
  NText,
  NButton,
  NInput,
  NEach,
  NImg,
  NGrid,
  NScreen,
  NCheckout,
}

export interface NStack {
  kind: NodeKind.NStack;
  dir: Dir;
  gap: SpaceRank;
  kids: ChildEntry[];
}
export interface NText {
  kind: NodeKind.NText;
  content: string;
}
export interface NButton {
  kind: NodeKind.NButton;
  label: string;
  act: ActionData;
}
export interface NInput {
  kind: NodeKind.NInput;
  cell: CellId;
  placeholder: string;
}
export interface NEach {
  kind: NodeKind.NEach;
  src: CellId;
  kids: ChildEntry[];
}
export interface NImg {
  kind: NodeKind.NImg;
  src: string;
  alt: string;
}
export interface NGrid {
  kind: NodeKind.NGrid;
  c: Cols;
  gap: SpaceRank;
  kids: ChildEntry[];
}
export interface NScreen {
  kind: NodeKind.NScreen;
  at: CellId;
  kids: ChildEntry[];
}
export interface NCheckout {
  kind: NodeKind.NCheckout;
  label: string;
  list: CellId;
}
export type NodeKindData =
  | NStack
  | NText
  | NButton
  | NInput
  | NEach
  | NImg
  | NGrid
  | NScreen
  | NCheckout;

/** A child node in a container. Layout coords (x/y/w/h) are optional. */
export interface ChildEntry {
  id: NodeId;
  pos: string;
  k: NodeKindData;
  style?: Style;
  role?: Role;
  x?: number | null;
  y?: number | null;
  w?: number | null;
  h?: number | null;
}

/** A single node in the document tree. */
export interface Node {
  id: NodeId;
  k: NodeKindData;
  style?: Style;
  role?: Role;
}

/** A typed data cell — the source for `each` repetition. */
export interface Cell {
  id: CellId;
  ty: Ty;
  init?: Val;
}

/** The complete app document: data + wiring + tree. This is the interlingua. */
export interface App {
  v: 0;
  cells: Cell[];
  edges: EdgeData[];
  root: Node;
}

export const str = (s: string): VStr => ({ kind: ValKind.VStr, s });
export const int = (i: number): VInt => ({ kind: ValKind.VInt, i });
export const bool = (b: boolean): VBool => ({ kind: ValKind.VBool, b });
export const list = (of: Ty, items: Val[]): VList => ({
  kind: ValKind.VList,
  of,
  items,
});
export const rec = (fields: Record<string, Val>): VRec => ({
  kind: ValKind.VRec,
  fields,
});

export const tyStr: TyStr = { kind: TyKind.TStr };
export const tyInt: TyInt = { kind: TyKind.TInt };
export const tyBool: TyBool = { kind: TyKind.TBool };
export const tyList = (of: Ty): TyList => ({ kind: TyKind.TList, of });
export const tyRec = (fields: { name: string; ty: Ty }[]): TyRec => ({
  kind: TyKind.TRec,
  fields,
});

export const cell = (id: string, ty: Ty, init?: Val): Cell => ({
  id,
  ty,
  init,
});

export const text = (
  id: string,
  content: string,
  style?: Style,
  role?: Role,
): Node => ({
  id,
  k: { kind: NodeKind.NText, content },
  style,
  role,
});

export const stack = (
  id: string,
  dir: Dir,
  gap: SpaceRank,
  kids: ChildEntry[],
  style?: Style,
  role?: Role,
): Node => ({
  id,
  k: { kind: NodeKind.NStack, dir, gap, kids },
  style,
  role,
});

export const button = (
  id: string,
  label: string,
  act: ActionData,
  style?: Style,
): Node => ({
  id,
  k: { kind: NodeKind.NButton, label, act },
  style,
});

export const input = (
  id: string,
  cellId: string,
  placeholder: string,
  style?: Style,
): Node => ({
  id,
  k: { kind: NodeKind.NInput, cell: cellId, placeholder },
  style,
});

export const each = (
  id: string,
  src: CellId,
  kids: ChildEntry[],
  style?: Style,
  role?: Role,
): Node => ({
  id,
  k: { kind: NodeKind.NEach, src, kids },
  style,
  role,
});

export const img = (
  id: string,
  src: string,
  alt: string,
  style?: Style,
): Node => ({
  id,
  k: { kind: NodeKind.NImg, src, alt },
  style,
});

export const grid = (
  id: string,
  c: Cols,
  gap: SpaceRank,
  kids: ChildEntry[],
  style?: Style,
): Node => ({
  id,
  k: { kind: NodeKind.NGrid, c, gap, kids },
  style,
});

export const screen = (
  id: string,
  at: CellId,
  kids: ChildEntry[],
  style?: Style,
): Node => ({
  id,
  k: { kind: NodeKind.NScreen, at, kids },
  style,
});

export const checkout = (
  id: string,
  label: string,
  list: CellId,
  style?: Style,
): Node => ({
  id,
  k: { kind: NodeKind.NCheckout, label, list },
  style,
});

export const child = (
  id: string,
  node: Node | NodeKindData,
  pos: string,
  style?: Style,
  role?: Role,
): ChildEntry => ({
  id,
  pos,
  k: 'k' in node ? node.k : node,
  style: style ?? ('k' in node ? node.style : undefined),
  role: role ?? ('k' in node ? node.role : undefined),
});

export const edge = (
  src: Source,
  fn: Fn,
  dst: string,
  slot: Slot = Slot.SText,
): EdgeData => ({
  src,
  fn,
  dst,
  slot,
});

export const app = (cells: Cell[], edges: EdgeData[], root: Node): App => ({
  v: 0,
  cells,
  edges,
  root,
});
