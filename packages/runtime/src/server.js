import { Fragment } from "./index.js";
import {
  withHookComponent,
  withHookRoot
} from "./hook-context.js";

const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);

const BOOLEAN_ATTRIBUTES = new Set([
  "allowFullScreen",
  "async",
  "autoFocus",
  "autoPlay",
  "checked",
  "controls",
  "default",
  "defer",
  "disabled",
  "formNoValidate",
  "hidden",
  "inert",
  "itemScope",
  "loop",
  "multiple",
  "muted",
  "noModule",
  "noValidate",
  "open",
  "playsInline",
  "readOnly",
  "required",
  "reversed",
  "scoped",
  "seamless",
  "selected"
]);

const OVERLOADED_BOOLEAN_ATTRIBUTES = new Set([
  "capture",
  "download"
]);

const STRING_BOOLEAN_ATTRIBUTES = new Set([
  "contentEditable",
  "draggable",
  "spellCheck",
  "translate"
]);

const URL_ATTRIBUTES = new Set([
  "action",
  "cite",
  "data",
  "formAction",
  "href",
  "itemID",
  "itemType",
  "poster",
  "src",
  "srcSet",
  "useMap",
  "xmlns"
]);

const ALLOWED_URL_SCHEMES = new Set([
  "http",
  "https",
  "mailto",
  "tel"
]);

const HTML_ATTRIBUTES = new Set([
  "accept",
  "acceptCharset",
  "accessKey",
  "action",
  "allow",
  "alt",
  "as",
  "autoComplete",
  "cellPadding",
  "cellSpacing",
  "charSet",
  "cite",
  "className",
  "cols",
  "colSpan",
  "content",
  "contentEditable",
  "contextMenu",
  "coords",
  "crossOrigin",
  "data",
  "dateTime",
  "decoding",
  "dir",
  "draggable",
  "encType",
  "enterKeyHint",
  "fetchPriority",
  "form",
  "formAction",
  "formEncType",
  "formMethod",
  "formTarget",
  "headers",
  "height",
  "high",
  "href",
  "hrefLang",
  "htmlFor",
  "httpEquiv",
  "id",
  "inputMode",
  "integrity",
  "is",
  "itemID",
  "itemProp",
  "itemRef",
  "itemType",
  "kind",
  "label",
  "lang",
  "list",
  "low",
  "max",
  "maxLength",
  "media",
  "method",
  "min",
  "minLength",
  "name",
  "nonce",
  "optimum",
  "pattern",
  "placeholder",
  "poster",
  "preload",
  "referrerPolicy",
  "rel",
  "role",
  "rowSpan",
  "rows",
  "sandbox",
  "scope",
  "shape",
  "size",
  "sizes",
  "span",
  "spellCheck",
  "src",
  "srcLang",
  "srcSet",
  "start",
  "step",
  "summary",
  "tabIndex",
  "target",
  "title",
  "translate",
  "type",
  "useMap",
  "value",
  "width",
  "wrap",
  "xmlns",
  "viewBox",
  "fill",
  "fillOpacity",
  "fillRule",
  "stroke",
  "strokeWidth",
  "strokeLinecap",
  "strokeLinejoin",
  "strokeOpacity",
  "d",
  "cx",
  "cy",
  "r",
  "x",
  "x1",
  "x2",
  "y",
  "y1",
  "y2"
]);

const UNITLESS_CSS_PROPERTIES = new Set([
  "animationIterationCount",
  "aspectRatio",
  "borderImageOutset",
  "borderImageSlice",
  "borderImageWidth",
  "boxFlex",
  "boxFlexGroup",
  "boxOrdinalGroup",
  "columnCount",
  "columns",
  "fillOpacity",
  "flex",
  "flexGrow",
  "flexPositive",
  "flexShrink",
  "flexNegative",
  "flexOrder",
  "gridArea",
  "gridColumn",
  "gridColumnEnd",
  "gridColumnSpan",
  "gridColumnStart",
  "gridRow",
  "gridRowEnd",
  "gridRowSpan",
  "gridRowStart",
  "fontWeight",
  "lineClamp",
  "lineHeight",
  "opacity",
  "order",
  "orphans",
  "scale",
  "tabSize",
  "widows",
  "zIndex",
  "zoom",
  "fillRule",
  "floodOpacity",
  "stopOpacity",
  "strokeDasharray",
  "strokeDashoffset",
  "strokeMiterlimit",
  "strokeOpacity",
  "strokeWidth"
]);

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "\"": return "&quot;";
      case "'": return "&#x27;";
    }
  });
}

