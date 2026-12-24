import { Fragment } from "./index.js";

export { Fragment };

export function jsx(type, props, key) {
  return {
    type,
    key: key ?? null,
    props: props || {}
  };
}

export const jsxs = jsx;
export const jsxDEV = jsx;