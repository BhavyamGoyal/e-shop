import { invoiceController, type InvoiceFile } from "@/server/controllers/invoice.controller";
import { handleRequest } from "@/server/http/handler";

export const dynamic = "force-dynamic";

export function GET(_request: Request, context: RouteContext<"/api/orders/[orderNumber]/invoice">): Promise<Response> {
  return handleRequest(async (): Promise<Response> => {
    const { orderNumber } = await context.params;
    const file: InvoiceFile = await invoiceController.download(orderNumber);
    return new Response(new Uint8Array(file.body), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${file.fileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  });
}
