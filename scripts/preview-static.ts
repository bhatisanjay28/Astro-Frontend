/** Preview the built Cloudflare Pages output, including request-time routes. */
const host = process.env.PREVIEW_HOST ?? "127.0.0.1";
const port = process.env.PREVIEW_PORT ?? "4321";
const node = Bun.which("node");
const wrangler = Bun.fileURLToPath(
  new URL("../node_modules/wrangler/bin/wrangler.js", import.meta.url),
);
if (!node) console.log("Node.js is unavailable. Previewing through Astro dev.");
const command = node ? [node, wrangler, "pages", "dev", "dist"] : [process.execPath, "run", "dev"];
const child = Bun.spawn([...command, node ? "--ip" : "--host", host, "--port", port], {
  cwd: Bun.fileURLToPath(new URL("../", import.meta.url)),
  stdout: "inherit",
  stderr: "inherit",
});
process.exitCode = await child.exited;
