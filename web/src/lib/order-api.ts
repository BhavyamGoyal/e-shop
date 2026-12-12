import { request } from "@/lib/api-request";
import { downloadBlob } from "@/customizers/rendering/downloadBlob";
import type { OrderDetail } from "@/server/types/order-view.types";
import type { TrackingOutcome } from "@/server/types/shipment.types";

export const fetchOrders = async (): Promise<OrderDetail[]> =>
  (await request<{ data: OrderDetail[] }>("GET", "/api/orders")).data;

export const downloadInvoice = async (orderNumber: string): Promise<void> => {
  const response: Response = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/invoice`);
  if (!response.ok) {
    const body: { error?: string } = await response.json().catch((): { error?: string } => ({}));
    throw new Error(body.error ?? "Download failed");
  }
  const fileName: string = /filename="([^"]+)"/.exec(response.headers.get("Content-Disposition") ?? "")?.[1] ?? "invoice.pdf";
  downloadBlob(await response.blob(), fileName);
};

export interface TrackingPayload {
  data: OrderDetail;
  outcome: TrackingOutcome;
}

export const fetchOrder = async (orderNumber: string): Promise<OrderDetail> =>
  (await request<{ data: OrderDetail }>("GET", `/api/orders/${encodeURIComponent(orderNumber)}`)).data;

export const syncTracking = (orderNumber: string): Promise<TrackingPayload> =>
  request<TrackingPayload>("POST", `/api/orders/${encodeURIComponent(orderNumber)}/tracking`);

export const fetchDeliveryStatus = (orderNumber: string): Promise<TrackingPayload> =>
  request<TrackingPayload>("POST", `/api/admin/orders/${encodeURIComponent(orderNumber)}/shipment`);

export const saveWaybill = async (orderNumber: string, waybill: string): Promise<void> => {
  await request("PUT", `/api/admin/orders/${encodeURIComponent(orderNumber)}/shipment`, { waybill });
};
