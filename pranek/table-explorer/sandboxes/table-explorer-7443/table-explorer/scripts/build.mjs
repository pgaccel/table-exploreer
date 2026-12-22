import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });

await build({
  entryPoints: ["src/main.tsx"],
  bundle: true,
  minify: true,
  sourcemap: false,
  format: "esm",
  target: "es2022",
  outfile: "dist/app.js",
  jsx: "automatic",
  loader: { ".json": "json" },
  define: { "process.env.NODE_ENV": '"production"' },
});

execFileSync("node_modules/.bin/tailwindcss", ["-i", "src/index.css", "-o", "dist/app.css", "--minify"], {
  stdio: "inherit",
});
cpSync("index.html", "dist/index.html");
console.log("built dist/");
