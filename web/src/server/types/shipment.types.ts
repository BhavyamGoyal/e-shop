export const SHIPMENT_PHASES = [
  "booked",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "returning",
  "returned",
  "cancelled",
] as const;
export type ShipmentPhase = (typeof SHIPMENT_PHASES)[number];

export interface ShipmentEvent {
  status: string;
  location: string;
  note: string;
  at: string;
}

export interface TrackingResult {
  phase: ShipmentPhase;
  statusText: string;
  location: string;
  note: string;
  expectedDate: string | null;
  events: ShipmentEvent[];
}

export interface ShipmentView {
  partnerId: string;
  partnerName: string;
  trackingUrl: string;
  waybill: string;
  phase: ShipmentPhase | null;
  statusText: string;
  location: string;
  note: string;
  expectedDate: string | null;
  events: ShipmentEvent[];
  syncedAt: string | null;
}

export type TrackingOutcome = "updated" | "recent" | "unavailable" | "not_applicable" | "not_found";

export interface ReferenceMatch {
  waybill: string;
  result: TrackingResult;
}
