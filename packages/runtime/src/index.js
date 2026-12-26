
export const Fragment = Symbol("VEYRO.Fragment");

export function createElement(type, props, ...children) {
  const { key = null, ...rest } = props || {};

  return {
    type,
    key,
    props: {
      ...rest,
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

  return {
    component: activeComponent,
    index
  };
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
      root?.schedule();
    }
  }

  return [hook.value, setState];
}

export function useEffect(effect, deps) {
  const { component, index } = getHook();
  const root = currentRoot;
  const previous = component.hooks[index];

  const changed =
    !previous ||
    !deps ||
    !previous.deps ||
    deps.length !== previous.deps.length ||
    deps.some((value, i) =>
      !Object.is(value, previous.deps[i])
    );

  if (changed) {
    const hook = {
      deps: deps ? [...deps] : undefined,
      cleanup: previous?.cleanup
    };

    component.hooks[index] = hook;

    let effects = root.effects.get(component);

    if (!effects) {
      effects = [];
      root.effects.set(component, effects);
    }

    effects.push(() => {
      if (!root.isMounted()) return;

      const previousCleanup = hook.cleanup;
      hook.cleanup = undefined;
      previousCleanup?.();

      if (!root.isMounted()) return;

      const nextCleanup = effect();

      if (root.isMounted()) {
        hook.cleanup = nextCleanup;
      } else {
        nextCleanup?.();
      }
    });
  }
}

export function useStore(store) {
  const [state, setState] = useState(store.getState());

  useEffect(() => {
    return store.subscribe(setState);
  }, [store]);

  return state;
}

function flushEffects(instance, root) {
  if (!instance || !root.isMounted()) return;

  if (instance.kind === "component") {
    const component = root.components.get(instance.path);

    for (const effect of root.effects.get(component) || []) {
      if (!root.isMounted()) return;
      effect();
    }

    flushEffects(instance.child, root);
    return;
  }

  if (instance.kind === "element" || instance.kind === "fragment") {
    for (const child of instance.children || []) {
      flushEffects(child, root);

      if (!root.isMounted()) return;
    }
  }
}

function cleanup(component) {
  for (const hook of component.hooks) {
    if (typeof hook?.cleanup === "function") {
      hook.cleanup();
      hook.cleanup = undefined;
    }
  }
}

function normalizeNode(node) {
  if (Array.isArray(node)) {
    return {
      type: Fragment,
      props: { children: node }
    };
  }

  return node;
}

function getChildren(node) {
  const children = node?.props?.children;

  if (children == null) return [];
  return Array.isArray(children) ? children : [children];
}

function firstDom(instance) {
  if (!instance) return null;

  if (instance.kind === "component") {
    return firstDom(instance.child);
  }

  return instance.kind === "fragment"
    ? instance.start
    : instance.dom;
}

function lastDom(instance) {
  if (!instance) return null;

  if (instance.kind === "component") {
    return lastDom(instance.child);
  }

  return instance.kind === "fragment"
    ? instance.end
    : instance.dom;
}

function moveBefore(parent, instance, anchor) {
  const first = firstDom(instance);
  const last = lastDom(instance);

  if (!first || !last) return;

  if (last.nextSibling === anchor) return;

  const fragment = document.createDocumentFragment();
  let current = first;

  while (current) {
    const next = current.nextSibling;
    fragment.appendChild(current);

    if (current === last) break;
    current = next;
  }

  parent.insertBefore(fragment, anchor);
}

function removeInstance(parent, instance, root) {
  if (!instance) return;

  disposeInstance(instance, root);

  const first = firstDom(instance);
  const last = lastDom(instance);

  if (!first || !last) return;

  let current = first;

  while (current) {
    const next = current.nextSibling;
    parent.removeChild(current);

    if (current === last) break;
    current = next;
  }
}

function disposeInstance(instance, root) {
  if (!instance) return;

  if (instance.kind === "component") {
    const component = instance.component ||
      root.components.get(instance.path);

    if (component) {
      cleanup(component);

      if (root.components.get(instance.path) === component) {
        root.components.delete(instance.path);
      }
    }

    disposeInstance(instance.child, root);
    return;
  }

  if (instance.kind === "element" || instance.kind === "fragment") {
    for (const child of instance.children || []) {
      disposeInstance(child, root);
    }
  }
}

function updateStyle(element, previous, next) {
  previous = previous || {};
  next = next || {};

  for (const property of Object.keys(previous)) {
    if (!(property in next)) {
      element.style[property] = "";
    }
  }

  for (const [property, value] of Object.entries(next)) {
    if (previous[property] !== value) {
      element.style[property] = value ?? "";
    }
  }
}

function updateEvent(element, instance, name, nextHandler) {
  const previousHandler = instance.events[name];

  if (previousHandler === nextHandler) return;

  const eventName = name.slice(2).toLowerCase();

  if (previousHandler) {
    element.removeEventListener(eventName, previousHandler);
  }

  if (typeof nextHandler === "function") {
    element.addEventListener(eventName, nextHandler);
    instance.events[name] = nextHandler;
  } else {
    delete instance.events[name];
  }
}

