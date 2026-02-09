import type { Express } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

export function registerRoutes(server: any, app: Express) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: "http://localhost:8080",
      changeOrigin: true,
      logLevel: "debug",
    })
  );
}
