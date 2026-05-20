import { useState, useCallback, useRef } from 'react';
import Toolbar, { type ColorMode } from './components/Toolbar';
import ExcalidrawCanvas from './canvas/ExcalidrawCanvas';
import PreviewPane from './components/PreviewPane';
import { compile } from './engine/Compiler';
import type { Graph, Instruction } from './types';

export default function App() {
  const [activeMode, setActiveMode] = useState<ColorMode>('blue');
  const [instructions, setInstructions] = useState<Instruction[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const graphRef = useRef<Graph>({ nodes: [], arrows: [] });

  const handleGraphChange = useCallback((graph: Graph) => {
    graphRef.current = graph;
  }, []);

  const handleRun = useCallback(() => {
    const graph = graphRef.current;
    const inst = compile(graph);
    setInstructions(inst);
    const newLogs: string[] = [];
    newLogs.push(`Compiled ${graph.nodes.length} nodes, ${graph.arrows.length} arrows`);
    for (const i of inst) {
      if (i.operation === 'spawn') {
        newLogs.push(`Spawn ${i.count}x ${i.bodies.length} bodies`);
      } else if (i.operation === 'render') {
        newLogs.push('Render output');
      }
    }
    setLogs(newLogs);
  }, []);

  const handleClear = useCallback(() => {
    setInstructions([]);
    setLogs([]);
    graphRef.current = { nodes: [], arrows: [] };
    window.location.reload();
  }, []);

  return (
    <div className="app">
      <Toolbar
        activeMode={activeMode}
        onModeChange={setActiveMode}
        onRun={handleRun}
        onClear={handleClear}
      />
      <ExcalidrawCanvas activeMode={activeMode} onGraphChange={handleGraphChange} />
      <PreviewPane instructions={instructions} logs={logs} />
    </div>
  );
}
