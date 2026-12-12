import { QueryError } from "../../http/errors";
import { productRepository } from "../../repositories/product.repository";
import type { StoredOrder } from "../../repositories/order.repository";
import type { InvoiceContent, InvoiceLine, InvoiceParty, InvoiceSeller } from "../../types/invoice.types";
import { stateByName, type GstState } from "./gst-states";
import { invoiceLines, invoiceTotals, type TaxableItem } from "./invoice-calculator";
import { INVOICES_UNAVAILABLE, invoiceSeller } from "./seller";

type StoredLine = StoredOrder["items"][number];

async function taxableItem(line: StoredLine): Promise<TaxableItem> {
  let hsnCode: string = line.hsnCode ?? "";
  let gstRate: number | null = line.gstRate ?? null;
  if (!hsnCode || gstRate === null) {
    const product = await productRepository.findTaxClass(line.handle);
    hsnCode = product?.hsnCode ?? "";
    gstRate = product?.gstRate ?? null;
  }
  if (!hsnCode || gstRate === null) {
    console.error(`Invoice blocked: product "${line.handle}" has no HSN code or GST rate`);
    throw new QueryError(INVOICES_UNAVAILABLE);
  }
  return {
    description: line.variantTitle ? `${line.title} (${line.variantTitle})` : line.title,
    hsnCode,
    gstRate,
    quantity: line.quantity,
    unitAmount: line.unitAmount,
  };
}

function buyerOf(order: StoredOrder, seller: InvoiceSeller): InvoiceParty {
  const address: StoredOrder["shippingAddress"] = order.shippingAddress;
  const sellerPinZone: string = process.env.WAREHOUSE_PINCODE?.slice(0, 2) ?? "";
  const state: GstState | null =
    stateByName(address.state) ??
    (address.postalCode.startsWith(sellerPinZone) && sellerPinZone
      ? { code: seller.stateCode, name: seller.stateName }
      : null);
  return {
    name: address.fullName,
    phone: address.phone,
    email: order.email,
    address: [address.line1, address.line2, address.landmark, `${address.city} ${address.postalCode}`]
      .filter(Boolean)
      .join(", "),
    stateName: state?.name ?? address.state,
    stateCode: state?.code ?? "",
  };
}

export async function buildInvoiceContent(order: StoredOrder): Promise<InvoiceContent> {
  const seller: InvoiceSeller = invoiceSeller();
  const buyer: InvoiceParty = buyerOf(order, seller);
  const interState: boolean = buyer.stateCode !== seller.stateCode;
  const items: TaxableItem[] = await Promise.all(order.items.map(taxableItem));
  const shipping: number = order.deliveryCharge ?? 0;
  const goods: number = items.reduce((sum: number, item: TaxableItem): number => sum + item.unitAmount * item.quantity, 0);
  const lines: InvoiceLine[] = invoiceLines(items, goods + shipping - order.total, shipping, interState);
  return {
    orderNumber: order.orderNumber,
    orderDate: new Date(order.createdAt).toISOString(),
    seller,
    buyer,
    interState,
    lines,
    totals: invoiceTotals(lines),
  };
}
