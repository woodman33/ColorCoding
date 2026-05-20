# CLAUDE.md (Color Coding)

Local developer guide and instructions for the Color Coding project.

## Commands

- **Development Server**: `npm run dev` (starts on port `5175`)
- **Production Build**: `npm run build`
- **Preview Build**: `npm run preview`
- **Lint/Type-check**: `npx tsc`

## Architecture & Code Conventions

- **State Management**: React `useState` and `useRef` (mainly used for the mutable Matter.js canvas and fast canvas version updates in `ExcalidrawCanvas`).
- **Styles**: Defined inside `src/styles.css`.
- **Excalidraw & Matter.js integration**:
  - Excalidraw operates in `theme: 'dark'` with custom background `#0c0c0c`.
  - The recognition loop uses `requestAnimationFrame` to parse shape changes on-the-fly and update the active graph without blocking.
  - The compiler runs topological sorting (Kahn's algorithm) based on directed arrows drawn from/to node boundaries.
  - The preview engine initializes a clean Matter.js world with gravity and boundary constraints.

## Git Integration

- Ignore standard dependencies (`node_modules/`), local backups (`.frolic-*`), and the massive upstream repository folder (`excalidraw/`).
- Always run code quality checks (`tsc`) before making commits.
