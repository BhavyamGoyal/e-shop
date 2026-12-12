import { isStaff, requireAdmin, requireCustomer, requireStaff } from "../auth/guard";
import { NotFoundError, ValidationError } from "../http/errors";
import { orderRepository, type StoredOrder } from "../repositories/order.repository";
import type { StoredUser } from "../repositories/user.repository";
import { DEFAULT_PARTNER, findByOrderNumber, syncShipment } from "../services/shipment-tracking.service";
import type { OrderDetail } from "../types/order-view.types";
import { INVOICEABLE_STATUSES } from "../types/order.types";
import type { TrackingOutcome } from "../types/shipment.types";
import { orderController } from "./order.controller";

const WAYBILL = /^[A-Za-z0-9]{8,30}$/;

export interface TrackingResponse {
  data: OrderDetail;
  outcome: TrackingOutcome;
}

export const shipmentController = {
  async sync(orderNumber: string): Promise<TrackingResponse> {
    const user: StoredUser = await requireCustomer();
    const owner: string | undefined = isStaff(user.role ?? "customer") ? undefined : String(user._id);
    const order: StoredOrder | null = await orderRepository.findByNumber(orderNumber, owner);
    if (!order) throw new NotFoundError("Order not found");
    const outcome: TrackingOutcome = await syncShipment(order);
    return { data: await orderController.detailOf(orderNumber, owner), outcome };
  },

  async fetchForStaff(orderNumber: string): Promise<TrackingResponse> {
    await requireStaff();
    const order: StoredOrder | null = await orderRepository.findByNumber(orderNumber);
    if (!order) throw new NotFoundError("Order not found");
    const outcome: TrackingOutcome = order.shipment ? await syncShipment(order, true) : await findByOrderNumber(order);
    return { data: await orderController.detailOf(orderNumber), outcome };
  },

  async setWaybill(orderNumber: string, payload: unknown): Promise<void> {
    await requireAdmin();
    const raw: unknown = ((payload ?? {}) as Record<string, unknown>).waybill;
    const waybill: string = typeof raw === "string" ? raw.trim() : "";
    if (waybill && !WAYBILL.test(waybill)) throw new ValidationError("Enter a valid AWB number (8-30 letters or digits)");
    const order: StoredOrder | null = await orderRepository.findByNumber(orderNumber);
    if (!order) throw new NotFoundError("Order not found");
    if (!INVOICEABLE_STATUSES.includes(order.status)) throw new ValidationError("Only paid orders can be shipped");
    if (waybill === (order.shipment?.waybill ?? "")) return;
    await orderRepository.setShipment(
      orderNumber,
      waybill ? { partnerId: order.delivery?.partnerId ?? DEFAULT_PARTNER, waybill } : null,
    );
  },
};
