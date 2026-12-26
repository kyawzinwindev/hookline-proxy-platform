import { Hono } from "hono";
import { prisma } from "../config/prisma.js";
import crypto from "node:crypto";
import { redis } from "../config/redis.js";
import { webhookQueue } from "../queues/webhook.queue.js";

const webhooks = new Hono();

webhooks.post("/:endpointId", async (c) => {
  const endpointId = c.req.param("endpointId");
  const endpoint = await prisma.endpoint.findUnique({
    where: { id: endpointId },
  });

  if (!endpoint || !endpoint.isActive) {
    return c.json({ error: "Endpoint not found or inactive" }, 404);
  }

  let payload: unknown;

  try {
    payload = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON payload" }, 400);
  }

  const idempotencyKey: string | undefined = c.req.header("x-idempotency-key");
  const key = idempotencyKey ?? crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  const headers = c.req.header();

  const result = await redis.set(
    `idempotency:${endpointId}:${key}`,
    "1",
    "EX",
    86400,
    "NX",
  );
  const isDuplicate = result === null;

  if (isDuplicate) {
    return c.json({ status: "duplicate" }, 200);
  }
  const event = await prisma.webhookEvent.create({
    data: {
      endpointId: endpoint.id,
      idempotencyKey: key,
      payload: payload as any,
      headers: headers,
    },
  });

  await webhookQueue.add("deliver", {
    eventId: event.id,
    endpointId: endpoint.id,
  });

  return c.json({ status: "accepted", eventId: event.id }, 202);
});

export default webhooks;
