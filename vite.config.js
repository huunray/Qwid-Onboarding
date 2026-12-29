import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));
const pages = ["index", "dashboard", "merchant-admin", "design-system", "mobile", "pricing", "business-pricing"];

// clean URLs, as before: /mobile serves mobile.html, /design-system serves design-system.html
function cleanUrls() {
  const rewrite = (dir) => (req, res, next) => {
    const [pathname, query] = req.url.split("?");
    if (pathname !== "/" && !path.extname(pathname) && fs.existsSync(path.join(dir, pathname + ".html"))) {
      req.url = pathname + ".html" + (query ? "?" + query : "");
    }
    next();
  };
  return {
    name: "qwid-clean-urls",
    configureServer(server) { server.middlewares.use(rewrite(root)); },
    configurePreviewServer(server) { server.middlewares.use(rewrite(path.join(root, "dist"))); }
  };
}

export default defineConfig({
  base: "./",
  appType: "mpa",
  plugins: [react(), cleanUrls()],
  // loaded on demand by the document viewer; prepared up front so the first open doesn't reload the page
  optimizeDeps: { include: ["pdfjs-dist"] },
  server: { port: 3000 },
  preview: { port: 3000 },
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, path.join(root, p + ".html")]))
    }
  }
});
