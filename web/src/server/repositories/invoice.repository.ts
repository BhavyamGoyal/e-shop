import { connectDb } from "../db/connect";
import { InvoiceCounterModel, InvoiceModel, type InvoiceDocument } from "../models/invoice.model";
import type { Invoice, InvoiceContent } from "../types/invoice.types";

const PREFIX = "TG";
const IST_OFFSET_MS = 330 * 60 * 1000;

export function financialYear(date: Date): string {
  const local: Date = new Date(date.getTime() + IST_OFFSET_MS);
  const start: number = local.getUTCMonth() >= 3 ? local.getUTCFullYear() : local.getUTCFullYear() - 1;
  return `${String(start).slice(-2)}-${String(start + 1).slice(-2)}`;
}

const toInvoice = (document: InvoiceDocument): Invoice => ({
  ...(document.content as InvoiceContent),
  invoiceNumber: document.invoiceNumber,
  issuedAt: new Date(document.issuedAt).toISOString(),
});

async function findByOrderNumber(orderNumber: string): Promise<Invoice | null> {
  await connectDb();
  const found: InvoiceDocument | null = await InvoiceModel.findOne({ orderNumber }).lean<InvoiceDocument>();
  return found ? toInvoice(found) : null;
}

export const invoiceRepository = {
  findByOrderNumber,

  async create(content: InvoiceContent): Promise<Invoice> {
    const db = await connectDb();
    await Promise.all([InvoiceModel.init(), InvoiceCounterModel.init()]);
    const issuedAt: Date = new Date();
    const year: string = financialYear(issuedAt);
    try {
      await db.connection.transaction(async (session): Promise<void> => {
        const counter = await InvoiceCounterModel.findOneAndUpdate(
          { _id: year },
          { $inc: { sequence: 1 } },
          { upsert: true, new: true, session },
        ).lean();
        const invoiceNumber: string = `${PREFIX}/${year}/${String(counter?.sequence).padStart(6, "0")}`;
        await InvoiceModel.create([{ invoiceNumber, orderNumber: content.orderNumber, issuedAt, content }], { session });
      });
    } catch (error) {
      const existing: Invoice | null = await findByOrderNumber(content.orderNumber);
      if (existing) return existing;
      throw error;
    }
    const created: Invoice | null = await findByOrderNumber(content.orderNumber);
    if (!created) throw new Error(`Invoice for ${content.orderNumber} was not saved`);
    return created;
  },
};
