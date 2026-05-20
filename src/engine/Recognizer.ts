import type { ExcalidrawElement } from '@excalidraw/excalidraw/types/element/types';
import type { Node, Arrow, Graph, Geometry, Symbol, Bounds } from '../types';

const BLUE = '#0066ff';
const RED = '#ff0044';
const GREEN = '#00cc44';


function colorMatch(elColor: string | undefined, target: string): boolean {
  if (!elColor) return false;
  return elColor.toLowerCase() === target.toLowerCase();
}

function computeBounds(el: ExcalidrawElement): Bounds {
  return {
    x: el.x,
    y: el.y,
    w: el.width,
    h: el.height,
  };
}

function isRoughlyClosed(el: ExcalidrawElement): boolean {
  if (el.type !== 'freedraw' || !('points' in el)) return false;
  const pts = (el as any).points as [number, number][];
  if (!pts || pts.length < 3) return false;
  const first = pts[0];
  const last = pts[pts.length - 1];
  const dist = Math.hypot(first[0] - last[0], first[1] - last[1]);
  return dist < 30;
}

function boundsContain(outer: Bounds, inner: Bounds, padding = 20): boolean {
  return (
    inner.x >= outer.x - padding &&
    inner.y >= outer.y - padding &&
    inner.x + inner.w <= outer.x + outer.w + padding &&
    inner.y + inner.h <= outer.y + outer.h + padding
  );
}

function centerInside(outer: Bounds, inner: Bounds): boolean {
  const cx = inner.x + inner.w / 2;
  const cy = inner.y + inner.h / 2;
  return (
    cx >= outer.x &&
    cx <= outer.x + outer.w &&
    cy >= outer.y &&
    cy <= outer.y + outer.h
  );
}

function isArrowLike(el: ExcalidrawElement): boolean {
  if (el.type === 'arrow') return true;
  if (el.type === 'line') return true;
  if (el.type === 'freedraw' && 'points' in el) {
    const pts = (el as any).points as [number, number][];
    if (!pts || pts.length < 2) return false;
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    return total > 60 && !isRoughlyClosed(el);
  }
  return false;
}

function classifyRedGeometry(el: ExcalidrawElement): Geometry['type'] {
  if (el.type === 'ellipse') return 'circle';
  if (el.type === 'rectangle') return 'rect';
  return 'path';
}

function inferGreenSymbol(el: ExcalidrawElement, node: Node, arrows: Arrow[]): Symbol['type'] {
  const hasRedChildren = node.children.length > 0;
  if (hasRedChildren) return 'multiply';

  const isArrowTarget = arrows.some((a) => {
    const dx = a.to.x - (node.bounds.x + node.bounds.w / 2);
    const dy = a.to.y - (node.bounds.y + node.bounds.h / 2);
    return Math.hypot(dx, dy) < 80;
  });
  if (isArrowTarget) return 'equals';

  if (el.type === 'freedraw' && 'points' in el) {
    const pts = (el as any).points as [number, number][];
    if (pts && pts.length >= 2) {
      const minX = Math.min(...pts.map((p) => p[0]));
      const maxX = Math.max(...pts.map((p) => p[0]));
      const minY = Math.min(...pts.map((p) => p[1]));
      const maxY = Math.max(...pts.map((p) => p[1]));
      const w = maxX - minX;
      const h = maxY - minY;
      if (w > h * 2) return 'equals';
    }
  }

  if (el.type === 'text') {
    const text = ((el as any).text || '').trim();
    if (text === '=' || text === '==') return 'equals';
  }

  return 'unknown';
}

export function recognize(elements: readonly ExcalidrawElement[]): Graph {
  const nodes: Node[] = [];
  const arrows: Arrow[] = [];

  const blueElements = elements.filter((el) => colorMatch(el.strokeColor, BLUE));
  const redElements = elements.filter((el) => colorMatch(el.strokeColor, RED));
  const greenElements = elements.filter((el) => colorMatch(el.strokeColor, GREEN));

  const nodeCandidates: { el: ExcalidrawElement; bounds: Bounds }[] = [];

  for (const el of blueElements) {
    if (el.type === 'rectangle') {
      nodeCandidates.push({ el, bounds: computeBounds(el) });
    } else if (el.type === 'arrow' || el.type === 'line') {
      const b = computeBounds(el);
      arrows.push({
        id: el.id,
        from: { x: b.x, y: b.y + b.h / 2 },
        to: { x: b.x + b.w, y: b.y + b.h / 2 },
      });
    } else if (el.type === 'freedraw') {
      const b = computeBounds(el);
      const closed = isRoughlyClosed(el);
      const bigEnough = b.w >= 40 && b.h >= 40;
      const containsRed = redElements.some((r) => centerInside(b, computeBounds(r)));
      if ((closed && bigEnough) || containsRed) {
        nodeCandidates.push({ el, bounds: b });
      } else if (isArrowLike(el)) {
        const pts = (el as any).points as [number, number][];
        if (pts && pts.length >= 2) {
          arrows.push({
            id: el.id,
            from: { x: el.x + pts[0][0], y: el.y + pts[0][1] },
            to: { x: el.x + pts[pts.length - 1][0], y: el.y + pts[pts.length - 1][1] },
          });
        }
      }
    }
  }

  for (const { el, bounds } of nodeCandidates) {
    const node: Node = {
      id: el.id,
      bounds,
      children: [],
      symbols: [],
    };

    for (const red of redElements) {
      const rb = computeBounds(red);
      if (boundsContain(bounds, rb, 10)) {
        node.children.push({
          type: classifyRedGeometry(red),
          bounds: rb,
          sourceElementId: red.id,
        });
      }
    }

    nodes.push(node);
  }

  for (const node of nodes) {
    for (const green of greenElements) {
      const gb = computeBounds(green);
      if (boundsContain(node.bounds, gb, 10)) {
        const symType = inferGreenSymbol(green, node, arrows);
        node.symbols.push({
          type: symType,
          bounds: gb,
        });
      }
    }
  }

  return { nodes, arrows };
}
