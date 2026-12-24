# VEYRO.js JSX and TypeScript Guide

VEYRO.js supports JSX and TypeScript through its own automatic JSX runtime and TypeScript declaration files.

This guide explains how to write components using JSX and TypeScript in VEYRO.js applications.

## 1. JSX Support

VEYRO.js uses the automatic JSX runtime.

The JSX runtime is provided by:

```text
@veyro/runtime/jsx-runtime
```

The compiler automatically transforms JSX into calls to the runtime.

You do not need to import `createElement()` or React to use JSX.

### Example

```tsx
function App() {
  return (
    <main>
      <h1>Welcome to VEYRO.js</h1>
      <p>Writing components with JSX.</p>
    </main>
  );
}

export default App;
```

## 2. JSX Configuration

The root `tsconfig.json` configures TypeScript to use VEYRO's automatic JSX runtime.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "allowJs": true,
    "checkJs": false,
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "jsx": "react-jsx",
    "jsxImportSource": "@veyro/runtime"
  }
}
```

The important settings are:

| Setting | Purpose |
|---|---|
| `jsx` | Enables the automatic JSX transformation |
| `jsxImportSource` | Points JSX imports to `@veyro/runtime` |
| `strict` | Enables strict TypeScript checking |
| `noEmit` | Prevents TypeScript from generating output files |

The VEYRO CLI also configures Vite's JSX transformation to use `@veyro/runtime`.

## 3. JSX Runtime Functions

VEYRO provides three JSX runtime exports.

| Function | Description |
|---|---|
| `jsx()` | Creates a JSX element |
| `jsxs()` | Uses the same element factory for JSX |
| `jsxDEV()` | Currently uses the same element factory |

These functions are used by the JSX transformation process.

Most application developers do not need to call them directly.

## 4. JSX Fragments

VEYRO supports fragments through the `Fragment` export.

### Fragment Shorthand

```tsx
function App() {
  return (
    <>
      <h1>First Element</h1>
      <p>Second Element</p>
    </>
  );
}
```

Fragments allow multiple elements without introducing an additional HTML wrapper.

## 5. TypeScript Components

Components can use TypeScript to define their properties.

### Example

```tsx
interface GreetingProps {
  name: string;
  age: number;
}

function Greeting({ name, age }: GreetingProps) {
  return (
    <section>
      <h1>Hello, {name}!</h1>
      <p>Age: {age}</p>
    </section>
  );
}

export default Greeting;
```

Use the component with typed properties:

```tsx
<Greeting name="Developer" age={20} />
```

## 6. Component Return Types

VEYRO provides the `VeyroNode` type for component return values.

```tsx
import type { VeyroNode } from "@veyro/runtime";

function Greeting(): VeyroNode {
  return <h1>Hello from VEYRO!</h1>;
}
```

The runtime also provides the `VeyroComponent` type:

```tsx
import type { VeyroComponent, VeyroNode } from "@veyro/runtime";

interface GreetingProps {
  name: string;
}

const Greeting: VeyroComponent<GreetingProps> = ({ name }): VeyroNode => {
  return <h1>Hello, {name}!</h1>;
};
```

## 7. Available Runtime Types

VEYRO exports the following TypeScript types:

| Type | Description |
|---|---|
| `VeyroElement` | Represents a virtual element |
| `VeyroNode` | Represents a renderable node |
| `VeyroComponent` | Defines a component function |
| `VeyroRoot` | Defines the root rendering interface |
| `VeyroKey` | Represents a supported element key |
| `VeyroStyle` | Defines inline style properties |
| `VeyroHTMLAttributes` | Defines supported HTML attributes |
| `StateAction` | Represents a state value or updater function |
| `StateSetter` | Defines a state setter function |

## 8. JSX Intrinsic Elements

VEYRO provides an intrinsic element declaration for JSX tags.

The declaration accepts HTML element names and uses `VeyroHTMLAttributes` for their properties.

Commonly declared properties include:

- `id`
- `className`
- `title`
- `style`
- `value`
- `checked`
- `disabled`
- `onClick`
- `onDoubleClick`
- `onInput`
- `onChange`
- `onSubmit`

An index signature also allows additional attributes.

## 9. State with TypeScript

VEYRO's `useState()` supports TypeScript generics.

### Example

```tsx
import { useState } from "@veyro/runtime";

function Counter() {
  const [count, setCount] = useState<number>(0);

  return (
    <main>
      <h1>{count}</h1>

      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>

      <button onClick={() => setCount(0)}>
        Reset
      </button>
    </main>
  );
}

export default Counter;
```

TypeScript can also infer the state type:

```tsx
const [name, setName] = useState("VEYRO");
```

## 10. Running TypeScript Checks

Run the following command from the repository root:

```bash
pnpm typecheck
```

This checks the TypeScript files included in the root TypeScript configuration.

A successful check produces no TypeScript errors.

## 11. JSX and TypeScript Best Practices

- Use `.tsx` extensions for TypeScript files containing JSX.
- Use `.ts` extensions for TypeScript files without JSX.
- Define interfaces for component properties when appropriate.
- Use stable keys when rendering lists.
- Keep hook calls in the same order on every render.
- Use `VeyroNode` when explicitly typing component return values.
- Import runtime APIs from `@veyro/runtime`.

## Related Documentation

- [Getting Started](getting-started.md)
- [Runtime API Reference](runtime-api.md)