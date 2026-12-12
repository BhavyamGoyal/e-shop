import { readFile } from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import type { Invoice, InvoiceLine } from "../../types/invoice.types";
import { amountInWords } from "./amount-in-words";
import { drawRow, drawRule, FONT_BOLD, FONT_REGULAR, MARGIN, type Column } from "./pdf-table";

const FONT_ROOT = "node_modules/@expo-google-fonts/noto-sans-devanagari";

const font = (weight: string): Promise<Buffer> =>
  readFile(path.join(process.cwd(), FONT_ROOT, weight, `NotoSansDevanagari_${weight}.ttf`));

const LOGO_PATH = "public/logo_v1_invoice.png";
const LOGO_WIDTH = 110;
const LOGO_HEIGHT = 45;

const money = (paise: number): string =>
  (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const day = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

const stateCodeLines = (code: string): string[] => (code ? [`State code: ${code}`] : []);

function write(doc: PDFKit.PDFDocument, lines: string[], x: number, width: number): void {
  doc.font(FONT_REGULAR).fontSize(8.5);
  for (const line of lines) doc.text(line, x, doc.y, { width });
}

function writeFields(doc: PDFKit.PDFDocument, fields: [string, string][], right: number): void {
  doc.fontSize(8.5);
  for (const [name, value] of fields) {
    const top: number = doc.y;
    const label: string = `${name}: `;
    const labelWidth: number = doc.font(FONT_BOLD).widthOfString(label);
    const left: number = right - labelWidth - doc.font(FONT_REGULAR).widthOfString(value);
    doc.font(FONT_BOLD).text(label, left, top, { lineBreak: false });
    doc.font(FONT_REGULAR).text(value, left + labelWidth, top, { lineBreak: false });
    doc.y = top + doc.currentLineHeight(true);
  }
}

function header(doc: PDFKit.PDFDocument, invoice: Invoice, logo: Buffer): void {
  const width: number = (doc.page.width - MARGIN * 2) / 2;
  const { seller, buyer }: Invoice = invoice;
  doc.font(FONT_BOLD).fontSize(14).text("TAX INVOICE", MARGIN, MARGIN, { align: "center" });
  doc.moveDown(0.5);
  const top: number = doc.y;
  doc.image(logo, MARGIN, top, { fit: [LOGO_WIDTH, LOGO_HEIGHT] });
  doc.y = top + LOGO_HEIGHT + 6;
  write(doc, [seller.legalName, seller.address, `State: ${seller.stateName}`, ...stateCodeLines(seller.stateCode), `GSTIN: ${seller.gstin}`], MARGIN, width - 12);
  const sellerBottom: number = doc.y;
  doc.y = top;
  writeFields(doc, [["Invoice no", invoice.invoiceNumber], ["Invoice date", day(invoice.issuedAt)], ["Order no", invoice.orderNumber], ["Order date", day(invoice.orderDate)]], doc.page.width - MARGIN);
  doc.y = Math.max(sellerBottom, doc.y) + 8;
  drawRule(doc);
  doc.y += 6;
  doc.font(FONT_BOLD).fontSize(9).text("Bill to / Ship to", MARGIN, doc.y);
  write(doc, [buyer.name, buyer.address, `Phone: ${buyer.phone}  Email: ${buyer.email}`, `Place of supply: ${buyer.stateName}`, ...stateCodeLines(buyer.stateCode)], MARGIN, width * 2);
  doc.y += 8;
  drawRule(doc);
}

function columnsFor(doc: PDFKit.PDFDocument, interState: boolean): Column[] {
  const right = (title: string, width: number): Column => ({ title, width, align: "right" });
  const taxes: Column[] = interState ? [right("IGST", 84)] : [right("CGST", 42), right("SGST", 42)];
  const fixed: Column[] = [right("Qty", 22), right("Rate", 48), right("Discount", 42), right("Taxable value", 52), ...taxes, right("Total", 54)];
  const used: number = fixed.reduce((sum: number, column: Column): number => sum + column.width, 68);
  return [
    { title: "Description", width: doc.page.width - MARGIN * 2 - used, align: "left" },
    right("HSN", 40),
    right("GST%", 28),
    ...fixed,
  ];
}

function cellsFor(line: InvoiceLine, interState: boolean): string[] {
  const taxes: string[] = interState ? [money(line.igst)] : [money(line.cgst), money(line.sgst)];
  return [line.description, line.hsnCode, String(line.gstRate), String(line.quantity), money(line.unitAmount), money(line.discount), money(line.taxableValue), ...taxes, money(line.total)];
}

function table(doc: PDFKit.PDFDocument, invoice: Invoice): void {
  const { interState, lines, totals }: Invoice = invoice;
  const columns: Column[] = columnsFor(doc, interState);
  drawRow(doc, columns, columns.map((column: Column): string => column.title), FONT_BOLD);
  for (const line of lines) drawRow(doc, columns, cellsFor(line, interState), FONT_REGULAR);
  const taxes: string[] = interState ? [money(totals.igst)] : [money(totals.cgst), money(totals.sgst)];
  drawRow(doc, columns, ["Total", "", "", "", "", money(totals.discount), money(totals.taxableValue), ...taxes, money(totals.total)], FONT_BOLD);
}

function footer(doc: PDFKit.PDFDocument, invoice: Invoice): void {
  const width: number = doc.page.width - MARGIN * 2;
  doc.y += 10;
  doc.font(FONT_BOLD).fontSize(10).text(`Invoice value: ₹${money(invoice.totals.total)}`, MARGIN, doc.y, { width, align: "right" });
  write(doc, [`Amount in words: ${amountInWords(invoice.totals.total)}`, "Rates shown are inclusive of GST. All amounts are in INR.", "This is a computer generated invoice."], MARGIN, width);
}

export async function renderInvoicePdf(invoice: Invoice): Promise<Buffer> {
  const [regular, bold, logo]: Buffer[] = await Promise.all([font("400Regular"), font("700Bold"), readFile(path.join(process.cwd(), LOGO_PATH))]);
  const doc: PDFKit.PDFDocument = new PDFDocument({ size: "A4", margin: MARGIN, font: regular as unknown as string });
  const chunks: Buffer[] = [];
  const done: Promise<Buffer> = new Promise<Buffer>((resolve, reject): void => {
    doc.on("data", (chunk: Buffer): number => chunks.push(chunk));
    doc.on("end", (): void => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  doc.registerFont(FONT_REGULAR, regular);
  doc.registerFont(FONT_BOLD, bold);
  header(doc, invoice, logo);
  table(doc, invoice);
  footer(doc, invoice);
  doc.end();
  return done;
}