function getChildren(element) {
  const children = element.props?.children;

  if (children == null) return [];
  return Array.isArray(children) ? children : [children];
}

function toStyleName(property) {
  if (property.startsWith("--")) return property;

  const kebabName = property.replace(/[A-Z]/g, (character) =>
    `-${character.toLowerCase()}`
  );

  return kebabName.startsWith("ms-")
    ? `-${kebabName}`
    : kebabName;
}

function isUnitlessProperty(property) {
  if (UNITLESS_CSS_PROPERTIES.has(property)) return true;

  const prefixedProperty = property.match(/^(Webkit|Moz|ms|O)([A-Z].*)$/);
  if (!prefixedProperty) return false;

  const unprefixedProperty = prefixedProperty[2].replace(
    /^[A-Z]/,
    (letter) => letter.toLowerCase()
  );

  return UNITLESS_CSS_PROPERTIES.has(unprefixedProperty);
}

function getStyleValue(property, value) {
  if (value == null) return null;
  const isCustomProperty = property.startsWith("--");

  if (
    (isCustomProperty && !/^--[A-Za-z0-9_-]+$/.test(property)) ||
    (!isCustomProperty && !/^-?[A-Za-z][A-Za-z0-9-]*$/.test(property))
  ) {
    throw new TypeError(`Invalid CSS property name "${property}".`);
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new TypeError(`Invalid numeric CSS value for "${property}".`);
    }

    if (
      value === 0 ||
      isCustomProperty ||
      isUnitlessProperty(property)
    ) {
      return String(value);
    }

    return `${value}px`;
  }

  if (typeof value !== "string") {
    throw new TypeError(`Invalid CSS value for "${property}".`);
  }

  return value;
}

function serializeStyle(style) {
  if (style == null) return "";

  if (typeof style !== "object" || Array.isArray(style)) {
    throw new TypeError("The style prop must be an object.");
  }

  const declarations = [];

  for (const [property, value] of Object.entries(style)) {
    const serializedValue = getStyleValue(property, value);

    if (serializedValue != null) {
      declarations.push(
        `${toStyleName(property)}:${serializedValue}`
      );
    }
  }

  return declarations.join(";");
}

function serializeAttribute(name, value) {
  if (name.toLowerCase() === "srcdoc") {
    throw new Error("VEYRO SSR: The srcDoc attribute is not supported.");
  }

  if (
    name === "children" ||
    name === "key" ||
    name === "dangerouslySetInnerHTML" ||
    /^on[A-Z]/.test(name)
  ) {
    if (name === "dangerouslySetInnerHTML" && value != null) {
      throw new Error(
        "dangerouslySetInnerHTML is not supported by renderToString()."
      );
    }

    return "";
  }

  if (value == null || name === "ref") {
    return "";
  }

  if (name === "style") {
    const style = serializeStyle(value);
    return style ? ` style="${escapeHTML(style)}"` : "";
  }

  const isDataOrAria = /^(data|aria)-[a-z0-9_.:-]+$/i.test(name);
  if (
    !HTML_ATTRIBUTES.has(name) &&
    !BOOLEAN_ATTRIBUTES.has(name) &&
    !OVERLOADED_BOOLEAN_ATTRIBUTES.has(name) &&
    !isDataOrAria
  ) {
    return "";
  }

  if (BOOLEAN_ATTRIBUTES.has(name)) {
    return value === true ? ` ${attributeName(name)}=""` : "";
  }

  if (OVERLOADED_BOOLEAN_ATTRIBUTES.has(name) && typeof value === "boolean") {
    return value ? ` ${attributeName(name)}=""` : "";
  }

  if (
    typeof value === "boolean" &&
    !isDataOrAria &&
    !STRING_BOOLEAN_ATTRIBUTES.has(name)
  ) {
    return "";
  }

  if (
    typeof value !== "string" &&
    typeof value !== "number" &&
    typeof value !== "boolean"
  ) {
    throw new TypeError(`Invalid value for HTML attribute "${name}".`);
  }

  if (URL_ATTRIBUTES.has(name)) {
    validateURLAttribute(name, value);
  }

  return ` ${attributeName(name)}="${escapeHTML(value)}"`;
}

