import type { ShipmentPhase } from "@/server/types/shipment.types";
import type { OrderDetail } from "@/server/types/order-view.types";

export interface ShipmentHeadline {
  title: string;
  detail: string;
}

const PHASE_HEADLINES: Record<ShipmentPhase, ShipmentHeadline> = {
  booked: { title: "Packed and waiting for pickup", detail: "The courier will collect your parcel soon." },
  in_transit: { title: "Your order is on the way", detail: "It is moving through the courier network." },
  out_for_delivery: { title: "Out for delivery", detail: "Keep your phone handy, the courier may call." },
  delivered: { title: "Delivered", detail: "We hope you love it." },
  returning: { title: "Your parcel is coming back to us", detail: "Contact us and we will sort it out." },
  returned: { title: "Your parcel was returned to us", detail: "Contact us and we will sort it out." },
  cancelled: { title: "This shipment was cancelled", detail: "Contact us for the latest on your order." },
};

export function shipmentHeadline(order: OrderDetail): ShipmentHeadline {
  if (order.status === "cancelled") return { title: "Order cancelled", detail: "Contact us if this is unexpected." };
  if (order.shipment?.phase) return PHASE_HEADLINES[order.shipment.phase];
  if (order.status === "delivered") return PHASE_HEADLINES.delivered;
  if (order.shipment) {
    return { title: "Shipment booked", detail: "The courier has not posted any updates yet. Check back in a little while." };
  }
  return { title: "Your order is being made", detail: "Tracking appears here as soon as it ships." };
}

export const needsAttention = (phase: ShipmentPhase | null | undefined): boolean =>
  phase === "returning" || phase === "returned" || phase === "cancelled";

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
