import type { InvoiceLine, InvoiceTotals } from "../../types/invoice.types";

export interface TaxableItem {
  description: string;
  hsnCode: string;
  gstRate: number;
  quantity: number;
  unitAmount: number;
}

const SHIPPING_LABEL = "Shipping charges";

export function apportion(amount: number, weights: number[]): number[] {
  const sum: number = weights.reduce((total: number, weight: number): number => total + weight, 0);
  if (amount === 0 || sum === 0) return weights.map((): number => 0);
  const exact: number[] = weights.map((weight: number): number => (amount * weight) / sum);
  const shares: number[] = exact.map(Math.floor);
  const remainder: number = amount - shares.reduce((total: number, share: number): number => total + share, 0);
  exact
    .map((value: number, index: number): [number, number] => [value - shares[index], index])
    .sort((a: [number, number], b: [number, number]): number => b[0] - a[0])
    .slice(0, remainder)
    .forEach(([, index]: [number, number]): void => {
      shares[index] += 1;
    });
  return shares;
}

function taxedLine(item: TaxableItem, discount: number, interState: boolean): InvoiceLine {
  const grossAmount: number = item.unitAmount * item.quantity;
  const total: number = grossAmount - discount;
  const igst: number = interState ? Math.round((total * item.gstRate) / (100 + item.gstRate)) : 0;
  const half: number = interState ? 0 : Math.round((total * item.gstRate) / (2 * (100 + item.gstRate)));
  return { ...item, grossAmount, discount, taxableValue: total - igst - 2 * half, cgst: half, sgst: half, igst, total };
}

export function invoiceLines(items: TaxableItem[], discount: number, shipping: number, interState: boolean): InvoiceLine[] {
  const gross: number[] = items.map((item: TaxableItem): number => item.unitAmount * item.quantity);
  const discounts: number[] = apportion(discount, gross);
  const lines: InvoiceLine[] = items.map((item: TaxableItem, index: number): InvoiceLine =>
    taxedLine(item, discounts[index], interState),
  );
  if (shipping > 0) {
    const principal: TaxableItem = items[gross.indexOf(Math.max(...gross))];
    const charge: TaxableItem = { ...principal, description: SHIPPING_LABEL, quantity: 1, unitAmount: shipping };
    lines.push(taxedLine(charge, 0, interState));
  }
  return lines;
}

export function invoiceTotals(lines: InvoiceLine[]): InvoiceTotals {
  const sum = (key: keyof InvoiceTotals): number =>
    lines.reduce((total: number, line: InvoiceLine): number => total + line[key], 0);
  return {
    grossAmount: sum("grossAmount"),
    discount: sum("discount"),
    taxableValue: sum("taxableValue"),
    cgst: sum("cgst"),
    sgst: sum("sgst"),
    igst: sum("igst"),
    total: sum("total"),
  };
}
