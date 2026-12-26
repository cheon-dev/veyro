
import { counterStore } from "./counter-store.js";

export default function StoreControls() {
  function increment() {
    counterStore.setState((state) => ({
      count: state.count + 1
    }));
  }

  function decrement() {
    counterStore.setState((state) => ({
      count: state.count - 1
    }));
  }

  function reset() {
    counterStore.setState({ count: 0 });
  }

  return (
    <section>
      <h3>Shared Counter Controls</h3>

      <button onClick={increment}>Increment</button>
      <button onClick={decrement}>Decrement</button>
      <button onClick={reset}>Reset</button>
    </section>
  );
}