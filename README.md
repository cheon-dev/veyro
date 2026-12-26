# VEYRO.js

**VEYRO.js** is an experimental JavaScript framework focused on component-based UI development, reactive state management, and DOM rendering.

The project is currently under active development.

## Features

- Component-based rendering
- Virtual DOM reconciliation
- Keyed element reconciliation
- Component lifecycle management
- Reactive state with `useState()`
- Shared state management through `@veyro/store`
- Reactive store subscriptions with `useStore()`
- Side effects with `useEffect()`
- JSX automatic runtime support
- TypeScript and JSX type declarations
- Basic client-side routing with `@veyro/router`
- HTTP client for backend API integration through `@veyro/http`
- Server-side rendering (Milestone 0.4.0) with `renderToString()`
- Development server and production build through the VEYRO CLI

## Project Structure

```text
veyro/
├── packages/
│   ├── cli/
│   ├── compiler/
│   ├── core/
│   ├── http/
│   ├── router/
│   ├── store/
│   └── runtime/
├── examples/
│   └── basic-app/
├── docs/
│   ├── getting-started.md
│   ├── http-client.md
│   ├── jsx-typescript.md
│   ├── router.md
│   ├── runtime-api.md
│   ├── ssr.md
│   └── state-management.md
├── tests/
├── package.json
└── pnpm-workspace.yaml
```

## Requirements

- Node.js 22 or newer
- pnpm
- Code editor (Visual Studio Code recommended)

## Getting Started

Clone the repository and install its dependencies:

```bash
git clone <repository-url>
cd veyro
pnpm install
```

Start the development server:

```bash
pnpm dev
```

Create a production build:

```bash
pnpm build
```

**Note:** The current root development and build scripts target the included `examples/basic-app` project.

## Server-Side Rendering

Render VEYRO elements to HTML with the `@veyro/runtime/server` entry point:

```js
import { jsx as h } from "@veyro/runtime/jsx-runtime";
import { renderToString } from "@veyro/runtime/server";

const html = renderToString(
  h("h1", { children: "Hello from VEYRO" })
);
```

Hydration is not yet supported. See the [Server-Side Rendering Guide](docs/ssr.md) for supported elements, hooks, and limitations.

## Documentation

- [Getting Started](docs/getting-started.md)
- [Runtime API Reference](docs/runtime-api.md)
- [JSX and TypeScript Guide](docs/jsx-typescript.md)
- [Client-Side Routing Guide](docs/router.md)
- [HTTP Client Guide](docs/http-client.md)
- [State Management Guide](docs/state-management.md)
- [Server-Side Rendering Guide](docs/ssr.md)

## Development Commands

| Command | Description |
|---|---|
| `pnpm dev` | Starts the example application's development server |
| `pnpm build` | Builds the example application |
| `pnpm test` | Runs the test suite |
| `pnpm test:watch` | Runs tests in watch mode |
| `pnpm typecheck` | Checks TypeScript types |

## Current Development Status

VEYRO.js is an experimental framework. Its APIs and internal implementation may change as development continues.

## License

MIT