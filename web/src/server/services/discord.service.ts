import { after } from "next/server";
import { formatPaise } from "@/lib/format-price";
import { absoluteUrl } from "@/lib/site";
import type { NewOrder } from "../repositories/order.repository";
import type { OrderLineRecord } from "../types/order.types";

const MAX_CONTENT_LENGTH = 2000;

type OrderNotice = Pick<NewOrder, "orderNumber" | "email" | "total" | "items">;

const productUrl = (handle: string): string => absoluteUrl(`/product/${handle}`);

const orderLine = (line: OrderLineRecord): string => `${line.quantity} × ${line.title}\n${productUrl(line.handle)}`;

function send(message: string): void {
  const url: string | undefined = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return;
  const content: string = message.slice(0, MAX_CONTENT_LENGTH);
  after(async (): Promise<void> => {
    try {
      const response: Response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
      });
      if (!response.ok) console.error(`Discord notification failed: ${response.status}`);
    } catch (error: unknown) {
      console.error("Discord notification failed", error);
    }
  });
}

export function notifyNewUser(name: string, email: string): void {
  send(`New user signed up: ${name} (${email})`);
}

export function notifyCartAdd(email: string | null, handle: string): void {
  send(`Added to cart by ${email ?? "a guest (not signed in)"}\n${productUrl(handle)}`);
}

export function notifyOrderCreated({ orderNumber, email, total, items }: OrderNotice): void {
  send(
    [`Order created (awaiting payment): ${orderNumber}`, `Customer: ${email}`, `Total: ${formatPaise(total)}`, ...items.map(orderLine)].join("\n"),
  );
}
