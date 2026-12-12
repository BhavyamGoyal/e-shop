export interface InvoiceSeller {
  tradeName: string;
  legalName: string;
  address: string;
  gstin: string;
  stateName: string;
  stateCode: string;
}

export interface InvoiceParty {
  name: string;
  phone: string;
  email: string;
  address: string;
  stateName: string;
  stateCode: string;
}

export interface InvoiceLine {
  description: string;
  hsnCode: string;
  quantity: number;
  unitAmount: number;
  grossAmount: number;
  discount: number;
  taxableValue: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export interface InvoiceTotals {
  grossAmount: number;
  discount: number;
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export interface InvoiceContent {
  orderNumber: string;
  orderDate: string;
  seller: InvoiceSeller;
  buyer: InvoiceParty;
  interState: boolean;
  lines: InvoiceLine[];
  totals: InvoiceTotals;
}

export interface Invoice extends InvoiceContent {
  invoiceNumber: string;
  issuedAt: string;
}
