import { createRoot } from "@veyro/runtime";
import App from "./App.js";

const container = document.getElementById("app");

if (!container) {
  throw new Error("VEYRO: App container not found.");
}

const root = createRoot(container);
root.render(<App />);
