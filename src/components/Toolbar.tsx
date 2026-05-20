import { Play, Trash2, PenTool, Circle, Square, Type } from 'lucide-react';

export type ColorMode = 'blue' | 'red' | 'green' | 'yellow';

interface ToolbarProps {
  activeMode: ColorMode;
  onModeChange: (mode: ColorMode) => void;
  onRun: () => void;
  onClear: () => void;
}

const MODES: { mode: ColorMode; label: string; color: string; icon: React.ReactNode }[] = [
  { mode: 'blue', label: 'Structure', color: '#0066ff', icon: <Square size={20} /> },
  { mode: 'red', label: 'Geometry', color: '#ff0044', icon: <Circle size={20} /> },
  { mode: 'green', label: 'Logic', color: '#00cc44', icon: <PenTool size={20} /> },
  { mode: 'yellow', label: 'Annotate', color: '#ffcc00', icon: <Type size={20} /> },
];

export default function Toolbar({ activeMode, onModeChange, onRun, onClear }: ToolbarProps) {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        {MODES.map((m) => (
          <button
            key={m.mode}
            className={`toolbar-btn ${activeMode === m.mode ? 'active' : ''}`}
            onClick={() => onModeChange(m.mode)}
            title={m.label}
            style={{ color: m.color }}
          >
            <span className="toolbar-icon">{m.icon}</span>
          </button>
        ))}
      </div>
      <div className="toolbar-divider" />
      <div className="toolbar-group">
        <button className="toolbar-btn run" onClick={onRun} title="Run">
          <Play size={20} />
        </button>
        <button className="toolbar-btn clear" onClick={onClear} title="Clear">
          <Trash2 size={20} />
        </button>
      </div>
    </div>
  );
}
