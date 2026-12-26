# Server-Side Rendering

Server-side rendering (SSR) converts VEYRO element trees into HTML strings on the server. In Milestone 0.4.0, `@veyro/runtime/server` provides the synchronous `renderToString()` API without using browser DOM APIs.

## Installation

Within the VEYRO monorepo, the server renderer is exported by the existing `@veyro/runtime` workspace package. Applications import it from the `@veyro/runtime/server` subpath:

```js
import { renderToString } from "@veyro/runtime/server";
```

## Rendering an element tree

Use the same JSX runtime and function components as the browser renderer:

```tsx
import { Fragment } from "@veyro/runtime";
import { renderToString } from "@veyro/runtime/server";

function Greeting({ name }: { name: string }) {
  return <h1>Hello, {name}!</h1>;
}

function App() {
  return (
    <main>
      <Greeting name="VEYRO" />
      <p>Server rendering works.</p>
      <Fragment>
        <hr />
        <p>Fragments add no wrapper element.</p>
      </Fragment>
    </main>
  );
}

const html = renderToString(<App />);
```

Text and attribute values are HTML-escaped. Function components are evaluated synchronously. Fragments, multiple children, arrays (including nested arrays), strings, and numbers are supported. `null`, `undefined`, and boolean children render nothing.

## Attributes and styles

Supported standard HTML attributes with string or numeric values are serialized as escaped attributes. Boolean HTML attributes render as `name=""` when true and are omitted when false. `className` maps to `class`, `htmlFor` maps to `for`, and `data-*` and `aria-*` attributes are supported. Event handlers, `key`, `ref`, nullish values, and unrecognized properties are omitted.

Object-based inline styles are supported. Camel-case property names are converted to kebab-case; nonzero numeric values receive `px` except for unitless properties and custom properties. Numeric zero is emitted without a unit. Invalid style values and names throw an error.

Void elements such as `img`, `input`, `br`, and `hr` render without closing tags. Supplying children to a void element throws an error.

## Hooks and limitations

The server renderer is separate from the browser renderer: it does not create DOM nodes, reconcile browser trees, run browser lifecycle behavior, or hydrate HTML.

- `useState()` is supported for reading its initial state while rendering. Updating state does not trigger a server re-render.
- `useEffect()` callbacks do not run during SSR.
- `useStore()` reads the store's current state, but does not subscribe during SSR because subscriptions are installed by effects.
- Components must render synchronously. Async components are not supported.
- `dangerouslySetInnerHTML` is not supported. `<script>` and `<style>` elements are rejected rather than emitting unescaped raw text.
- Hydration and interactive state restoration are not implemented.

Each `renderToString()` call creates fresh component hook state, so state is not shared between separate render requests.
