
# State Management

VEYRO provides shared state management through the `@veyro/store` package.

It allows multiple components to access and update the same state without passing values through component props.

## Installation

Install the package in your VEYRO project:

```bash
pnpm add @veyro/store
```

## Creating a Store

Import `createStore` and define your initial state:

```ts
import { createStore } from "@veyro/store";

export const counterStore = createStore({
  count: 0
});
```

A store contains three main methods:

- `getState()` – returns the current state.
- `setState(update)` – updates the state.
- `subscribe(listener)` – listens for state changes and returns an unsubscribe function.

## Reading Shared State

Use the `useStore()` hook inside a component:

```tsx
import { useStore } from "@veyro/runtime";
import { counterStore } from "./counter-store.js";

export default function CounterDisplay() {
  const state = useStore(counterStore);

  return <h2>Count: {state.count}</h2>;
}
```

The component automatically re-renders when the store changes.

## Updating Shared State

Update the store directly using `setState()`:

```tsx
import { counterStore } from "./counter-store.js";

export default function CounterControls() {
  function increment() {
    counterStore.setState((state) => ({
      count: state.count + 1
    }));
  }

  return (
    <button onClick={increment}>
      Increment
    </button>
  );
}
```

## Store API

### createStore(initialState)

Creates a new shared store.

### getState()

Returns the current state.

### setState(update)

Accepts either a new state value or an updater function.

```ts
store.setState({ count: 5 });

store.setState((previous) => ({
  count: previous.count + 1
}));
```

Subscribers are notified when the state reference changes.

### subscribe(listener)

Registers a listener that runs whenever the store changes.

```ts
const unsubscribe = store.subscribe((state) => {
  console.log(state);
});

// Stop listening
unsubscribe();
```

### useStore(store)

A VEYRO runtime hook that subscribes a component to a store and returns its current state.

The runtime automatically cleans up the subscription when the component is unmounted.

## Example

Multiple components can share the same store instance.

```tsx
const counterStore = createStore({
  count: 0
});
```

One component can display the state using `useStore()`, while another component updates it using `setState()`.

This keeps shared application state separate from individual component state.