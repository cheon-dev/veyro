import { defineConfig } from "./config.js";

/**
 * Creates a VEYRO application.
 *
 * @param {object} [options]
 * @returns {object}
 */
export function createApp(options = {}) {
  const config = defineConfig({
    name: "VEYRO Application",
    ...options
  });

  const app = {
    config,

    getConfig() {
      return this.config;
    }
  };

  return app;
}