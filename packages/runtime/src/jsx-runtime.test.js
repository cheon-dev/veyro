// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { createRoot, Fragment } from "./index.js";
import { jsx, jsxs, jsxDEV } from "./jsx-runtime.js";

let root;
let container;

afterEach(() => {
  root?.unmount();
  container?.remove();

  root = undefined;
  container = undefined;
});

describe("VEYRO JSX Runtime", () => {
  it("creates a JSX element", () => {
    const element = jsx("h1", {
      children: "Hello VEYRO"
    });

    expect(element.type).toBe("h1");
    expect(element.props.children).toBe("Hello VEYRO");
    expect(element.key).toBeNull();
  });

  it("preserves JSX keys", () => {
    const element = jsx("li", {
      children: "Item"
    }, "item-1");

    expect(element.key).toBe("item-1");
  });

  it("supports multiple JSX children", () => {
    const element = jsxs("div", {
      children: [
        jsx("h1", { children: "Hello" }),
        jsx("p", { children: "Welcome to VEYRO" })
      ]
    });

    expect(element.props.children).toHaveLength(2);
  });

  it("supports the development JSX factory", () => {
    const element = jsxDEV("h1", {
      children: "Development Mode"
    });

    expect(element.type).toBe("h1");
    expect(element.props.children).toBe("Development Mode");
  });

  it("renders JSX fragments", () => {
    container = document.createElement("div");
    document.body.append(container);

    root = createRoot(container);

    root.render(
      jsx(Fragment, {
        children: [
          jsx("h1", { children: "Hello VEYRO" }),
          jsx("p", { children: "JSX Fragment" })
        ]
      })
    );

    expect(container.querySelector("h1").textContent)
      .toBe("Hello VEYRO");

    expect(container.querySelector("p").textContent)
      .toBe("JSX Fragment");
  });
});