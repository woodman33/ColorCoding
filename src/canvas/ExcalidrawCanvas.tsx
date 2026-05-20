import { useRef, useCallback, useState, useEffect } from 'react';
import { Excalidraw } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types/types';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/types/element/types';
import { recognize } from '../engine/Recognizer';
import type { ColorMode } from '../components/Toolbar';
import type { Graph, Node as GraphNode } from '../types';

const COLOR_MAP: Record<ColorMode, string> = {
  blue: '#0066ff',
  red: '#ff0044',
  green: '#00cc44',
  yellow: '#ffcc00',
};

function toolForMode(mode: ColorMode): 'rectangle' | 'ellipse' | 'freedraw' {
  if (mode === 'blue') return 'rectangle';
  if (mode === 'red') return 'ellipse';
  return 'freedraw';
}

interface ExcalidrawCanvasProps {
  activeMode: ColorMode;
  onGraphChange: (graph: Graph) => void;
}

export default function ExcalidrawCanvas({ activeMode, onGraphChange }: ExcalidrawCanvasProps) {
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const initializedRef = useRef(false);
  const onGraphChangeRef = useRef(onGraphChange);
  const activeModeRef = useRef(activeMode);
  const overlayRafRef = useRef<number | null>(null);
  const lastElementsVersionRef = useRef<string>('');
  const [overlayNodes, setOverlayNodes] = useState<GraphNode[]>([]);

  useEffect(() => {
    onGraphChangeRef.current = onGraphChange;
  }, [onGraphChange]);

  useEffect(() => {
    activeModeRef.current = activeMode;
  }, [activeMode]);

  const handleAPI = useCallback((api: ExcalidrawImperativeAPI) => {
    apiRef.current = api;
    if (initializedRef.current) return;
    initializedRef.current = true;
    setTimeout(() => {
      const a = apiRef.current;
      if (!a) return;
      const mode = activeModeRef.current;
      a.updateScene({
        appState: {
          theme: 'dark',
          viewBackgroundColor: '#0c0c0c',
          currentItemStrokeColor: COLOR_MAP[mode],
          currentItemBackgroundColor: mode === 'red' ? COLOR_MAP[mode] : 'transparent',
          currentItemStrokeWidth: 2,
          currentItemRoughness: 1,
        },
      });
      a.setActiveTool({ type: toolForMode(mode) });
    }, 0);
  }, []);

  useEffect(() => {
    if (!initializedRef.current) return;
    const id = setTimeout(() => {
      const a = apiRef.current;
      if (!a) return;
      a.updateScene({
        appState: {
          currentItemStrokeColor: COLOR_MAP[activeMode],
          currentItemBackgroundColor: activeMode === 'red' ? COLOR_MAP[activeMode] : 'transparent',
        },
      });
      a.setActiveTool({ type: toolForMode(activeMode) });
    }, 0);
    return () => clearTimeout(id);
  }, [activeMode]);

  const handleChange = useCallback((elements: readonly ExcalidrawElement[]) => {
    const version = elements.length + ':' + elements.map((e) => e.id + e.version).join('|');
    if (version === lastElementsVersionRef.current) return;
    lastElementsVersionRef.current = version;

    if (overlayRafRef.current !== null) cancelAnimationFrame(overlayRafRef.current);
    overlayRafRef.current = requestAnimationFrame(() => {
      const g = recognize(elements);
      onGraphChangeRef.current(g);
      setOverlayNodes(g.nodes);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (overlayRafRef.current !== null) cancelAnimationFrame(overlayRafRef.current);
    };
  }, []);

  return (
    <div className="excalidraw-wrapper">
      <Excalidraw
        excalidrawAPI={handleAPI}
        onChange={handleChange}
        theme="dark"
        UIOptions={{
          canvasActions: {
            changeViewBackgroundColor: false,
            clearCanvas: false,
            export: false,
            loadScene: false,
            saveToActiveFile: false,
            saveAsImage: false,
            toggleTheme: false,
          },
        }}
      />
      <div className="overlay-layer">
        {overlayNodes.map((node) => (
          <div
            key={node.id}
            className="node-indicator"
            style={{
              left: node.bounds.x,
              top: node.bounds.y,
              width: node.bounds.w,
              height: node.bounds.h,
            }}
          >
            <span className="node-label">NODE</span>
          </div>
        ))}
      </div>
    </div>
  );
}
