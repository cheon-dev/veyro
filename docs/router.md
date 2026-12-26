# Client-Side Routing

VEYRO provides a basic client-side routing package through `@veyro/router`.

## Installation

The router is available as a workspace package:

```bash
pnpm add @veyro/router
```

## **Matching Routes**
Use `matchRoute()` to find a route by its exact pathname.

```
import { matchRoute } from "@veyro/router";

const routes = [
  { path: "/", name: "Home" },
  { path: "/about", name: "About" }
];

const route = matchRoute("/about", routes);

console.log(route?.name); // About
```

The function returns the matching route or `null` when no route matches.

## **Browser History**
Use `createBrowserHistory()` to manage browser navigation.

```
import { createBrowserHistory } from "@veyro/router";

const history = createBrowserHistory();

const unsubscribe = history.subscribe((path) => {
  console.log("Current path:", path);
});

history.navigate("/about");

// Clean up when the router is no longer needed.
unsubscribe();
history.dispose();
```

### **BrowserHistory API**

Method | Description

`getPath()` | Returns the current pathname.

`navigate(path)` | Navigates to a path and notifies subscribers.

`subscribe(listener)` | Registers a listener and returns an unsubscribe function.

`dispose()` | Removes the browser event listener and clears subscribers.

## **Current Limitations**
The current router version supports:

- Exact static pathname matching.
- Client-side navigation using the History API.
- Browser Back and Forward navigation.
- Route change subscriptions.
The current version does not yet support:

- Dynamic route parameters.
- Nested routes.
- Route guards.
- Built-in Link components.
- Query parameter or hash-based route matching.
For direct URL access and page refreshes on routes such as `/about`, the production hosting server must be configured to serve the application's `index.html` for application routes.

The router is experimental and its API may change as VEYRO.js develops.
