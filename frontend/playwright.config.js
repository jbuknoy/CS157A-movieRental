import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig } from "@playwright/test";
import path from "node:path";

const envFile = path.resolve("..", ".env");
if (existsSync(envFile)) loadEnvFile(envFile);

const python = path.resolve("..", ".venv", process.platform === "win32" ? "Scripts/python.exe" : "bin/python");
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.js",
  workers: 1,
  use: { baseURL: "http://127.0.0.1:5173", trace: "retain-on-failure" },
  webServer: [
    { command: `"${python}" ../backend/manage.py runserver 127.0.0.1:8000 --noreload`, url: "http://127.0.0.1:8000/api/auth/session/", reuseExistingServer: !process.env.CI },
    { command: "npm run dev -- --port 5173 --strictPort", url: "http://127.0.0.1:5173", reuseExistingServer: !process.env.CI },
  ],
});
