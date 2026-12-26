
import { useStore } from "@veyro/runtime";
import { counterStore } from "./counter-store.js";

export default function StoreDisplay() {
  const state = useStore(counterStore);

  return (
    <section>
      <h2>Shared Counter: {state.count}</h2>
      <p>This value comes from the shared VEYRO store.</p>
    </section>
  );
}