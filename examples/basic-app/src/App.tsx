import { useEffect, useState } from "@veyro/runtime";
import HttpDemo from "./HttpDemo.js";
import {
  createBrowserHistory,
  matchRoute,
  type BrowserHistory
} from "@veyro/router";
import StoreDisplay from "./StoreDisplay.js";
import StoreControls from "./StoreControls.js";

const routes = [
  { path: "/", name: "Home" },
  { path: "/about", name: "About" }
];

function Home() {
  const [count, setCount] = useState(0);

  return (
    <section>
      <h1>Welcome to VEYRO.js</h1>
      <p>JSX + TypeScript Support</p>
      <hr />

      <h2>VEYRO Shared State Management</h2>

      <StoreDisplay />
      <StoreControls />

      <hr />

      <h2>{count}</h2>
      <button onClick={() => setCount((c) => c + 1)}>
        Increment
      </button>
      <button onClick={() => setCount(0)}>Reset</button>
      <HttpDemo />
    </section>
  );
}

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [history, setHistory] = useState<BrowserHistory | null>(null);

  useEffect(() => {
    const browserHistory = createBrowserHistory();
    const unsubscribe = browserHistory.subscribe(setPath);

    setHistory(browserHistory);
    setPath(browserHistory.getPath());

    return () => {
      unsubscribe();
      browserHistory.dispose();
    };
  }, []);

  const route = matchRoute(path, routes);

  function followLink(event: MouseEvent, target: string) {
    if (
      !history ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    if (target !== history.getPath()) {
      history.navigate(target);
    }
  }

  useEffect(() => {
    document.title = `VEYRO: ${route?.name ?? "Not found"}`;
  }, [route]);

  return (
    <main>
      <nav>
        <a href="/" onClick={(event) => followLink(event, "/")}>Home</a>
        {" | "}
        <a href="/about" onClick={(event) => followLink(event, "/about")}>About</a>
      </nav>

      {route?.path === "/" ? (
        <Home />
      ) : route?.path === "/about" ? (
        <section>
          <h1>About VEYRO.js</h1>
          <p>This page uses VEYRO's client-side router.</p>
        </section>
      ) : (
        <h1>Page not found</h1>
      )}
    </main>
  );
}