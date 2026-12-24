import { createRoot } from "@veyro/runtime";
import App from "./App.jsx";

const root = createRoot(document.getElementById("app"));
root.render(<App />);