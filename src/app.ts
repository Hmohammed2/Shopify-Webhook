// src/app.ts
import express, { Request, Response } from "express";
import type { Express } from "express";
import webhookEvents from "./routes/webhook_events.js";

export const app: Express = express();

/**
 * ⚠️ Mount webhooks FIRST (raw body required)
 */
app.use("/api/webhooks", webhookEvents);

/**
 * Global middleware AFTER webhooks
 */
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.send("Hello, Shopify Webhook Listener!");
});
