"use client";

import Link from "next/link";
import { CopyButton } from "@/components/atoms/Controls/CopyButton";
import { Spinner } from "@/components/atoms/Feedback/Spinner";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/order-status";
import { needsAttention, shipmentHeadline, type ShipmentHeadline } from "@/lib/shipment-status";
import type { OrderDetail } from "@/server/types/order-view.types";
import { Button, Heading, LocalTime, Text } from "../atoms";
import { OrderTracker } from "../molecules";

interface ShipmentStatusCardProps {
  order: OrderDetail;
  checking: boolean;
  stale: boolean;
  onRefresh: () => void;
}

function Freshness({ order, checking, stale }: Omit<ShipmentStatusCardProps, "onRefresh">) {
  const shipment = order.shipment;
  if (!shipment) return null;
  if (checking) {
    return (
      <span className="flex items-center gap-2">
        <Spinner size="sm" /> Checking with {shipment.partnerName}...
      </span>
    );
  }
  return (
    <span>
      {stale ? `Couldn't reach ${shipment.partnerName}. ` : null}
      {shipment.syncedAt ? <>Last checked <LocalTime iso={shipment.syncedAt} short /></> : "Not checked yet"}
      {stale ? "." : null}
    </span>
  );
}

export function ShipmentStatusCard({ order, checking, stale, onRefresh }: ShipmentStatusCardProps) {
  const shipment = order.shipment;
  const headline: ShipmentHeadline = shipmentHeadline(order);
  const alert: boolean = needsAttention(shipment?.phase) || order.status === "cancelled";
  const delivered: boolean = order.status === "delivered";
  const expected: string | null = shipment?.expectedDate ?? order.delivery?.estimatedDate ?? null;
  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-(--pp-line) bg-(--pp-card) p-5">
      <div aria-live="polite" className="flex flex-col gap-1">
        <Heading level={2} className={cn(alert && "text-danger")}>{headline.title}</Heading>
        <Text tone="muted" className="text-sm">{headline.detail}</Text>
        {alert ? <Link href="/#contact-us" className="text-sm font-medium text-primary hover:underline">Contact us</Link> : null}
        {!alert && !delivered && expected ? (
          <Text className="text-sm font-medium">Expected by {formatDate(expected)}</Text>
        ) : null}
      </div>
      {!alert ? <OrderTracker status={order.status} /> : null}
      {shipment ? (
        <div className="flex flex-col gap-3 border-t border-(--pp-line) pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="flex items-center">
              <span className="text-muted-foreground">{shipment.partnerName} AWB&nbsp;</span>
              <span className="font-medium break-all">{shipment.waybill}</span>
              <CopyButton value={shipment.waybill} />
            </span>
            <a href={shipment.trackingUrl} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
              Open on {shipment.partnerName}
            </a>
          </div>
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <Freshness order={order} checking={checking} stale={stale} />
            {!delivered ? (
              <Button variant="outline" size="sm" disabled={checking} onClick={onRefresh}>Refresh</Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
