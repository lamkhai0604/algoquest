export interface VisualMarker {
  index: number;
  label: string;
}

export interface VisualVariable {
  name: string;
  value: string;
}

/** A question asked before a step is shown; `hides` names the variables it keeps hidden. */
export interface Prediction {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  hides?: string[] | null;
}

/** What the visualizer draws for one step (cells, markers, variables). */
export interface Visual {
  cells: string[];
  markers?: VisualMarker[] | null;
  vars?: VisualVariable[] | null;
  predict?: Prediction | null;
  /** Indices of the two cells whose values this step exchanged. */
  swap?: [number, number] | null;
  /** Linked list: for each cell, the index its next points to, or -1 for null. */
  next?: number[] | null;
  /** Binary tree in array positions: children of i are 2i + 1 and 2i + 2; "" is no node. */
  tree?: boolean | null;
  /** Graph (D-060): pairs of cell indices; the cells are the vertices. */
  edges?: number[][] | null;
  /** Draw each edge as an arrow from its first vertex to its second. */
  directed?: boolean | null;
  /** Vertices drawn as visited. */
  visited?: number[] | null;
  /** [column, row] of each vertex on a 7 by 5 grid; a circle when absent. */
  positions?: number[][] | null;
  /** Edges this step travels, drawn highlighted (D-061). */
  activeEdges?: number[][] | null;
  /** The queue as vertex indices, front first, drawn as a strip (D-061). */
  queue?: number[] | null;
  /** Each vertex's ring (distance from the start), or -1; colours the vertices (D-061). */
  rings?: number[] | null;
  /** [start, end] of a range of cells to shade, such as a sliding window (D-063). */
  window?: number[] | null;
  /** A stack drawn as a strip, bottom first (D-065). */
  stack?: string[] | null;
  /** Makes a graph step an interactive BFS/DFS explorer (D-064). */
  explore?: boolean | null;
  /** One [start, end] per cell, drawn as bars on a time axis (D-066). */
  intervals?: number[][] | null;
  /** Indexes of kept intervals (D-066). */
  chosen?: number[] | null;
  /** A point in time drawn as a vertical sweep line (D-066). */
  line?: number | null;
  /** One label per edge, such as its cost (D-069). */
  weights?: string[] | null;
  /** Draws the cells as a table with this many rows (D-068). */
  rows?: number | null;
  rowLabels?: string[] | null;
  columnLabels?: string[] | null;
  /** Indexes of the cells this step reads, shaded (D-068). */
  reads?: number[] | null;
  /** Recursive calls drawn as a staircase, one box per call (D-078). */
  calls?: VisualCall[] | null;
  /** A system design diagram drawn in 3D (D-079); `cells` is then empty. */
  arch?: VisualArch | null;
  /** Objects drawn as cards with their fields, `cells` is then empty (T-758). */
  objects?: VisualObject[] | null;
  /** Reference variables and the object each points to (T-758). */
  refs?: VisualRef[] | null;
  /** The field this step changed, as `id.field`, drawn highlighted (T-758). */
  changed?: string | null;
}

/** One object in an object diagram (T-758). */
export interface VisualObject {
  id: string;
  /** The class name shown in the card header. */
  type: string;
  fields: { name: string; value: string }[];
}

/** A reference variable; `to` is an object id, or null for no object (T-758). */
export interface VisualRef {
  name: string;
  to: string | null;
}

/** A system design diagram (D-079). */
export interface VisualArch {
  nodes: VisualComponent[];
  /** Pairs of component indexes joined by a line. */
  links: number[][];
  /** The components one request passes through in this step, in order. */
  path?: number[] | null;
  /** The request is lost at the last component of the path. */
  drop?: boolean | null;
  /** Other requests moving at the same time (T-645). */
  flows?: VisualFlow[] | null;
}

/** Another request moving at the same time as the main path (T-645). */
export interface VisualFlow {
  path: number[];
  /** The request is lost or refused at the last component of its path. */
  drop?: boolean | null;
}

/** One component of a system design diagram (D-079). */
export interface VisualComponent {
  kind: "client" | "dns" | "cdn" | "lb" | "server" | "cache" | "db" | "queue";
  label: string;
  /** Column 0 to 10 and row 0 to 8 on the floor grid. */
  x: number;
  y: number;
  /** Overloaded or failed. */
  state?: "hot" | "down" | null;
  /** A short note shown above the label, such as "locked" (T-645). */
  note?: string | null;
}

/** One recursive call in the staircase (D-078). */
export interface VisualCall {
  text: string;
  /** 0 for the first call; each level deeper is indented one step. */
  depth: number;
  /** Running now, waiting for a call it made, or finished. */
  state: "active" | "waiting" | "done";
  /** What the call returned, once it has. */
  result?: string | null;
}

export interface WalkthroughStep {
  title: string;
  body: string;
  code?: string | null;
  /** First and last line (from 1) of the code in view that this step runs (D-077). */
  lines?: number[] | null;
  visual?: Visual | null;
}

export interface QuickCheckQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

/** The summary card shown on a design pattern lesson (D-098). */
export interface PatternCard {
  name: string;
  category: "creational" | "structural" | "behavioral";
  intent: string;
  alsoKnownAs: string[];
  useWhen: string[];
  skipWhen: string[];
  jdk: { name: string; note: string };
  sources: string[];
  related: { pattern: string; difference: string }[];
}

export interface Lesson {
  level: number;
  title: string;
  markdown: string;
  walkthrough: WalkthroughStep[];
  quickCheck: QuickCheckQuestion[];
  /** An intuition question on the Understand step; answered for no XP. */
  intuition?: Prediction | null;
  /** Whether this player has finished the quick check (D-041). */
  quickCheckDone: boolean;
  /** Present on design pattern lessons only. */
  patternCard?: PatternCard | null;
}

export interface QuickCheckResult {
  correct: boolean[];
  done: boolean;
  xpGained: number;
  levelXp: number;
  levelTarget: number;
}
