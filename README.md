# Color Coding 🎨🪐

Color Coding is an interactive, visual programming and physical simulation environment built on React, Excalidraw, and Matter.js. It compiles shapes drawn on a shared virtual canvas directly into live-rendered 2D physics environments.

By assigning syntactic meaning to different colors and drawing shapes, users can construct complex mechanical systems, spawn particle engines, and execute simulations just by sketching.

---

## 🚀 How It Works

Color Coding parses a 2D vector graphic representation (Excalidraw scene elements) into an abstract syntax graph (Nodes and Directed Edges/Arrows), and then "compiles" that graph into standard execution steps for a rigid-body physics simulator (Matter.js).

### 🎨 The Color Grammar
* **🔵 Blue elements (Rectangles / Hand-drawn loops)**: Define **Nodes**. These act as local containers or program enclosures.
* **🔴 Red elements (Ellipses / Rectangles)**: Represent **Geometric Entities** or variables (e.g. circle/box bodies, particles, anchors).
* **🟢 Green elements (Freedraw paths / Text)**: Represent **Operations and Expressions** (such as multipliers, equals, triggers).

### ⚙️ Compilation Logic
* **Arrows / Lines**: Establish directed edges between node boundary scopes (directed flow of execution / variables).
* **Multiplication (`*` / Red children inside a Node)**: Spawns duplicate instances ($10 \times$) of the child shapes with randomized initial velocity.
* **Equals (`=` / Green in Node linked to output)**: Triggers compilation and renders the live interactive Matter.js physics scene.

---

## 🛠️ Tech Stack & Architecture

* **Frontend Framework**: [React](https://react.dev/) (v18)
* **Virtual Canvas**: [Excalidraw](https://excalidraw.com/) (`@excalidraw/excalidraw`)
* **Physics Engine**: [Matter.js](https://brm.io/matter-js/)
* **Build Tooling & Bundler**: [Vite](https://vite.dev/) & [TypeScript](https://www.typescriptlang.org/)

```
ColorCoding/
├── src/
│   ├── canvas/             # ExcalidrawCanvas wrapper with active overlay indicators
│   ├── components/         # Toolbar and PreviewPane controls
│   ├── engine/             # Graph parsing, shape recognition, compilation & Matter.js runtime
│   │   ├── Compiler.ts     # Builds directed node order and generates execution steps
│   │   ├── Recognizer.ts   # Performs boundary mapping and geometric classification
│   │   └── PreviewEngine.ts# Matter.js runtime wrapper (boundaries, force, spawn)
│   ├── App.tsx             # Main layout orchestrator
│   ├── main.tsx            # DOM root mounting
│   ├── types.ts            # Type definitions for geometry, graphs, and instructions
│   └── styles.css          # Dark-mode styling sheet
```

---

## ⚡ Quick Start

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and the `py` launcher (for python scripts if needed) installed.

### Installation
1. Install the dependencies:
   ```bash
   npm install
   ```

2. Spin up the local development server:
   ```bash
   npm run dev
   ```

3. Open `http://localhost:5175` in your browser to start drawing and simulating!

---

## 🌐 Connected Platforms & MCP Ecosystem

Our environment has direct access and integration with a robust set of cloud services and Developer Tools through the Model Context Protocol (MCP). The following integrations are currently connected and available:

### 💎 Frontend & Visual Tools
* **🎨 Excalidraw**: Directly embedded as the primary virtual drawing board.
* **✏️ tldraw**: Connected for advanced canvas manipulations, SVG rendering, and custom diagramming pipelines.
* **📐 Figma**: Available for synchronizing code-to-design, pulling style components, and lookbook asset planning.
* **📦 Shadcn**: Available for instant UI component configurations, theme variants, and design registries.

### 🔑 Auth & Session Services
* **🔒 Auth0 & Clerk**: Secured backend integration for Universal Login, JWT authorization validation, MFA, and B2B user management.

### 💾 Serverless, Databases & Storage
* **🌩️ Cloudflare (KV, D1, R2, DO)**: Bindings for globally distributed key-value caches, relational SQL databases, bucket storage, and Durable Objects.
* **⚡ Supabase & Neon**: Postgres schema optimization, edge migrations, relational database storage, and real-time event triggers.
* **📊 BigQuery & Hex**: Analytics data exploration, SQL warehouse integrations, and workbook reporting.

### 🚀 CI/CD & Cloud Infrastructure
* **☁️ Vercel**: Deployment promotions, instant preview environments, serverless endpoints, and Vercel AI SDK wrappers.
* **🏗️ Harness**: Pipeline builds, compliance checks, cloud cost optimizations, and chaos engineering testing.
* **💠 Azure**: Production AKS Kubernetes setups, App Insights monitoring, resource lookup graphs, and custom Azure AI cognitive services.

### 🤖 AI, Observability & Team Ops
* **🤗 Hugging Face**: Dataset viewer endpoints, model fine-tuning with TRL, and paper publisher.
* **📈 Sentry**: Active exception logging, telemetry traces, and live production debugging.
* **💬 Slack**: Chat context searches, operational pulse reports, and team notifications.
* **📝 Linear, Notion & Atlassian**: Team task pipelines, project blueprints, issue triage, and central wikis.
