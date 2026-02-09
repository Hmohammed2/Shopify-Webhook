// src/test_payloads/sendWebhook.ts
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import fetch from "node-fetch";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config();

/**
 * ESM-safe __dirname replacement
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Read raw body exactly as Shopify would send it
 * IMPORTANT: do NOT JSON.parse this
 * Go UP to project root, then into assets
 */

const body = fs.readFileSync(
  path.join(__dirname, "../../assets/order-create.json"),
);

/**
 * Validate secret early
 */
const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
if (!secret) {
  throw new Error("SHOPIFY_WEBHOOK_SECRET is not set");
}

/**
 * Compute Shopify HMAC
 */
const hmac: string = crypto
  .createHmac("sha256", secret)
  .update(body)
  .digest("base64");

/**
 * Send webhook
 */
const response = await fetch(
  "http://localhost:4500/api/webhooks/shopify/orders-create",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Hmac-Sha256": hmac,
      "X-Shopify-Webhook-Id": crypto.randomUUID(),
    },
    body,
  },
);

if (!response.ok) {
  const text = await response.text();
  throw new Error(`Webhook failed: ${response.status} ${text}`);
}

console.log("✅ Webhook sent successfully");
