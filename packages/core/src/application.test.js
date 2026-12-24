import { describe, it, expect } from "vitest";
import { createApp } from "./application.js";

describe("VEYRO Core", () => {
  it("should create an application", () => {
    const app = createApp();

    expect(app).toBeDefined();
  });

  it("should accept application configuration", () => {
    const app = createApp({
      name: "My VEYRO App"
    });

    expect(app.getConfig().name).toBe("My VEYRO App");
  });
});