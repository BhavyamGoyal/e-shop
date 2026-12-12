import { request } from "@/lib/api-request";
import { downloadBlob } from "@/customizers/rendering/downloadBlob";
import type { OrderDetail } from "@/server/types/order-view.types";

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
