import type { StoredOrder } from "../repositories/order.repository";
import { findDeliveryPartner } from "../services/delivery/delivery-partners";
import type { ShipmentView } from "../types/shipment.types";

const iso = (value: Date | null | undefined): string | null => (value ? new Date(value).toISOString() : null);

export function toShipmentView(shipment: StoredOrder["shipment"]): ShipmentView | null {
  if (!shipment) return null;
  const partner = findDeliveryPartner(shipment.partnerId);
  return {
    partnerId: shipment.partnerId,
    partnerName: partner?.name ?? shipment.partnerId,
    trackingUrl: partner?.trackingUrl(shipment.waybill) ?? "",
    waybill: shipment.waybill,
    phase: shipment.phase ?? null,
    statusText: shipment.statusText ?? "",
    location: shipment.location ?? "",
    note: shipment.note ?? "",
    expectedDate: iso(shipment.expectedDate),
    events: (shipment.events ?? []).map((event) => ({
      status: event.status ?? "",
      location: event.location ?? "",
      note: event.note ?? "",
      at: iso(event.at) ?? "",
    })),
    syncedAt: iso(shipment.syncedAt),
  };
}
