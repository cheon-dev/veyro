#!/usr/bin/env node

import { createServer, build } from "vite";
import { resolve } from "node:path";

const [command, target = "."] = process.argv.slice(2);

const workingDirectory = process.cwd();
const projectRoot = resolve(workingDirectory, target);

console.log("VEYRO project root:", projectRoot);

async function startDevServer() {
  try {
    const server = await createServer({
      root: projectRoot,
      configFile: false,
      esbuild: {
        jsx: "automatic",
        jsxImportSource: "@veyro/runtime"
     },
      server: {
        host: "localhost",
        port: 3000,
        strictPort: false
      }
    });

    await server.listen();

    server.printUrls();

    console.log("\nVEYRO development environment started.");
  } catch (error) {
    console.error("Failed to start VEYRO development server.");
    console.error(error);
    process.exitCode = 1;
  }
}

async function buildApplication() {
  try {
    await build({
        root: projectRoot,
        configFile: false,
        esbuild: {
            jsx: "automatic",
            jsxImportSource: "@veyro/runtime"
        }
    });

    console.log("\nVEYRO production build completed.");
  } catch (error) {
    console.error("VEYRO production build failed.");
    console.error(error);
    process.exitCode = 1;
  }
}

switch (command) {
  case "dev":
    await startDevServer();
    break;

  case "build":
    await buildApplication();
    break;

  case "--version":
  case "-v":
    console.log("VEYRO.js v0.1.0");
    break;

  default:
    console.log(`
VEYRO.js CLI v0.1.0

Usage:
  veyro dev
  veyro build
  veyro --version
    `);
}