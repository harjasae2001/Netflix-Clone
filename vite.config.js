import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { config, serve } from "./netlify/functions/tmdb.mjs";

// Mirror the production function in both Vite development and preview.
function installApi(server) {
  const { mode, root } = server.config;
  const { TMDB_API_KEY } = loadEnv(mode, root, "TMDB_API_KEY");
  server.middlewares.use(config.path, async (req, res) => {
    const request = new Request(new URL(req.url, "http://localhost"), { method: req.method });
    const response = await serve(request, TMDB_API_KEY);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
  });
}

export default defineConfig({
  plugins: [
    react(),
    { name: "local-tmdb", configureServer: installApi, configurePreviewServer: installApi },
  ],
  server: { port: 3000 },
  build: { outDir: "build" },
});