function updateProp(element, instance, name, previous, next) {
  if (name === "children" || name === "key") return;

  if (name.startsWith("on")) {
    updateEvent(element, instance, name, next);
    return;
  }

  if (name === "className") {
    if (previous !== next) {
      element.setAttribute("class", next ?? "");
    }
    return;
  }

  if (name === "style") {
    updateStyle(element, previous, next);
    return;
  }

  if (name === "value" || name === "checked") {
    if (next == null) {
      if (name === "value") element.value = "";
      else element.checked = false;
    } else if (element[name] !== next) {
      element[name] = next;
    }
    return;
  }

  if (next == null || next === false) {
    element.removeAttribute(name);
    return;
  }

  if (next === true) {
    element.setAttribute(name, "");
    return;
  }

  if (previous !== next) {
    element.setAttribute(name, String(next));
  }
}

function patchProps(element, instance, previousProps, nextProps) {
  const names = new Set([
    ...Object.keys(previousProps || {}),
    ...Object.keys(nextProps || {})
  ]);

  for (const name of names) {
    updateProp(
      element,
      instance,
      name,
      previousProps?.[name],
      nextProps?.[name]
    );
  }
}


function getNodeKey(rawNode) {
  const node = normalizeNode(rawNode);

  if (!node || typeof node !== "object") {
    return null;
  }

  return node.key ?? node.props?.key ?? null;
}

function getKeyPath(path, key) {
  return `${path}/key:${encodeURIComponent(
    `${typeof key}:${String(key)}`
  )}`;
}



function reconcileChildren(parent, oldChildren, newChildren, root, path, boundary) {
  const keyedOld = new Map();
  const unkeyedOld = [];

  // Separate previous children into keyed and unkeyed children.
  for (const child of oldChildren) {
    if (child.key != null) {
      keyedOld.set(child.key, child);
    } else {
      unkeyedOld.push(child);
    }
  }

  // Match new children with their previous instances.
  const matches = [];
  const seenKeys = new Set();

  for (let i = 0; i < newChildren.length; i++) {
    const rawNode = newChildren[i];
    const key = getNodeKey(rawNode);

    if (key != null) {
      if (
        typeof key === "object" ||
        typeof key === "function"
      ) {
        throw new Error(
          "VEYRO: Keys must be primitive values."
        );
      }

      if (seenKeys.has(key)) {
        throw new Error(
          `VEYRO: Duplicate key "${String(key)}".`
        );
      }

      seenKeys.add(key);

      matches.push({
        old: keyedOld.get(key) || null,
        path: getKeyPath(path, key)
      });

      keyedOld.delete(key);
    } else {
      matches.push({
        old: oldChildren[i]?.key == null
          ? oldChildren[i]
          : null,
        path: `${path}/${i}`
      });
    }
  }

  const reusedUnkeyed = new Set(
    matches
      .map(match => match.old)
      .filter(child => child?.key == null)
  );
  let unkeyedIndex = 0;

  for (let i = 0; i < matches.length; i++) {
    if (
      getNodeKey(newChildren[i]) != null ||
      matches[i].old
    ) {
      continue;
    }

    while (
      unkeyedIndex < unkeyedOld.length &&
      reusedUnkeyed.has(unkeyedOld[unkeyedIndex])
    ) {
      unkeyedIndex++;
    }

    const old = unkeyedOld[unkeyedIndex++] || null;
    matches[i].old = old;

    if (old) {
      reusedUnkeyed.add(old);
    }
  }

  const result = [];
  let anchor = boundary;

  // Reconcile backwards so existing DOM nodes can be moved
  // into their correct positions.
  for (let i = newChildren.length - 1; i >= 0; i--) {
    const match = matches[i];

    const child = reconcileNode(
      parent,
      match.old,
      newChildren[i],
      root,
      match.path,
      anchor
    );

    result[i] = child;

    moveBefore(parent, child, anchor);
    anchor = firstDom(child);
  }

  // Remove previous children that were not reused.
  const reused = new Set(
    matches.map(match => match.old).filter(Boolean)
  );

  for (const oldChild of oldChildren) {
    if (!reused.has(oldChild)) {
      removeInstance(parent, oldChild, root);
    }
  }

  return result;
}


