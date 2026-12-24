import type {
  VeyroElement,
  VeyroNode,
  VeyroKey,
  VeyroHTMLAttributes
} from "./index.js";

export { Fragment } from "./index.js";

export namespace JSX {
  export type Element = VeyroElement;

  export type ElementType =
    | string
    | ((props: any) => VeyroNode)
    | typeof import("./index.js").Fragment;

  export interface ElementChildrenAttribute {
    children: {};
  }

  export interface IntrinsicAttributes {
    key?: VeyroKey;
  }

  export interface IntrinsicElements {
    [elementName: string]: VeyroHTMLAttributes;
  }
}

export declare function jsx(
  type: JSX.ElementType,
  props?: Record<string, unknown> | null,
  key?: VeyroKey
): VeyroElement;

export declare function jsxs(
  type: JSX.ElementType,
  props?: Record<string, unknown> | null,
  key?: VeyroKey
): VeyroElement;

export declare function jsxDEV(
  type: JSX.ElementType,
  props?: Record<string, unknown> | null,
  key?: VeyroKey,
  isStaticChildren?: boolean,
  source?: unknown,
  self?: unknown
): VeyroElement;