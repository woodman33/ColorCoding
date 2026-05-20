import type { Graph, Node, Instruction, BodyDef } from '../types';

export function compile(graph: Graph): Instruction[] {
  const instructions: Instruction[] = [];

  const nodeMap = new Map<string, Node>();
  for (const n of graph.nodes) nodeMap.set(n.id, n);

  const outgoing = new Map<string, string[]>();
  const incoming = new Map<string, number>();
  for (const n of graph.nodes) {
    outgoing.set(n.id, []);
    incoming.set(n.id, 0);
  }

  for (const a of graph.arrows) {
    let fromNode: Node | null = null;
    let toNode: Node | null = null;
    for (const n of graph.nodes) {
      if (!fromNode && pointInBounds(a.from, n.bounds)) fromNode = n;
      if (!toNode && pointInBounds(a.to, n.bounds)) toNode = n;
    }
    if (fromNode && toNode && fromNode.id !== toNode.id) {
      outgoing.get(fromNode.id)!.push(toNode.id);
      incoming.set(toNode.id, incoming.get(toNode.id)! + 1);
    }
  }

  const queue: string[] = [];
  for (const [id, count] of incoming) {
    if (count === 0) queue.push(id);
  }

  const order: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    order.push(id);
    for (const next of outgoing.get(id) || []) {
      const newCount = incoming.get(next)! - 1;
      incoming.set(next, newCount);
      if (newCount === 0) queue.push(next);
    }
  }

  for (const id of order) {
    const node = nodeMap.get(id)!;
    const hasMultiply = node.symbols.some((s) => s.type === 'multiply');
    const hasEquals = node.symbols.some((s) => s.type === 'equals');

    if (node.children.length > 0 && hasMultiply) {
      const bodies: BodyDef[] = [];
      for (const child of node.children) {
        if (child.type === 'circle') {
          bodies.push({
            type: 'circle',
            x: child.bounds.x + child.bounds.w / 2,
            y: child.bounds.y + child.bounds.h / 2,
            r: Math.min(child.bounds.w, child.bounds.h) / 2,
            color: '#ff0044',
          });
        } else if (child.type === 'rect') {
          bodies.push({
            type: 'rect',
            x: child.bounds.x + child.bounds.w / 2,
            y: child.bounds.y + child.bounds.h / 2,
            w: child.bounds.w,
            h: child.bounds.h,
            color: '#ff0044',
          });
        }
      }
      instructions.push({
        operation: 'spawn',
        count: 10,
        bodies,
      });
    }

    if (hasEquals) {
      instructions.push({
        operation: 'render',
        count: 1,
        bodies: [],
      });
    }
  }

  return instructions;
}

function pointInBounds(p: { x: number; y: number }, b: { x: number; y: number; w: number; h: number }): boolean {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}
