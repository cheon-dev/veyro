import { createApp } from "@veyro/core";

const app = createApp({
  name: "My First VEYRO Application"
});

const root = document.querySelector("#app");

root.innerHTML = `
  <main>
    <h1>Welcome to VEYRO.js!</h1>

    <p>Your first VEYRO application is running.</p>

    <p>
      Application:
      <strong>${app.getConfig().name}</strong>
    </p>

    <p>Version: 0.1.0</p>
  </main>
`;

console.log("VEYRO application initialized:", app);