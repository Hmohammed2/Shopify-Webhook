import crypto from "node:crypto";

export function verifyShopifyHmac(
  body: Buffer,
  receivedHmac: string | undefined,
  secret: string,
): boolean {
  if (!receivedHmac) return false;

  const computed = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("base64");

  const a = Buffer.from(computed, "utf8");
  const b = Buffer.from(receivedHmac.trim(), "utf8");

  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}
