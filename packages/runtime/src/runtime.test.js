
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

  // ==========================================
  // BASIC COMPONENT RENDERING
  // ==========================================

  it("renders a component", () => {
    function App() {
      return h("h1", null, "Hello VEYRO");
    }

    mount(App);

    expect(container.querySelector("h1").textContent)
      .toBe("Hello VEYRO");
  });

  // ==========================================
  // STATE MANAGEMENT
  // ==========================================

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

  // ==========================================
  // EFFECTS AND CLEANUP
  // ==========================================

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

  // ==========================================
  // DOM RECONCILIATION
  // ==========================================

  it("preserves unchanged DOM elements during state updates", async () => {
    function App() {
      const [count, setCount] = useState(0);

      return h(
        "main",
        null,
        h("input", { id: "username" }),
        h(
          "button",
          { onClick: () => setCount(count + 1) },
          count
        )
      );
    }

    mount(App);

    const originalInput = container.querySelector("#username");

    originalInput.value = "VEYRO Developer";

    container.querySelector("button").click();

    await Promise.resolve();

    const updatedInput = container.querySelector("#username");

    expect(updatedInput).toBe(originalInput);
    expect(updatedInput.value).toBe("VEYRO Developer");

    expect(container.querySelector("button").textContent)
      .toBe("1");
  });

  it("updates attributes while preserving the element", async () => {
    function App() {
      const [active, setActive] = useState(false);

      return h(
        "button",
        {
          id: "toggle",
          className: active ? "active" : "inactive",
          onClick: () => setActive(true)
        },
        "Toggle"
      );
    }

    mount(App);

    const originalButton = container.querySelector("#toggle");

    container.querySelector("button").click();

    await Promise.resolve();

    const updatedButton = container.querySelector("#toggle");

    expect(updatedButton).toBe(originalButton);
    expect(updatedButton.className).toBe("active");
  });

  it("uses the latest event handler after an update", async () => {
    const firstHandler = vi.fn();
    const secondHandler = vi.fn();

    function App() {
      const [updated, setUpdated] = useState(false);

      return h(
        "button",
        {
          onClick: updated ? secondHandler : firstHandler,
          onMouseEnter: () => setUpdated(true)
        },
        "Click"
      );
    }

    mount(App);

    const button = container.querySelector("button");

    button.dispatchEvent(
      new MouseEvent("mouseenter", {
        bubbles: true
      })
    );

    await Promise.resolve();

    button.click();

    expect(firstHandler).not.toHaveBeenCalled();
    expect(secondHandler).toHaveBeenCalledTimes(1);
  });

});