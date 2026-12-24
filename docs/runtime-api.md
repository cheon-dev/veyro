# VEYRO.js Runtime API Reference

This document describes the public APIs provided by `@veyro/runtime`.

## 1. Installation

Inside the VEYRO.js development monorepo, the runtime is available through the workspace package:

```bash
pnpm install
```

Import runtime APIs from:

```js
import {
  Fragment,
  createElement,
  createRoot,
  useState,
  useEffect
} from "@veyro/runtime";
```

## 2. Fragment

`Fragment` allows a component to return multiple children without creating an additional HTML element.

### Example

```jsx
import { Fragment } from "@veyro/runtime";

function App() {
  return (
    <Fragment>
      <h1>Welcome</h1>
      <p>My first VEYRO application.</p>
    </Fragment>
  );
}
```

Fragments can also be written using the JSX fragment shorthand:

```jsx
function App() {
  return (
    <>
      <h1>Welcome</h1>
      <p>Hello from VEYRO!</p>
    </>
  );
}
```

## 3. createElement()

Creates a VEYRO virtual element.

### Syntax

```js
createElement(type, props, ...children)
```

### Parameters

| Parameter | Description |
|---|---|
| `type` | HTML element, component function, or Fragment |
| `props` | Optional object containing element properties |
| `children` | Child elements or values |

### Example

```js
import { createElement } from "@veyro/runtime";

const heading = createElement(
  "h1",
  { id: "title" },
  "Hello VEYRO!"
);
```

The function returns a virtual element containing its type, key, and properties.

Nested child arrays are flattened automatically.

## 4. createRoot()

Creates a rendering root connected to a DOM element.

### Syntax

```js
createRoot(container)
```

### Parameters

| Parameter | Description |
|---|---|
| `container` | DOM element where the application will render |

### Methods

**render(node)**

Renders a VEYRO node into the root container. Subsequent calls update the existing rendered tree through reconciliation.

**unmount()**

Unmounts the application, executes component effect cleanups, clears the root's internal component state, and removes its rendered DOM content.

### Example

```jsx
import { createRoot } from "@veyro/runtime";
import App from "./App.js";

const container = document.getElementById("app");

if (!container) {
  throw new Error("VEYRO: App container not found.");
}

const root = createRoot(container);

root.render(<App />);
```

To unmount:

```js
root.unmount();
```

## 5. useState()

Adds reactive state to a function component.

### Syntax

```js
const [state, setState] = useState(initialValue);
```

### Parameters

| Parameter | Description |
|---|---|
| `initialValue` | Initial state value or initializer function |

### Updating State

VEYRO supports direct values and updater functions.

**Direct update:**

```jsx
const [count, setCount] = useState(0);

setCount(10);
```

**Functional update:**

```jsx
setCount(previous => previous + 1);
```

**Lazy initialization:**

```jsx
const [count, setCount] = useState(() => 10);
```

The initializer function is used when the state hook is first initialized.

VEYRO schedules a component update when the new state differs from the previous value according to `Object.is()`.

### Important Notes

- `useState()` must be called inside a component.
- Keep hook calls in the same order on every render.
- State updates are scheduled asynchronously through a microtask.

## 6. useEffect()

Runs side effects after rendering and supports optional cleanup functions.

### Syntax

```js
useEffect(effect, dependencies);
```

### Parameters

| Parameter | Description |
|---|---|
| `effect` | Function containing the side effect |
| `dependencies` | Optional array of dependency values |

### Run After Every Render

When no dependency array is supplied, the effect runs after every render.

```jsx
useEffect(() => {
  console.log("Component rendered");
});
```

### Run When Dependencies Change

When a dependency array is supplied, the effect runs after the initial render and when a dependency changes.

```jsx
useEffect(() => {
  document.title = `Count: ${count}`;
}, [count]);
```

Dependency values are compared using `Object.is()`.

### Cleanup Functions

An effect can return a cleanup function.

```jsx
useEffect(() => {
  const interval = setInterval(() => {
    console.log("Running...");
  }, 1000);

  return () => {
    clearInterval(interval);
  };
}, []);
```

Cleanup functions execute before the effect runs again due to changed dependencies and when the component is disposed or the root is unmounted.

### Important Notes

- `useEffect()` must be called inside a component.
- Effects execute after DOM reconciliation.
- An empty dependency array runs the effect after the initial render, without rerunning it for subsequent renders.
- Effects should be used for side effects such as subscriptions, timers, and document updates.

## 7. Components

VEYRO components are regular JavaScript or TypeScript functions that return VEYRO nodes.

### Example

```jsx
function Greeting(props) {
  return <h1>Hello, {props.name}!</h1>;
}

function App() {
  return <Greeting name="Developer" />;
}
```

Components can use runtime hooks such as `useState()` and `useEffect()`.

## 8. Event Handling

VEYRO supports event handlers through JSX properties beginning with `on`.

### Example

```jsx
function App() {
  function handleClick() {
    alert("Button clicked!");
  }

  return (
    <button onClick={handleClick}>
      Click Me
    </button>
  );
}
```

Event names are converted to lowercase DOM event names and registered using `addEventListener()`.

Examples include:

- `onClick`
- `onDoubleClick`
- `onInput`
- `onChange`
- `onSubmit`

## 9. Supported DOM Properties

The runtime provides special handling for several common properties:

| Property | Behavior |
|---|---|
| `className` | Maps to the HTML `class` attribute |
| `style` | Updates inline styles |
| `value` | Updates the DOM value property |
| `checked` | Updates the DOM checked property |
| `onClick` and other `on...` properties | Registers event listeners |

Other properties are generally applied as HTML attributes.

## 10. Keyed Elements

VEYRO supports keyed reconciliation for identifying elements across renders.

Keys can be strings or numbers.

### Example

```jsx
function List() {
  const items = [
    { id: 1, name: "Apple" },
    { id: 2, name: "Orange" },
    { id: 3, name: "Banana" }
  ];

  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.name}
        </li>
      ))}
    </ul>
  );
}
```

### Key Rules

- Keys must be strings or numbers.
- Duplicate keys among siblings produce an error.
- Object and function keys are not supported.
- Stable keys help preserve component identity during reconciliation.

## 11. Error Handling

The runtime provides errors for several invalid operations:

| Situation | Error |
|---|---|
| Calling a hook outside a component | `Hooks must be called inside a component.` |
| Using an object or function as a key | `VEYRO: Keys must be primitive values.` |
| Duplicate sibling keys | `VEYRO: Duplicate key "..."` |
| Invalid element type | `VEYRO: Invalid element type.` |

## 12. TypeScript Support

The runtime provides declarations for:

- `VeyroElement`
- `VeyroNode`
- `VeyroComponent`
- `VeyroRoot`
- `VeyroKey`
- `VeyroStyle`
- `VeyroHTMLAttributes`
- `StateAction`
- `StateSetter`

See the [JSX and TypeScript Guide](jsx-typescript.md) for more information.