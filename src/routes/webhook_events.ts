import express, { Request, Response } from "express";
import { verifyShopifyHmac } from "../lib/shopifyHmac.js";
import {
  ShopifyOrderCreateSchema,
  ShopifyOrderCreate,
} from "../schema/shopifyOrderCreate.js";

const router = express.Router();

// TEMP idempotency (replace with Redis / DB later)
const processedWebhookIds = new Set<string>();

router.post(
  "/shopify/orders-update",
  express.raw({ type: "application/json" }),
  (req: Request, res: Response) => {
    // For demo purposes, we'll just log the payload
    const body = req.body as Buffer;
    const payload = JSON.parse(body.toString("utf8"));
    console.log("Received orders-update webhook", payload);
    res.status(200).send("OK");
  },
);

router.post(
  "/shopify/orders-create",
  express.raw({ type: "application/json" }),
  (req: Request, res: Response) => {
    const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
    if (!secret) {
      return res.status(500).send("Webhook secret not configured");
    }

    const webhookId = req.header("x-shopify-webhook-id");
    const hmac = req.header("x-shopify-hmac-sha256");

    if (webhookId && processedWebhookIds.has(webhookId)) {
      return res.status(200).send("Already processed");
    }

    const body = req.body as Buffer;

    console.log("Is Buffer:", Buffer.isBuffer(req.body));
    console.log("Body length:", (req.body as Buffer)?.length);

    // 🔐 Verify signature FIRST
    const valid = verifyShopifyHmac(body, hmac, secret);
    if (!valid) {
      return res.status(401).send("Invalid signature");
    }

    // ✅ Safe to parse now
    const parsed = ShopifyOrderCreateSchema.safeParse(
      JSON.parse(body.toString("utf8")),
    );

    if (!parsed.success) {
      console.error(parsed.error.flatten());
      return res.status(400).send("Invalid payload");
    }

    const payload: ShopifyOrderCreate = parsed.data;

    // --- Business logic ---
    handleOrderCreate(payload);

    if (webhookId) {
      processedWebhookIds.add(webhookId);
    }

    return res.status(200).send("OK");
  },
);

export default router;

function handleOrderCreate(payload: ShopifyOrderCreate) {
  console.log("✅ Order:", payload.id);
  console.log("💰 Total:", payload.total_price);
  console.log(
    "👤 Customer:",
    payload.customer?.first_name,
    payload.customer?.email,
    payload.billing_address?.address1,
  );
}
