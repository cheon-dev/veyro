// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createElement as h,
  createRoot,
  useState,
  useEffect
} from "./index.js";

let root;
let container;

function mount(component) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(h(component, null));
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

describe("VEYRO Runtime", () => {
  it("renders a component", () => {
    function App() {
      return h("h1", null, "Hello VEYRO");
    }

    mount(App);
    expect(container.querySelector("h1").textContent)
      .toBe("Hello VEYRO");
  });

  it("updates state when a button is clicked", async () => {
    function Counter() {
      const [count, setCount] = useState(0);

      return h(
        "button",
        { onClick: () => setCount(c => c + 1) },
        count
      );
    }

    mount(Counter);
    container.querySelector("button").click();

    await Promise.resolve();

    expect(container.querySelector("button").textContent)
      .toBe("1");
  });

  it("runs effects and cleans up on update and unmount", async () => {
    const effect = vi.fn();
    const cleanup = vi.fn();

    function App() {
      const [count, setCount] = useState(0);

      useEffect(() => {
        effect(count);
        return () => cleanup(count);
      }, [count]);

      return h(
        "button",
        { onClick: () => setCount(1) },
        count
      );
    }

    mount(App);
    expect(effect).toHaveBeenCalledWith(0);

    container.querySelector("button").click();
    await Promise.resolve();

    expect(cleanup).toHaveBeenCalledWith(0);
    expect(effect).toHaveBeenCalledWith(1);

    root.unmount();
    root = undefined;

    expect(cleanup).toHaveBeenCalledWith(1);
    expect(container.childNodes.length).toBe(0);
  });
});