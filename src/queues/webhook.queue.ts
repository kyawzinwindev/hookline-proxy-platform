import { Queue } from "bullmq";
import { redis } from "../config/redis.js";

export const WEBHOOK_QUEUE_NAME = "webhook-delivery";

export interface WebhookJobData {
  eventId: string;
  endpointId: string;
}

export const webhookQueue = new Queue<WebhookJobData>(WEBHOOK_QUEUE_NAME, {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
});