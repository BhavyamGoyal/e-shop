import { isStaff, requireCustomer } from "../auth/guard";
import { NotFoundError, QueryError } from "../http/errors";
import { orderRepository, type StoredOrder } from "../repositories/order.repository";
import type { StoredUser } from "../repositories/user.repository";
import { issueInvoice } from "../services/invoice/invoice.service";
import { renderInvoicePdf } from "../services/invoice/invoice-pdf";
import type { Invoice } from "../types/invoice.types";
import { INVOICEABLE_STATUSES } from "../types/order.types";

export interface InvoiceFile {
  fileName: string;
  body: Buffer;
}

export const invoiceController = {
  async download(orderNumber: string): Promise<InvoiceFile> {
    const user: StoredUser = await requireCustomer();
    const owner: string | undefined = isStaff(user.role ?? "customer") ? undefined : String(user._id);
    const order: StoredOrder | null = await orderRepository.findByNumber(orderNumber, owner);
    if (!order) throw new NotFoundError("Order not found");
    if (!INVOICEABLE_STATUSES.includes(order.status)) throw new QueryError("This order has no invoice");
    const invoice: Invoice = await issueInvoice(order);
    return { fileName: `${invoice.invoiceNumber.replace(/\//g, "-")}.pdf`, body: await renderInvoicePdf(invoice) };
  },
};
