import { SITE_NAME } from "@/lib/site";
import { QueryError } from "../../http/errors";
import type { InvoiceSeller } from "../../types/invoice.types";
import { stateByCode, type GstState } from "./gst-states";

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const INVOICES_UNAVAILABLE = "Invoices are not available yet. Please contact us.";

const setting = (name: string): string => process.env[name]?.trim() ?? "";

export function invoiceSeller(): InvoiceSeller {
  const gstin: string = setting("INVOICE_SELLER_GSTIN").toUpperCase();
  const legalName: string = setting("INVOICE_SELLER_NAME");
  const address: string = setting("INVOICE_SELLER_ADDRESS");
  const state: GstState | null = stateByCode(gstin.slice(0, 2));
  if (!GSTIN.test(gstin) || !legalName || !address || !state) throw new QueryError(INVOICES_UNAVAILABLE);
  return { tradeName: SITE_NAME, legalName, address, gstin, stateName: state.name, stateCode: state.code };
}
