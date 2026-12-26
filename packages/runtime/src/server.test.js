// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  Fragment,
  createElement as h,
  useEffect,
  useState,
  useStore
} from "./index.js";
import { jsx } from "./jsx-runtime.js";
import { renderToString } from "./server.js";

describe("renderToString", () => {
  it("renders nested HTML elements", () => {
    const tree = h(
      "div",
      null,
      h("h1", null, "VEYRO.js"),
      h("p", null, "Server rendering")
    );

    expect(renderToString(tree)).toBe(
      "<div><h1>VEYRO.js</h1><p>Server rendering</p></div>"
    );
  });

  it("renders string and numeric children", () => {
    expect(renderToString(h("p", null, "Count: ", 42)))
      .toBe("<p>Count: 42</p>");
  });

  it("escapes HTML-sensitive text characters", () => {
    expect(renderToString(h("p", null, `& < > " '`)))
      .toBe("<p>&amp; &lt; &gt; &quot; &#x27;</p>");
  });

  it("escapes attribute values", () => {
    expect(renderToString(h("div", { title: `& < > " '` })))
      .toBe('<div title="&amp; &lt; &gt; &quot; &#x27;"></div>');
  });

  it("renders function components", () => {
    function Greeting({ name }) {
      return h("h1", null, "Hello, ", name, "!");
    }

    expect(renderToString(h(Greeting, { name: "VEYRO" })))
      .toBe("<h1>Hello, VEYRO!</h1>");
  });

  it("renders nested function components", () => {
    function Greeting({ name }) {
      return h("strong", null, name);
    }

    function Page() {
      return h("p", null, "Hello ", h(Greeting, { name: "VEYRO" }));
    }

    expect(renderToString(h(Page))).toBe("<p>Hello <strong>VEYRO</strong></p>");
  });

  it("renders fragments without wrapper elements", () => {
    expect(renderToString(h(Fragment, null, h("b", null, "A"), "B")))
      .toBe("<b>A</b>B");
  });

  it("renders arrays and nested arrays", () => {
    expect(renderToString([
      h("span", null, "one"),
      [h("span", null, "two"), ["three"]]
    ])).toBe("<span>one</span><span>two</span>three");
  });

  it("omits null, undefined, and boolean children", () => {
    expect(renderToString(h(
      "div",
      null,
      null,
      undefined,
      false,
      true,
      "visible"
    ))).toBe("<div>visible</div>");
  });

  it("serializes boolean HTML attributes and omits false values", () => {
    expect(renderToString(h("input", {
      disabled: true,
      checked: false,
      required: true
    }))).toBe('<input disabled="" required="">');
  });

  it("serializes enumerated boolean attributes and ARIA values", () => {
    expect(renderToString(h("div", {
      contentEditable: false,
      "aria-hidden": true
    }))).toBe('<div contenteditable="false" aria-hidden="true"></div>');
  });

  it("maps className and htmlFor to HTML attribute names", () => {
    expect(renderToString(h("label", {
      className: "field",
      htmlFor: "email"
    }, "Email"))).toBe('<label class="field" for="email">Email</label>');
  });

  it("omits event handlers and internal attributes", () => {
    expect(renderToString(h("button", {
      onClick() {},
      key: "internal",
      id: "save",
      title: null,
      ignoredProperty: "ignored"
    }, "Save"))).toBe('<button id="save">Save</button>');
  });

  it("serializes inline styles and numeric CSS values", () => {
    expect(renderToString(h("div", {
      style: {
        color: "red",
        fontSize: 20,
        lineHeight: 1.5,
        marginTop: 0,
        "--gap": 2
      }
    }))).toBe(
      '<div style="color:red;font-size:20px;line-height:1.5;margin-top:0;--gap:2"></div>'
    );
  });

  it("renders void elements without closing tags", () => {
    expect(renderToString(h("img", { src: "/image.png", alt: "Image" })))
      .toBe('<img src="/image.png" alt="Image">');
    expect(renderToString(h("br"))).toBe("<br>");
  });

  it("rejects children on void elements", () => {
    expect(() => renderToString(h("img", null, "invalid")))
      .toThrow("Void element <img> cannot have children.");
  });

  it("rejects invalid element types", () => {
    expect(() => renderToString({ type: 42, props: {} }))
      .toThrow("VEYRO SSR: Invalid element type.");
  });

  it("rejects invalid element names", () => {
    expect(() => renderToString({
      type: 'div onclick="alert(1)"',
      props: {}
    })).toThrow("VEYRO SSR: Invalid HTML element name.");
  });

  it("rejects unsupported raw HTML", () => {
    expect(() => renderToString(h("div", {
      dangerouslySetInnerHTML: { __html: "<b>raw</b>" }
    }))).toThrow("dangerouslySetInnerHTML is not supported");
  });

  it("rejects script and style elements", () => {
    expect(() => renderToString(h("script", null, "alert(1)")))
      .toThrow("Rendering <script> elements is not supported.");
    expect(() => renderToString(h("STYLE")))
      .toThrow("Rendering <style> elements is not supported.");
  });

  it("rejects unsafe schemes across supported URL attributes", () => {
    const unsafeAttributes = [
      ["action", "javascript:alert(1)"],
      ["cite", "javascript:alert(1)"],
      ["data", "javascript:alert(1)"],
      ["formAction", "javascript:alert(1)"],
      ["href", "javascript:alert(1)"],
      ["itemID", "javascript:alert(1)"],
      ["itemType", "https://schema.org/Person javascript:alert(1)"],
      ["poster", "javascript:alert(1)"],
      ["src", "javascript:alert(1)"],
      ["srcSet", "/safe.png 1x, javascript:alert(1) 2x"],
      ["useMap", "javascript:alert(1)"],
      ["xmlns", "javascript:alert(1)"]
    ];

    for (const [attribute, value] of unsafeAttributes) {
      expect(() => renderToString(h("div", { [attribute]: value })))
        .toThrow();
    }
  });

  it("rejects mixed-case, whitespace-obfuscated, and encoded schemes", () => {
    const unsafeURLs = [
      "JaVaScRiPt:alert(1)",
      "jAvAsCrIpT:alert(1)",
      "java\nscript:alert(1)",
      "java\t script:alert(1)",
      "java\u0000script:alert(1)",
      "java\u001fscript:alert(1)",
      "java\u007fscript:alert(1)",
      "%6A%61vascript:alert(1)",
      "java%73cript:alert(1)",
      "java%0ascript:alert(1)",
      "vbscript:msgbox(1)",
      "blob:https://example.com/resource",
      "data:text/html,unsafe"
    ];

    for (const href of unsafeURLs) {
      expect(() => renderToString(h("a", { href }))).toThrow();
    }
  });

  it("accepts mailto and tel URLs", () => {
    expect(renderToString(h("a", {
      href: "mailto:support@example.com"
    }, "Email support"))).toBe(
      '<a href="mailto:support@example.com">Email support</a>'
    );

    expect(renderToString(h("a", {
      href: "tel:+15551234567"
    }, "Call us"))).toBe('<a href="tel:+15551234567">Call us</a>');
  });

  it("preserves safe relative, fragment, HTTP, and HTTPS URLs", () => {
    expect(renderToString(h("a", {
      href: "/about",
      id: "relative"
    }, "About"))).toBe('<a href="/about" id="relative">About</a>');

    expect(renderToString(h("a", {
      href: "#details"
    }, "Details"))).toBe('<a href="#details">Details</a>');

    expect(renderToString(h("img", {
      src: "../images/logo.png",
      srcSet: "/small.png 1x, #medium 2x, https://cdn.example.com/large.png 3x",
      alt: "Logo"
    }))).toBe(
      '<img src="../images/logo.png" srcset="/small.png 1x, #medium 2x, https://cdn.example.com/large.png 3x" alt="Logo">'
    );

    expect(renderToString(h("a", {
      href: "https://example.com/page"
    }))).toBe('<a href="https://example.com/page"></a>');

    expect(renderToString(h("form", {
      action: "http://example.com/submit"
    }))).toBe('<form action="http://example.com/submit"></form>');
  });

  it("rejects unsafe srcSet candidates in every position", () => {
    const unsafeSrcSets = [
      "javascript:alert(1) 1x, /safe.png 2x",
      "/safe.png 1x, javascript:alert(1) 2x, https://cdn.example.com/image.png 3x",
      "/safe.png 1x, https://cdn.example.com/image.png 2x, javascript:alert(1) 3x"
    ];

    for (const srcSet of unsafeSrcSets) {
      expect(() => renderToString(h("img", { srcSet }))).toThrow();
    }
  });

  it("rejects file URLs", () => {
    expect(() => renderToString(h("a", {
      href: "file:///etc/passwd"
    }))).toThrow('URL scheme "file:" is not allowed');
  });

  it("rejects srcDoc entirely", () => {
    expect(() => renderToString(h("iframe", {
      srcDoc: "<script>alert(1)</script>"
    }))).toThrow("The srcDoc attribute is not supported.");

    expect(() => renderToString(h("iframe", { srcDoc: null })))
      .toThrow("The srcDoc attribute is not supported.");
  });

  it("uses the existing JSX runtime element shape", () => {
    const tree = jsx("p", { children: "JSX runtime" });

    expect(renderToString(tree)).toBe("<p>JSX runtime</p>");
  });

  it("keeps component state separate between render calls", () => {
    let initializations = 0;

    function Counter() {
      const [count] = useState(() => ++initializations);
      return h("p", null, count);
    }

    expect(renderToString(h(Counter))).toBe("<p>1</p>");
    expect(renderToString(h(Counter))).toBe("<p>2</p>");
  });

  it("does not execute effects or subscribe stores during rendering", () => {
    let effectRuns = 0;
    let subscriptions = 0;
    const store = {
      getState: () => "ready",
      subscribe() {
        subscriptions++;
        return () => {};
      }
    };

    function App() {
      useEffect(() => {
        effectRuns++;
      }, []);
      const state = useStore(store);
      return h("p", null, state);
    }

    expect(renderToString(h(App))).toBe("<p>ready</p>");
    expect(effectRuns).toBe(0);
    expect(subscriptions).toBe(0);
  });
});
