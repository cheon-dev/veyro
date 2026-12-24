export const Fragment = Symbol("VEYRO.Fragment");

export function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...props,
      children: children.flat(Infinity)
    }
  };
}

let activeComponent = null;
let hookIndex = 0;
let currentRoot = null;

function getHook() {
  if (!activeComponent) {
    throw new Error("Hooks must be called inside a component.");
  }

  const index = hookIndex++;
  return { component: activeComponent, index };
}

export function useState(initialValue) {
  const { component, index } = getHook();
  const root = currentRoot;

  if (!(index in component.hooks)) {
    component.hooks[index] = {
      value: typeof initialValue === "function"
        ? initialValue()
        : initialValue
    };
  }

  const hook = component.hooks[index];

  function setState(next) {
    const value = typeof next === "function"
      ? next(hook.value)
      : next;

    if (!Object.is(value, hook.value)) {
      hook.value = value;
      root.schedule();
    }
  }

  return [hook.value, setState];
}

export function useEffect(effect, deps) {
  const { component, index } = getHook();
  const previous = component.hooks[index];

  const changed = !previous || !deps || !previous.deps ||
    deps.length !== previous.deps.length ||
    deps.some((value, i) => !Object.is(value, previous.deps[i]));

  if (changed) {
    const hook = { deps, cleanup: previous?.cleanup };
    component.hooks[index] = hook;

    currentRoot.effects.push(() => {
      hook.cleanup?.();
      hook.cleanup = effect();
    });
  }
}

function cleanup(component) {
  for (const hook of component.hooks) {
    if (typeof hook?.cleanup === "function") hook.cleanup();
  }
}

function renderNode(node, root, path) {
  if (node == null || typeof node === "boolean") {
    return document.createTextNode("");
  }

  if (typeof node === "string" || typeof node === "number") {
    return document.createTextNode(String(node));
  }

  if (Array.isArray(node)) {
    const fragment = document.createDocumentFragment();
    node.forEach((child, i) => {
      fragment.append(renderNode(child, root, `${path}/${i}`));
    });
    return fragment;
  }

  if (node.type === Fragment) {
    return renderNode(node.props.children, root, `${path}/fragment`);
  }

  if (typeof node.type === "function") {
    let component = root.components.get(path);

    if (component && component.type !== node.type) {
      cleanup(component);
      component = null;
    }

    if (!component) {
      component = { type: node.type, hooks: [] };
      root.components.set(path, component);
    }

    root.used.add(path);

    const previousComponent = activeComponent;
    const previousIndex = hookIndex;
    activeComponent = component;
    hookIndex = 0;

    let result;
    try {
      result = node.type(node.props);
    } finally {
      activeComponent = previousComponent;
      hookIndex = previousIndex;
    }

    return renderNode(result, root, `${path}/output`);
  }

  const element = document.createElement(node.type);

  for (const [name, value] of Object.entries(node.props || {})) {
    if (name === "children" || name === "key") continue;

    if (name.startsWith("on") && typeof value === "function") {
      element.addEventListener(name.slice(2).toLowerCase(), value);
    } else if (name === "className") {
      element.setAttribute("class", value);
    } else if (name === "style" && typeof value === "object") {
      Object.assign(element.style, value);
    } else if (name === "value" || name === "checked") {
      element[name] = value;
    } else if (value === true) {
      element.setAttribute(name, "");
    } else if (value !== false && value != null) {
      element.setAttribute(name, String(value));
    }
  }

  element.append(renderNode(node.props?.children, root, `${path}/children`));
  return element;
}

export function createRoot(container) {
  let tree;
  let pending = false;
  let mounted = true;

  const root = {
    components: new Map(),
    effects: [],
    used: new Set(),

    schedule() {
      if (pending || !mounted) return;
      pending = true;
      queueMicrotask(() => {
        pending = false;
        if (mounted) render();
      });
    }
  };

  function render() {
    const previousRoot = currentRoot;
    currentRoot = root;
    root.effects = [];
    root.used = new Set();

    try {
      const dom = renderNode(tree, root, "root");
      container.replaceChildren(dom);

      for (const [path, component] of root.components) {
        if (!root.used.has(path)) {
          cleanup(component);
          root.components.delete(path);
        }
      }

      for (const effect of root.effects) effect();
    } finally {
      currentRoot = previousRoot;
    }
  }

  return {
    render(node) {
      mounted = true;
      tree = node;
      render();
    },

    unmount() {
      mounted = false;
      for (const component of root.components.values()) cleanup(component);
      root.components.clear();
      container.replaceChildren();
    }
  };
}