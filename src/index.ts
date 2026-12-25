import { Hono } from "hono";
import { serve } from "@hono/node-server";

const app = new Hono();

// Health Check Route
app.get("/health", (c) => {
  return c.json({
    status: "ok",
    service: "hookline-proxy-platform",
    timestamp: new Date().toISOString(),
  });
});

const port = Number(process.env.PORT) || 4000;

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`HookLine server is running on http://localhost:${info.port}`);
  }
);