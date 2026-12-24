import { useState, useEffect } from "@veyro/runtime";

export default function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = `VEYRO Counter: ${count}`;
  }, [count]);

  return (
    <main>
      <h1>Welcome to VEYRO.js</h1>
      <p>Original Component Runtime</p>

      <h2>{count}</h2>

      <button onClick={() => setCount(c => c + 1)}>
        Increment
      </button>

      <button onClick={() => setCount(0)}>
        Reset
      </button>
    </main>
  );
}