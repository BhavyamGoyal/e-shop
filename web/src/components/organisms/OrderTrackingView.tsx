"use client";

import Link from "next/link";
import { formatPaise } from "@/lib/format-price";
import { formatDate } from "@/lib/order-status";
import { useOrderTracking, type OrderTrackingState } from "@/lib/use-order-tracking";
import type { OrderLineRecord } from "@/server/types/order.types";
import { INVOICEABLE_STATUSES } from "@/server/types/order.types";
import { Heading, Text } from "../atoms";
import { AlertMessage, LoginPrompt, ShipmentTimeline } from "../molecules";
import { InvoiceButton } from "./InvoiceButton";
import { ShipmentStatusCard } from "./ShipmentStatusCard";

const CARD = "rounded-2xl border border-(--pp-line) bg-(--pp-card) p-5";

export function OrderTrackingView({ orderNumber }: { orderNumber: string }) {
  const { order, checking, stale, authRequired, error, refresh }: OrderTrackingState = useOrderTracking(orderNumber);

  if (authRequired) return <LoginPrompt message="Log in to track your order." next={`/account/orders/${orderNumber}`} />;
  if (error) return <AlertMessage tone="danger" message={error} />;
  if (!order) return <div className="h-64 animate-pulse rounded-2xl bg-muted" aria-busy />;

  const address = order.shippingAddress;
  const events = order.shipment?.events ?? [];
  return (
    <div className="flex flex-col gap-4">
      <Link href="/account/orders" className="text-sm font-medium text-muted-foreground hover:text-primary">
        ← All orders
      </Link>
      <div>
        <h1 className="text-2xl font-bold break-all">Order #{order.orderNumber}</h1>
        <Text tone="muted" className="text-sm">Placed {formatDate(order.createdAt)} · {formatPaise(order.total)}</Text>
      </div>
      <ShipmentStatusCard order={order} checking={checking} stale={stale} onRefresh={refresh} />
      {events.length > 0 ? (
        <section className={CARD}>
          <Heading level={3} className="mb-4">Shipment history</Heading>
          <ShipmentTimeline events={events} />
        </section>
      ) : null}
      <section className={`${CARD} flex flex-col gap-4`}>
        <ul className="flex flex-col gap-3">
          {order.items.map((line: OrderLineRecord) => (
            <li key={line.key} className="flex items-center gap-3">
              {line.image ? (
                <img src={line.image} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="size-14 shrink-0 rounded-lg bg-muted" />
              )}
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/product/${line.handle}`} className="truncate font-medium hover:underline">{line.title}</Link>
                <Text tone="muted" className="text-sm">
                  {[line.variantTitle, `Qty ${line.quantity}`].filter(Boolean).join(" · ")}
                </Text>
              </div>
              <span className="text-sm font-medium">{formatPaise(line.unitAmount * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <Text tone="muted" className="border-t border-(--pp-line) pt-4 text-sm">
          Ship to {address.fullName}, {[address.line1, address.line2].filter(Boolean).join(", ")}, {address.city}, {address.state} {address.postalCode}
        </Text>
        {INVOICEABLE_STATUSES.includes(order.status) ? <InvoiceButton orderNumber={order.orderNumber} /> : null}
      </section>
    </div>
  );
}
