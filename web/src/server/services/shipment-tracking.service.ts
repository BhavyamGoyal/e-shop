import { orderRepository, type StoredOrder } from "../repositories/order.repository";
import type { OrderStatus } from "../types/order.types";
import type { ReferenceMatch, ShipmentPhase, TrackingOutcome, TrackingResult } from "../types/shipment.types";
import { findDeliveryPartner } from "./delivery/delivery-partners";

export const DEFAULT_PARTNER = "delhivery";
const COOLDOWN_MS = 2 * 60 * 1000;
const FINAL_PHASES: readonly string[] = ["delivered", "returned", "cancelled"];
const TRACKABLE: readonly OrderStatus[] = ["paid", "shipped", "delivered"];

export function statusAfter(current: OrderStatus, phase: ShipmentPhase): OrderStatus {
  if (current === "delivered" || phase === "delivered") return "delivered";
  if (phase === "booked" || phase === "cancelled") return current;
  return "shipped";
}

export async function findByOrderNumber(order: StoredOrder): Promise<TrackingOutcome> {
  const partner = findDeliveryPartner(order.delivery?.partnerId ?? DEFAULT_PARTNER);
  if (!partner) return "unavailable";
  try {
    const match: ReferenceMatch | null = await partner.trackByReference(order.orderNumber);
    if (!match) return "not_found";
    if (!TRACKABLE.includes(order.status)) return "not_applicable";
    await orderRepository.setShipment(order.orderNumber, { partnerId: partner.id, waybill: match.waybill });
    await orderRepository.applyTracking(order.orderNumber, match.waybill, match.result, statusAfter(order.status, match.result.phase));
    return "updated";
  } catch (error: unknown) {
    console.error(`Tracking failed for ${order.orderNumber}`, error);
    return "unavailable";
  }
}

export async function syncShipment(order: StoredOrder, fresh: boolean = false): Promise<TrackingOutcome> {
  const shipment = order.shipment;
  if (!shipment || !TRACKABLE.includes(order.status)) return "not_applicable";
  if (!fresh && shipment.phase && FINAL_PHASES.includes(shipment.phase)) return "not_applicable";
  if (!fresh && shipment.syncedAt && Date.now() - new Date(shipment.syncedAt).getTime() < COOLDOWN_MS) return "recent";
  const partner = findDeliveryPartner(shipment.partnerId);
  if (!partner) return "unavailable";
  let result: TrackingResult | null;
  try {
    result = await partner.track(shipment.waybill);
  } catch (error: unknown) {
    console.error(`Tracking failed for ${order.orderNumber}`, error);
    return "unavailable";
  }
  const status: OrderStatus = result ? statusAfter(order.status, result.phase) : order.status;
  await orderRepository.applyTracking(order.orderNumber, shipment.waybill, result, status);
  return result ? "updated" : "not_found";
}
