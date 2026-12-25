import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { env } from "./config/env.js";
import "./config/redis.js";
import webhooks from "./routes/webhooks.js";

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

app.route("/webhooks", webhooks);

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`HookLine server is running on http://localhost:${info.port}`);
  }
);