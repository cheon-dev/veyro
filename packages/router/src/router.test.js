import { describe, expect, it } from "vitest";
import { createBrowserHistory, matchRoute } from "./index.js";

const routes = [
  { path: "/", name: "Home" },
  { path: "/about", name: "About" }
];

describe("matchRoute", () => {
  it("returns the route for an exact pathname", () => {
    expect(matchRoute("/about", routes)).toBe(routes[1]);
  });

  it("returns null for an unknown pathname", () => {
    expect(matchRoute("/missing", routes)).toBeNull();
  });
});

describe("createBrowserHistory", () => {
  it("updates the path and notifies subscribers", () => {
    const browser = new EventTarget();
    browser.location = { pathname: "/" };
    browser.history = {
      pushState(_state, _title, path) {
        browser.location.pathname = path;
      }
    };

    const history = createBrowserHistory(browser);
    const paths = [];
    const unsubscribe = history.subscribe((path) => paths.push(path));

    history.navigate("/about");
    expect(history.getPath()).toBe("/about");
    expect(paths).toEqual(["/about"]);

    browser.location.pathname = "/";
    browser.dispatchEvent(new Event("popstate"));
    expect(paths).toEqual(["/about", "/"]);

    unsubscribe();
    history.navigate("/about");
    expect(paths).toEqual(["/about", "/"]);

    history.dispose();
  });
});