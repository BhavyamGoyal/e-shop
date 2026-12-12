import { invoiceRepository } from "../../repositories/invoice.repository";
import type { StoredOrder } from "../../repositories/order.repository";
import type { Invoice } from "../../types/invoice.types";
import { buildInvoiceContent } from "./invoice-content";

export async function issueInvoice(order: StoredOrder): Promise<Invoice> {
  return (
    (await invoiceRepository.findByOrderNumber(order.orderNumber)) ??
    invoiceRepository.create(await buildInvoiceContent(order))
  );
}
