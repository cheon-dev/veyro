/**
 * Find the first route whose path exactly matches the pathname.
 * Returns null when no route matches.
 */
export function matchRoute(pathname, routes) {
  return routes.find((route) => route.path === pathname) ?? null;
}

export function createBrowserHistory(browser = window) {
  const listeners = new Set();
  const getPath = () => browser.location.pathname;

  function notify() {
    for (const listener of listeners) {
      listener(getPath());
    }
  }

  browser.addEventListener("popstate", notify);

  return {
    getPath,

    navigate(path) {
      browser.history.pushState(null, "", path);
      notify();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    dispose() {
      browser.removeEventListener("popstate", notify);
      listeners.clear();
    }
  };
}