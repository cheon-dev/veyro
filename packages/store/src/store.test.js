import { describe, expect, it, vi } from "vitest";
import { createStore } from "./index.js";

describe("createStore", () => {
  it("returns the initial state", () => {
    const store = createStore({ count: 0 });

    expect(store.getState()).toEqual({ count: 0 });
  });

  it("updates the state with a new value", () => {
    const store = createStore({ count: 0 });

    store.setState({ count: 5 });

    expect(store.getState()).toEqual({ count: 5 });
  });

  it("updates the state using a function", () => {
    const store = createStore({ count: 0 });

    store.setState((previous) => ({
      ...previous,
      count: previous.count + 1
    }));

    expect(store.getState()).toEqual({ count: 1 });
  });

  it("notifies subscribers when state changes", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();

    store.subscribe(listener);
    store.setState({ count: 1 });

    expect(listener).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledWith({ count: 1 });
  });

  it("does not notify subscribers when state is unchanged", () => {
    const state = { count: 0 };
    const store = createStore(state);
    const listener = vi.fn();

    store.subscribe(listener);
    store.setState(state);

    expect(listener).not.toHaveBeenCalled();
  });

  it("stops notifying after unsubscribe", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);

    unsubscribe();
    store.setState({ count: 1 });

    expect(listener).not.toHaveBeenCalled();
  });

  it("supports multiple subscribers", () => {
    const store = createStore({ count: 0 });
    const first = vi.fn();
    const second = vi.fn();

    store.subscribe(first);
    store.subscribe(second);

    store.setState({ count: 1 });

    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
  });

  it("rejects invalid subscribers", () => {
    const store = createStore({ count: 0 });

    expect(() => store.subscribe(null)).toThrow(
      "Store subscriber must be a function."
    );
  });
});
