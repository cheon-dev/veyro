let activeComponent = null;
let hookIndex = 0;
let currentRoot = null;

export function getHook() {
  if (!activeComponent) {
    throw new Error("Hooks must be called inside a component.");
  }

  const index = hookIndex++;

  return {
    component: activeComponent,
    index
  };
}

export function getCurrentRoot() {
  return currentRoot;
}

export function withHookRoot(root, render) {
  const previousRoot = currentRoot;
  currentRoot = root;

  try {
    return render();
  } finally {
    currentRoot = previousRoot;
  }
}

export function withHookComponent(component, render) {
  const previousComponent = activeComponent;
  const previousIndex = hookIndex;

  activeComponent = component;
  hookIndex = 0;

  try {
    return render();
  } finally {
    activeComponent = previousComponent;
    hookIndex = previousIndex;
  }
}
