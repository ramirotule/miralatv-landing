import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Sirve las funciones de /api con `npm run dev`, igual que lo hace Vercel en producción.
function devApi() {
  const keys = ["ADMIN_USER", "ADMIN_PASSWORD_HASH", "ADMIN_TOTP_SECRET", "SESSION_SECRET", "KV_REST_API_URL", "KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"];

  // Lector propio: Vite expandiría los "$" del hash de la contraseña.
  function loadEnvFiles() {
    for (const file of [".env", ".env.local"]) {
      const full = path.resolve(file);
      if (!fs.existsSync(full)) continue;
      for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/)) {
        const match = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
        if (!match || !keys.includes(match[1])) continue;
        process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
      }
    }
  }

  return {
    name: "dev-api",
    apply: "serve",
    configureServer(server) {
      loadEnvFiles();
      process.env.DEV_INSECURE_COOKIE = "1"; // permite la cookie en http://localhost (Safari)
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, "http://localhost");
        const match = url.pathname.match(/^\/api\/([a-z-]+(?:\/[a-z-]+)*)$/);
        if (!match) return next();
        try {
          loadEnvFiles();
          let raw = "";
          for await (const chunk of req) raw += chunk;
          try {
            req.body = raw ? JSON.parse(raw) : {};
          } catch {
            req.body = {};
          }
          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
          res.json = (data) => {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(data));
          };
          const mod = await server.ssrLoadModule(`/api/${match[1]}.js`);
          await mod.default(req, res);
        } catch (error) {
          server.config.logger.error(String(error?.stack || error));
          if (!res.headersSent) res.statusCode = 500;
          res.end(JSON.stringify({ error: "Error del servidor." }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devApi()],
});
