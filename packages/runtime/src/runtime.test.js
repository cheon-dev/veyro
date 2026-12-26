
// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createElement as h,
  createRoot,
  useState,
  useEffect,
  useStore
} from "./index.js";

import { createStore } from "../../store/src/index.js";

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

  it("cleans up nested components when their parent is removed", async () => {
    const parentEffect = vi.fn();
    const parentCleanup = vi.fn();
    const childEffect = vi.fn();
    const childCleanup = vi.fn();

    function Child() {
      useEffect(() => {
        childEffect();

        return childCleanup;
      }, []);

      return h("span", null, "Child");
    }

    function Parent() {
      useEffect(() => {
        parentEffect();

        return parentCleanup;
      }, []);

      return h("div", null, h(Child, null));
    }

    function App() {
      const [visible, setVisible] = useState(true);

      return h("main", null,
        h("button", {
          onClick: () => setVisible(false)
        }, "Remove"),

        visible ? h(Parent, null) : null
      );
    }

    mount(App);

    expect(parentEffect).toHaveBeenCalledTimes(1);
    expect(childEffect).toHaveBeenCalledTimes(1);

    container.querySelector("button").click();
    await Promise.resolve();

    expect(parentCleanup).toHaveBeenCalledTimes(1);
    expect(childCleanup).toHaveBeenCalledTimes(1);
    expect(container.querySelector("span")).toBeNull();
  });

  it("cleans up the old component when replaced by another component", async () => {
    const firstEffect = vi.fn();
    const firstCleanup = vi.fn();
    const secondEffect = vi.fn();

    function FirstComponent() {
      useEffect(() => {
        firstEffect();

        return firstCleanup;
      }, []);

      return h("p", null, "First");
    }

    function SecondComponent() {
      useEffect(() => {
        secondEffect();
      }, []);

      return h("p", null, "Second");
    }

    function App() {
      const [showFirst, setShowFirst] = useState(true);

      return h("main", null,
        h("button", {
          onClick: () => setShowFirst(false)
        }, "Replace"),

        showFirst
          ? h(FirstComponent, null)
          : h(SecondComponent, null)
      );
    }

    mount(App);

    expect(firstEffect).toHaveBeenCalledTimes(1);

    container.querySelector("button").click();
    await Promise.resolve();

    expect(firstCleanup).toHaveBeenCalledTimes(1);
    expect(secondEffect).toHaveBeenCalledTimes(1);
    expect(container.querySelector("p").textContent).toBe("Second");
  });

  it("does not update the DOM when state is changed after unmounting", async () => {
    let updateCount;

    function App() {
      const [count, setCount] = useState(0);

      updateCount = setCount;

      return h("p", null, `Count: ${count}`);
    }

    mount(App);

    expect(container.textContent).toBe("Count: 0");

    root.unmount();
    root = undefined;

    updateCount(10);

    await Promise.resolve();

    expect(container.childNodes.length).toBe(0);
  });

  it("stops pending effects and cleans up when unmounted during effect execution", () => {
    const firstCleanup = vi.fn();
    const secondEffect = vi.fn();

    function FirstComponent() {
      useEffect(() => {
        root.unmount();

        return firstCleanup;
      }, []);

      return h("p", null, "First");
    }

    function SecondComponent() {
      useEffect(() => {
        secondEffect();
      }, []);

      return h("p", null, "Second");
    }

    function App() {
      return h("main", null,
        h(FirstComponent, null),
        h(SecondComponent, null)
      );
    }

    mount(App);

    expect(secondEffect).not.toHaveBeenCalled();
    expect(firstCleanup).toHaveBeenCalledTimes(1);
    expect(container.childNodes.length).toBe(0);
  });

  it("preserves keyed DOM elements when mixed keyed and unkeyed children are reordered", async () => {
    function App() {
      const [reversed, setReversed] = useState(false);

      const keyedApple = h("p", { key: "apple" }, "Apple");
      const unkeyedItem = h("p", null, "Unkeyed");
      const keyedBanana = h("p", { key: "banana" }, "Banana");

      const children = reversed
        ? [keyedBanana, unkeyedItem, keyedApple]
        : [keyedApple, unkeyedItem, keyedBanana];

      return h("main", null,
        h("button", {
          onClick: () => setReversed(value => !value)
        }, "Reorder"),

        h("section", null, children)
      );
    }

    mount(App);

    const originalApple = container.querySelector("section")
      .children[0];

    const originalUnkeyed = container.querySelector("section")
      .children[1];

    const originalBanana = container.querySelector("section")
      .children[2];

    container.querySelector("button").click();
    await Promise.resolve();

    const updatedChildren = Array.from(
      container.querySelector("section").children
    );

    expect(updatedChildren[0]).toBe(originalBanana);
    expect(updatedChildren[1]).toBe(originalUnkeyed);
    expect(updatedChildren[2]).toBe(originalApple);
  });

  it("preserves unkeyed component state when a keyed sibling is inserted before it", async () => {
    function Counter() {
      const [count, setCount] = useState(0);

      return h("button", {
        id: "counter",
        onClick: () => setCount(value => value + 1)
      }, `Count: ${count}`);
    }

    function App() {
      const [inserted, setInserted] = useState(false);

      const children = inserted
        ? [
            h("p", { key: "new" }, "New keyed item"),
            h(Counter, null),
            h("p", { key: "tail" }, "Tail")
          ]
        : [
            h(Counter, null),
            h("p", { key: "tail" }, "Tail")
          ];

      return h("main", null,
        h("button", {
          id: "insert",
          onClick: () => setInserted(true)
        }, "Insert"),

        h("section", null, children)
      );
    }

    mount(App);

    const counter = container.querySelector("#counter");

    counter.click();
    await Promise.resolve();

    expect(counter.textContent).toBe("Count: 1");

    container.querySelector("#insert").click();
    await Promise.resolve();

    const updatedCounter = container.querySelector("#counter");

    expect(updatedCounter).toBe(counter);
    expect(updatedCounter.textContent).toBe("Count: 1");
  });

  it("preserves effect lifecycle when an unkeyed component moves to a new path", async () => {
    const effect = vi.fn();
    const cleanup = vi.fn();

    function Counter() {
      const [count, setCount] = useState(0);

      useEffect(() => {
        effect();

        return cleanup;
      }, []);

      return h("button", {
        id: "counter",
        onClick: () => setCount(value => value + 1)
      }, `Count: ${count}`);
    }

    function App() {
      const [inserted, setInserted] = useState(false);

      const children = inserted
        ? [
            h("p", { key: "new" }, "New item"),
            h(Counter, null)
          ]
        : [
            h(Counter, null)
          ];

      return h("main", null,
        h("button", {
          id: "insert",
          onClick: () => setInserted(true)
        }, "Insert"),

        h("section", null, children)
      );
    }

    mount(App);

    const originalCounter = container.querySelector("#counter");

    expect(effect).toHaveBeenCalledTimes(1);

    originalCounter.click();
    await Promise.resolve();

    container.querySelector("#insert").click();
    await Promise.resolve();

    const updatedCounter = container.querySelector("#counter");

    expect(updatedCounter).toBe(originalCounter);
    expect(updatedCounter.textContent).toBe("Count: 1");
    expect(effect).toHaveBeenCalledTimes(1);
    expect(cleanup).not.toHaveBeenCalled();

    root.unmount();
    root = undefined;

    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  // ==========================================
  // SHARED STORE INTEGRATION
  // ==========================================

  it("reads the initial shared store state", () => {
    const store = createStore({ count: 5 });

    function App() {
      const state = useStore(store);
      return h("p", { id: "store-count" }, `Count: ${state.count}`);
    }

    mount(App);

    expect(container.querySelector("#store-count").textContent)
      .toBe("Count: 5");
  });

  it("re-renders when the shared store changes", async () => {
    const store = createStore({ count: 0 });

    function App() {
      const state = useStore(store);
      return h("p", { id: "store-count" }, `Count: ${state.count}`);
    }

    mount(App);

    expect(container.querySelector("#store-count").textContent)
      .toBe("Count: 0");

    store.setState({ count: 10 });

    await Promise.resolve();

    expect(container.querySelector("#store-count").textContent)
      .toBe("Count: 10");
  });

  it("unsubscribes when the component unmounts", () => {
    const store = createStore({ count: 0 });
    const originalSubscribe = store.subscribe;
    const unsubscribeSpy = vi.fn();

    store.subscribe = (listener) => {
      const unsubscribe = originalSubscribe(listener);

      return () => {
        unsubscribeSpy();
        unsubscribe();
      };
    };

    function App() {
      const state = useStore(store);
      return h("p", null, `Count: ${state.count}`);
    }

    mount(App);

    root.unmount();
    root = undefined;

    expect(unsubscribeSpy).toHaveBeenCalledOnce();
  });

});