import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { env } from "./config/env.js";
import "./config/redis.js";

const app = new Hono();

// Health Check Route
app.get("/health", (c) => {
  return c.json({
    status: "ok",
    service: "hookline-proxy-platform",
    timestamp: new Date().toISOString(),
  });
});

const port = env.PORT;

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`HookLine server is running on http://localhost:${info.port}`);
  }
);