function reconcileNode(parent, oldInstance, rawNode, root, path, anchor) {
  const node = normalizeNode(rawNode);

  if (node == null || typeof node === "boolean") {
    if (oldInstance?.kind === "empty") {
      return oldInstance;
    }

    if (oldInstance) {
      removeInstance(parent, oldInstance, root);
    }

    const dom = document.createComment("empty");
    parent.insertBefore(dom, anchor);

    return {
      kind: "empty",
      dom
    };
  }

  if (typeof node === "string" || typeof node === "number") {
    const value = String(node);

    if (oldInstance?.kind === "text") {
      if (oldInstance.dom.nodeValue !== value) {
        oldInstance.dom.nodeValue = value;
      }

      return oldInstance;
    }

    if (oldInstance) {
      removeInstance(parent, oldInstance, root);
    }

    const dom = document.createTextNode(value);
    parent.insertBefore(dom, anchor);

    return {
      kind: "text",
      dom
    };
  }

  if (node.type === Fragment) {
    let instance = oldInstance;

    if (instance?.kind !== "fragment") {
      if (instance) {
        removeInstance(parent, instance, root);
      }

      const start = document.createComment("fragment-start");
      const end = document.createComment("fragment-end");

      parent.insertBefore(start, anchor);
      parent.insertBefore(end, anchor);

      instance = {
        kind: "fragment",
        start,
        end,
        children: []
      };
    }

    instance.children = reconcileChildren(
      parent,
      instance.children,
      getChildren(node),
      root,
      path,
      instance.end
    );

    instance.key = getNodeKey(node);

    return instance;
  }

  if (typeof node.type === "function") {
    let component = root.components.get(path);
    let instance = oldInstance;
    const reusedComponent =
      instance?.kind === "component" &&
      instance.type === node.type
        ? instance.component || root.components.get(instance.path)
        : null;

    if (
      component &&
      component.type !== node.type
    ) {
      cleanup(component);
      root.components.delete(path);
      component = null;
    }

    if (
      reusedComponent &&
      reusedComponent.type === node.type
    ) {
      if (component && component !== reusedComponent) {
        cleanup(component);
        root.components.delete(path);
      }

      if (
        instance.path !== path &&
        root.components.get(instance.path) === reusedComponent
      ) {
        root.components.delete(instance.path);
      }

      component = reusedComponent;
      root.components.set(path, component);
    }

    if (
      instance?.kind !== "component" ||
      instance.type !== node.type
    ) {
      if (instance) {
        removeInstance(parent, instance, root);
      }

      instance = {
        kind: "component",
        type: node.type,
        path,
        child: null,
        component: null
      };
    }

    if (!component) {
      component = {
        type: node.type,
        hooks: []
      };

      root.components.set(path, component);
    }

    instance.path = path;
    instance.component = component;
    root.used.add(path);

    const previousComponent = activeComponent;
    const previousIndex = hookIndex;

    activeComponent = component;
    hookIndex = 0;

    let output;

    try {
      output = node.type(node.props || {});
    } finally {
      activeComponent = previousComponent;
      hookIndex = previousIndex;
    }

    instance.child = reconcileNode(
      parent,
      instance.child,
      output,
      root,
      `${path}/output`,
      anchor
    );

    instance.key = getNodeKey(node);

    return instance;
  }

  if (typeof node.type !== "string") {
    throw new Error("VEYRO: Invalid element type.");
  }

  let instance = oldInstance;

  if (
    instance?.kind !== "element" ||
    instance.type !== node.type
  ) {
    if (instance) {
      removeInstance(parent, instance, root);
    }

    const element = document.createElement(node.type);

    instance = {
      kind: "element",
      type: node.type,
      dom: element,
      props: {},
      events: {},
      children: []
    };

    parent.insertBefore(element, anchor);
  }

  patchProps(
    instance.dom,
    instance,
    instance.props,
    node.props || {}
  );

  instance.children = reconcileChildren(
    instance.dom,
    instance.children,
    getChildren(node),
    root,
    path,
    null
  );

  instance.props = { ...(node.props || {}) };
  instance.key = getNodeKey(node);

  return instance;
}

export function createRoot(container) {
  let tree;
  let instance = null;
  let pending = false;
  let mounted = true;

  const root = {
    components: new Map(),
    effects: new Map(),
    used: new Set(),

    isMounted() {
      return mounted;
    },

    schedule() {
      if (pending || !mounted) return;

      pending = true;

      queueMicrotask(() => {
        pending = false;

        if (mounted) {
          render();
        }
      });
    }
  };

  function render() {
    if (!mounted || tree === undefined) return;

    const previousRoot = currentRoot;
    currentRoot = root;

    root.effects = new Map();
    root.used = new Set();

    try {
      instance = reconcileNode(
        container,
        instance,
        tree,
        root,
        "root",
        null
      );

      for (const [path, component] of root.components) {
        if (!root.used.has(path)) {
          cleanup(component);
          root.components.delete(path);
        }
      }

      flushEffects(instance, root);
    } finally {
      currentRoot = previousRoot;
    }
  }

  return {
    render(node) {
      if (!mounted) {
        mounted = true;
      }

      tree = node;
      render();
    },

    unmount() {
      if (!mounted) return;

      mounted = false;
      root.effects.clear();

      for (const component of root.components.values()) {
        cleanup(component);
      }

      root.components.clear();
      instance = null;
      tree = undefined;

      container.replaceChildren();
    }
  };
}