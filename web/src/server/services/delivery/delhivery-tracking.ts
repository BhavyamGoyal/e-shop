import type { ReferenceMatch, ShipmentEvent, ShipmentPhase, TrackingResult } from "../../types/shipment.types";

interface DelhiveryStatus {
  Status?: string;
  StatusType?: string;
  StatusDateTime?: string;
  StatusLocation?: string;
  Instructions?: string;
}

interface DelhiveryScan {
  Scan?: string;
  ScanDateTime?: string;
  ScannedLocation?: string;
  Instructions?: string;
}

export interface DelhiveryTrackingResponse {
  ShipmentData?: {
    Shipment?: {
      AWB?: string;
      Status?: DelhiveryStatus;
      Scans?: { ScanDetail?: DelhiveryScan }[];
      ExpectedDeliveryDate?: string | null;
      PromisedDeliveryDate?: string | null;
    };
  }[];
}

const ZONE = /(Z|[+-]\d{2}:?\d{2})$/;
const AWAITING_PICKUP = /manifest|not picked|open|scheduled/i;

function isoFromIst(value: string | null | undefined): string | null {
  if (!value) return null;
  const date: Date = new Date(ZONE.test(value) ? value : `${value}+05:30`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function phaseOf(status: string, type: string): ShipmentPhase {
  const returning: boolean = type === "RT" || /rto|return/i.test(status);
  if (type === "DL") return returning ? "returned" : "delivered";
  if (returning) return "returning";
  if (type === "CN" || /cancel/i.test(status)) return "cancelled";
  if (AWAITING_PICKUP.test(status)) return "booked";
  return /dispatched|out for delivery/i.test(status) ? "out_for_delivery" : "in_transit";
}

const toEvent = (scan: DelhiveryScan): ShipmentEvent | null => {
  const at: string | null = isoFromIst(scan.ScanDateTime);
  return at
    ? { at, status: scan.Scan ?? "", location: scan.ScannedLocation ?? "", note: scan.Instructions ?? "" }
    : null;
};

export function parseDelhiveryTracking(body: DelhiveryTrackingResponse): TrackingResult | null {
  const shipment = body.ShipmentData?.[0]?.Shipment;
  const status: DelhiveryStatus | undefined = shipment?.Status;
  if (!shipment || !status?.Status) return null;
  const events: ShipmentEvent[] = (shipment.Scans ?? [])
    .map((entry): ShipmentEvent | null => toEvent(entry.ScanDetail ?? {}))
    .filter((event: ShipmentEvent | null): event is ShipmentEvent => event !== null)
    .sort((a: ShipmentEvent, b: ShipmentEvent): number => b.at.localeCompare(a.at));
  return {
    phase: phaseOf(status.Status, status.StatusType ?? ""),
    statusText: status.Status,
    location: status.StatusLocation ?? "",
    note: status.Instructions ?? "",
    expectedDate: isoFromIst(shipment.ExpectedDeliveryDate ?? shipment.PromisedDeliveryDate),
    events,
  };
}

export function parseDelhiveryReference(body: DelhiveryTrackingResponse): ReferenceMatch | null {
  const waybill: string | undefined = body.ShipmentData?.[0]?.Shipment?.AWB;
  const result: TrackingResult | null = parseDelhiveryTracking(body);
  return waybill && result ? { waybill, result } : null;
}
