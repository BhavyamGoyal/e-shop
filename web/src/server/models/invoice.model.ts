import { model, models, Schema, type Model } from "mongoose";

export interface InvoiceDocument {
  invoiceNumber: string;
  orderNumber: string;
  issuedAt: Date;
  content: unknown;
}

export interface InvoiceCounterDocument {
  _id: string;
  sequence: number;
}

const invoiceSchema = new Schema<InvoiceDocument>(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    orderNumber: { type: String, required: true, unique: true },
    issuedAt: { type: Date, required: true },
    content: { type: Schema.Types.Mixed, required: true },
  },
  { collection: "invoices", versionKey: false, minimize: false },
);

const counterSchema = new Schema<InvoiceCounterDocument>(
  { _id: { type: String, required: true }, sequence: { type: Number, required: true } },
  { collection: "invoicecounters", versionKey: false },
);

export const InvoiceModel: Model<InvoiceDocument> =
  (models.Invoice as Model<InvoiceDocument> | undefined) ?? model<InvoiceDocument>("Invoice", invoiceSchema);

export const InvoiceCounterModel: Model<InvoiceCounterDocument> =
  (models.InvoiceCounter as Model<InvoiceCounterDocument> | undefined) ??
  model<InvoiceCounterDocument>("InvoiceCounter", counterSchema);
