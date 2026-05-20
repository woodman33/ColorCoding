export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  id: string;
  color: 'blue' | 'red' | 'green' | 'yellow';
  points: Point[];
}

export interface Bounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Geometry {
  type: 'circle' | 'rect' | 'path';
  bounds: Bounds;
  sourceElementId: string;
}

export interface Symbol {
  type: 'multiply' | 'equals' | 'unknown';
  bounds: Bounds;
}

export interface Node {
  id: string;
  bounds: Bounds;
  children: Geometry[];
  symbols: Symbol[];
}

export interface Arrow {
  id: string;
  from: Point;
  to: Point;
}

export interface BodyDef {
  type: 'circle' | 'rect';
  x: number;
  y: number;
  r?: number;
  w?: number;
  h?: number;
  color: string;
}

export interface Instruction {
  operation: 'spawn' | 'render';
  count: number;
  bodies: BodyDef[];
}

export interface Graph {
  nodes: Node[];
  arrows: Arrow[];
}
