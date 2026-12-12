"use client";

import { Spinner } from "@/components/atoms/Feedback/Spinner";
import { formatDate } from "@/lib/order-status";
import { needsAttention } from "@/lib/shipment-status";
import { useDeliveryStatus, type DeliveryStatusState } from "@/lib/use-delivery-status";
import type { OrderDetail } from "@/server/types/order-view.types";
import { INVOICEABLE_STATUSES } from "@/server/types/order.types";
import type { TrackingOutcome } from "@/server/types/shipment.types";
import { Badge, Button, Heading, LocalTime, Text, type Tone } from "../atoms";
import { AlertMessage, Card, ShipmentTimeline } from "../molecules";
import { WaybillForm } from "./WaybillForm";

const OUTCOME_NOTES: Partial<Record<TrackingOutcome, string>> = {
  not_found: "Delhivery has no shipment for this order yet.",
  not_applicable: "Delhivery has a shipment for this order, but it isn't paid, so it was not linked.",
};

function statusOf(order: OrderDetail, outcome: TrackingOutcome | null): { label: string; tone: Tone } {
  const shipment = order.shipment;
  if (shipment?.statusText) {
    const tone: Tone = needsAttention(shipment.phase) ? "danger" : shipment.phase === "delivered" ? "success" : "accent";
    return { label: shipment.statusText, tone };
  }
  if (outcome === null) return { label: "Checking", tone: "secondary" };
  return { label: outcome === "unavailable" ? "Unknown" : "No shipment yet", tone: "warning" };
}

export function ShipmentAdminCard({ order }: { order: OrderDetail }) {
  const shipment = order.shipment;
  const { fetching, outcome, fetchAgain }: DeliveryStatusState = useDeliveryStatus(order.orderNumber, shipment?.waybill ?? "");
  const status = statusOf(order, outcome);
  const paid: boolean = INVOICEABLE_STATUSES.includes(order.status);
  const note: string | undefined = outcome ? OUTCOME_NOTES[outcome] : undefined;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Heading level={3}>Delivery status</Heading>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground" aria-live="polite">
          {fetching ? (
            <span className="flex items-center gap-2"><Spinner size="sm" /> Fetching from Delhivery...</span>
          ) : null}
          <Button type="button" variant="outline" size="sm" disabled={fetching} onClick={fetchAgain}>Fetch again</Button>
        </div>
      </div>
      {!fetching && outcome === "unavailable" ? (
        <AlertMessage tone="danger" message="Couldn't reach Delhivery. Showing the last saved update." />
      ) : null}
      {!fetching && note ? <Text className="text-sm">{note}</Text> : null}
      {!paid ? (
        <Text tone="muted" className="text-sm">Payment isn&apos;t completed for this order, so don&apos;t ship it yet.</Text>
      ) : null}
      {shipment ? (
        <div className="flex flex-col gap-1 text-sm">
          {shipment.location ? <span>Last location: {shipment.location}</span> : null}
          {shipment.expectedDate && shipment.phase !== "delivered" ? <span>Expected by {formatDate(shipment.expectedDate)}</span> : null}
          {shipment.syncedAt ? <span className="text-muted-foreground">Checked <LocalTime iso={shipment.syncedAt} short /></span> : null}
          <a href={shipment.trackingUrl} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
            AWB {shipment.waybill} on {shipment.partnerName}
          </a>
        </div>
      ) : null}
      {shipment && shipment.events.length > 0 ? <ShipmentTimeline events={shipment.events} /> : null}
      {paid ? <WaybillForm orderNumber={order.orderNumber} saved={shipment?.waybill ?? ""} /> : null}
    </Card>
  );
}
