export interface Column {
  title: string;
  width: number;
  align: "left" | "right";
}

export const FONT_REGULAR = "regular";
export const FONT_BOLD = "bold";
export const MARGIN = 36;

const PADDING = 3;

export function drawRow(doc: PDFKit.PDFDocument, columns: Column[], cells: string[], font: string): void {
  doc.font(font).fontSize(7.5);
  const height: number = Math.max(
    ...columns.map((column: Column, index: number): number =>
      doc.heightOfString(cells[index], { width: column.width - PADDING * 2 }),
    ),
  );
  if (doc.y + height + PADDING * 2 > doc.page.height - MARGIN) doc.addPage();
  const top: number = doc.y;
  let left: number = MARGIN;
  columns.forEach((column: Column, index: number): void => {
    doc.text(cells[index], left + PADDING, top + PADDING, { width: column.width - PADDING * 2, align: column.align });
    left += column.width;
  });
  doc.y = top + height + PADDING * 2;
  drawRule(doc);
}

export function drawRule(doc: PDFKit.PDFDocument): void {
  doc.moveTo(MARGIN, doc.y).lineTo(doc.page.width - MARGIN, doc.y).lineWidth(0.5).strokeColor("#999999").stroke();
}