function attributeName(name) {
  if (name === "className") return "class";
  if (name === "htmlFor") return "for";
  return name.replace(/[A-Z]/g, (character) => character.toLowerCase());
}

function getURLCandidates(name, value) {
  const text = String(value);

  if (name === "srcSet") {
    return text.split(",")
      .map((candidate) => candidate.trim().split(/\s+/, 1)[0])
      .filter(Boolean);
  }

  if (name === "itemType") {
    return text.trim().split(/\s+/).filter(Boolean);
  }

  return [text];
}

function getURLScheme(value) {
  const normalized = value
    .replace(/%([0-7][0-9a-f])/gi, (encoded, hex) => {
      const character = String.fromCharCode(parseInt(hex, 16));
      return /[a-z0-9+.-\s\u0000-\u001f\u007f-\u009f]/i.test(character)
        ? character
        : encoded;
    })
    .replace(/[\s\u0000-\u001f\u007f-\u009f\ufeff]/g, "")
    .replace(/\\/g, "/");
  const match = normalized.match(/^([a-z][a-z0-9+.-]*):/i);

  return match?.[1].toLowerCase() ?? null;
}

function validateURLAttribute(name, value) {
  for (const candidate of getURLCandidates(name, value)) {
    const scheme = getURLScheme(candidate);

    if (scheme && !ALLOWED_URL_SCHEMES.has(scheme)) {
      const reason = scheme === "data"
        ? "data: URLs are not supported"
        : `URL scheme "${scheme}:" is not allowed`;
      throw new Error(`VEYRO SSR: ${reason} in "${name}".`);
    }
  }
}

function renderElement(element) {
  if (typeof element.type === "function") {
    const component = { type: element.type, hooks: [] };
    const root = {
      effects: new Map(),
      schedule() {}
    };

    const output = withHookRoot(root, () =>
      withHookComponent(
        component,
        () => element.type(element.props || {})
      )
    );

    return renderNode(output);
  }

  if (typeof element.type !== "string" || element.type.length === 0) {
    throw new TypeError("VEYRO SSR: Invalid element type.");
  }

  const tagName = element.type;
  const normalizedTagName = tagName.toLowerCase();

  if (!/^[A-Za-z][A-Za-z0-9-]*$/.test(tagName)) {
    throw new TypeError("VEYRO SSR: Invalid HTML element name.");
  }

  if (normalizedTagName === "script" || normalizedTagName === "style") {
    throw new Error(
      `VEYRO SSR: Rendering <${normalizedTagName}> elements is not supported.`
    );
  }

  const props = element.props || {};
  const attributes = Object.entries(props)
    .map(([name, value]) => serializeAttribute(name, value))
    .join("");
  const children = getChildren(element);

  if (VOID_ELEMENTS.has(normalizedTagName)) {
    if (children.length > 0) {
      throw new Error(
        `VEYRO SSR: Void element <${tagName}> cannot have children.`
      );
    }

    return `<${tagName}${attributes}>`;
  }

  return `<${tagName}${attributes}>${
    children.map(renderNode).join("")
  }</${tagName}>`;
}

function renderNode(node) {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") {
    return escapeHTML(node);
  }
  if (Array.isArray(node)) {
    return node.map(renderNode).join("");
  }
  if (typeof node !== "object" || !("type" in node)) {
    throw new TypeError("VEYRO SSR: Unsupported child value.");
  }
  if (node.type === Fragment) {
    return getChildren(node).map(renderNode).join("");
  }

  return renderElement(node);
}

export function renderToString(node) {
  return renderNode(node);
}
