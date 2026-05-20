import { useEffect, useRef } from 'react';
import { PreviewEngine } from '../engine/PreviewEngine';
import type { Instruction } from '../types';

interface PreviewPaneProps {
  instructions: Instruction[];
  logs: string[];
}

export default function PreviewPane({ instructions, logs }: PreviewPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PreviewEngine | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const engine = new PreviewEngine();
    engine.mount(containerRef.current);
    engineRef.current = engine;
    return () => {
      engine.unmount();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (engineRef.current && instructions.length > 0) {
      engineRef.current.execute(instructions);
    }
  }, [instructions]);

  return (
    <div className="preview-pane">
      <div ref={containerRef} className="preview-viewport" />
      <div className="preview-console">
        {logs.map((log, i) => (
          <div key={i} className="console-line">
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}
