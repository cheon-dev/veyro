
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


  it("preserves keyed DOM elements when list items are reordered", async () => {
    function TodoList() {
      const [items, setItems] = useState([
        { id: 1, name: "Apple" },
        { id: 2, name: "Banana" },
        { id: 3, name: "Orange" }
      ]);

      return h("div", null,
        h("button", {
          onClick: () => {
            setItems(items => [items[2], items[0], items[1]]);
          }
        }, "Reorder"),

        h("ul", null,
          items.map(item =>
            h("li", { key: item.id }, item.name)
          )
        )
      );
    }

    mount(TodoList);

    const originalItems = Array.from(
      container.querySelectorAll("li")
    );

    container.querySelector("button").click();
    await Promise.resolve();

    const updatedItems = Array.from(
      container.querySelectorAll("li")
    );

    expect(updatedItems[0]).toBe(originalItems[2]);
    expect(updatedItems[1]).toBe(originalItems[0]);
    expect(updatedItems[2]).toBe(originalItems[1]);

    expect(updatedItems.map(item => item.textContent)).toEqual([
      "Orange",
      "Apple",
      "Banana"
    ]);
  });

  it("preserves keyed DOM elements when inserting list items", async () => {
    function App() {
      const [items, setItems] = useState([
        { id: 1, name: "Apple" },
        { id: 2, name: "Banana" }
      ]);

      return h("div", null,
        h("button", {
          onClick: () => setItems(items => [
            { id: 3, name: "Orange" },
            ...items
          ])
        }, "Insert"),

        h("ul", null,
          items.map(item =>
            h("li", { key: item.id }, item.name)
          )
        )
      );
    }

    mount(App);

    const originalItems = Array.from(
      container.querySelectorAll("li")
    );

    container.querySelector("button").click();
    await Promise.resolve();

    const updatedItems = Array.from(
      container.querySelectorAll("li")
    );

    expect(updatedItems).toHaveLength(3);
    expect(updatedItems[0].textContent).toBe("Orange");
    expect(updatedItems[1]).toBe(originalItems[0]);
    expect(updatedItems[2]).toBe(originalItems[1]);
  });

  it("preserves keyed DOM elements when deleting list items", async () => {
    function App() {
      const [items, setItems] = useState([
        { id: 1, name: "Apple" },
        { id: 2, name: "Banana" },
        { id: 3, name: "Orange" }
      ]);

      return h("div", null,
        h("button", {
          onClick: () => setItems(items =>
            items.filter(item => item.id !== 2)
          )
        }, "Delete"),

        h("ul", null,
          items.map(item =>
            h("li", { key: item.id }, item.name)
          )
        )
      );
    }

    mount(App);

    const originalItems = Array.from(
      container.querySelectorAll("li")
    );

    container.querySelector("button").click();
    await Promise.resolve();

    const updatedItems = Array.from(
      container.querySelectorAll("li")
    );

    expect(updatedItems).toHaveLength(2);
    expect(updatedItems[0]).toBe(originalItems[0]);
    expect(updatedItems[1]).toBe(originalItems[2]);
    expect(container.textContent).not.toContain("Banana");
  });

  it("preserves keyed component state when components are reordered", async () => {
    function Counter({ name }) {
      const [count, setCount] = useState(0);

      return h("button", {
        "data-name": name,
        onClick: () => setCount(value => value + 1)
      }, `${name}: ${count}`);
    }

    function App() {
      const [items, setItems] = useState([
        { id: 1, name: "Apple" },
        { id: 2, name: "Banana" }
      ]);

      return h("div", null,
        h("button", {
          id: "reorder",
          onClick: () => setItems(items => [
            items[1],
            items[0]
          ])
        }, "Reorder"),

        items.map(item =>
          h(Counter, {
            key: item.id,
            name: item.name
          })
        )
      );
    }

    mount(App);

    const apple = container.querySelector('[data-name="Apple"]');
    const banana = container.querySelector('[data-name="Banana"]');

    apple.click();
    await Promise.resolve();

    expect(apple.textContent).toBe("Apple: 1");

    container.querySelector("#reorder").click();
    await Promise.resolve();

    const updatedButtons = Array.from(
      container.querySelectorAll("[data-name]")
    );

    expect(updatedButtons[0]).toBe(banana);
    expect(updatedButtons[1]).toBe(apple);
    expect(updatedButtons[1].textContent).toBe("Apple: 1");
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

  it("throws an error when sibling elements have duplicate keys", () => {
    function App() {
      return h("ul", null,
        h("li", { key: "same" }, "Apple"),
        h("li", { key: "same" }, "Banana")
      );
    }

    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);

    expect(() => {
      root.render(h(App, null));
    }).toThrow('VEYRO: Duplicate key "same".');
  });

});