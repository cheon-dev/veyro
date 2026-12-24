# Getting Started with VEYRO.js

VEYRO.js is a JavaScript framework with its own component runtime, reactive state management, effect handling, DOM reconciliation, and JSX support.

This guide explains how to run the current VEYRO.js example application from the development repository.

## Requirements

Before getting started, install:

- Node.js 22 or newer
- pnpm
- Visual Studio Code or another code editor

## 1. Clone the Repository

Clone the VEYRO.js repository and navigate into its directory:

```bash
git clone <repository-url>
cd veyro
```

Replace `<repository-url>` with your repository's actual URL.

## 2. Install Dependencies

Install the project dependencies:

```bash
pnpm install
```

This installs the dependencies for the VEYRO.js monorepo and its workspace packages.

## 3. Run the Development Server

Start the example application:

```bash
pnpm dev
```

The VEYRO CLI starts the development server using Vite.

By default, the development server uses port `3000`. If that port is occupied, Vite can select another available port.

Open the local URL displayed in your terminal.

## 4. Build for Production

To generate a production build, run:

```bash
pnpm build
```

The build output is generated inside the example application's `dist` directory.

## 5. Run Tests

Run the complete test suite:

```bash
pnpm test
```

To run tests in watch mode:

```bash
pnpm test:watch
```

## 6. Check TypeScript

VEYRO.js includes TypeScript and JSX type declarations.

Run the type checker:

```bash
pnpm typecheck
```

## 7. Project Structure

The repository is organized into workspace packages:

```text
veyro/
├── docs/
│   ├── getting-started.md
│   ├── runtime-api.md
│   └── jsx-typescript.md
├── examples/
│   └── basic-app/
│       ├── index.html
│       └── src/
│           ├── App.tsx
│           └── main.tsx
├── packages/
│   ├── cli/
│   ├── core/
│   ├── compiler/
│   └── runtime/
├── tests/
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.json
```

### Package Overview

| Package | Purpose |
|---|---|
| `@veyro/core` | Core application configuration and application creation APIs |
| `@veyro/runtime` | Component rendering, state management, effects, and JSX runtime |
| `@veyro/cli` | Development server and production build commands |
| `@veyro/compiler` | Compiler package |

## 8. Your First VEYRO Component

Create a component using a regular JavaScript or TypeScript function:

```tsx
import { useState } from "@veyro/runtime";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>Welcome to VEYRO.js</h1>
      <p>Counter: {count}</p>

      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </main>
  );
}
```

VEYRO components return JSX. The runtime handles rendering and updates when state changes.

## 9. Application Entry Point

The application entry point creates a root and renders the main component:

```tsx
import { createRoot } from "@veyro/runtime";
import App from "./App.js";

const container = document.getElementById("app");

if (!container) {
  throw new Error("VEYRO: App container not found.");
}

const root = createRoot(container);
root.render(<App />);
```

The HTML file must contain an element with the matching `id`:

```html
<div id="app"></div>
```

## What's Next?

- [Runtime API Reference](runtime-api.md)
- [JSX and TypeScript Guide](jsx-typescript.md)