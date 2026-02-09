import dotenv from "dotenv";
dotenv.config();

import request from "supertest";
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { app } from "../app.js"; // compiled JS

const payloadString = fs.readFileSync(
  path.join(process.cwd(), "assets/order-create.json"),
  "utf-8",
);

const payload = Buffer.from(payloadString, "utf8");

function sign(body: Buffer, secret: string) {
  return crypto.createHmac("sha256", secret).update(body).digest("base64");
}

describe("Shopify webhook idempotency", () => {
  it("processes the same webhook only once", async () => {
    const secret: string = process.env.SHOPIFY_WEBHOOK_SECRET!;
    if (!secret) {
      throw new Error("SHOPIFY_WEBHOOK_SECRET is not set");
    }
    const hmac = sign(payload, secret);

    const headers = {
      "Content-Type": "application/json",
      "X-Shopify-Webhook-Id": "fixed-webhook-id",
      "X-Shopify-Hmac-Sha256": hmac,
    };

    // First delivery
    await request(app)
      .post("/api/webhooks/shopify/orders-create")
      .set(headers)
      .send(payload)
      .expect(200);

    // Retry (same webhook ID)
    const res = await request(app)
      .post("/api/webhooks/shopify/orders-create")
      .set(headers)
      .send(payload)
      .expect(200);

    expect(res.text).toContain("Already processed");
  });
});
