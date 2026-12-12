import { shipmentController } from "@/server/controllers/shipment.controller";
import { handleRequest } from "@/server/http/handler";

export const dynamic = "force-dynamic";

export function POST(_request: Request, context: RouteContext<"/api/admin/orders/[orderNumber]/shipment">): Promise<Response> {
  return handleRequest(async (): Promise<Response> => {
    const { orderNumber } = await context.params;
    return Response.json(await shipmentController.fetchForStaff(orderNumber));
  });
}

export function PUT(request: Request, context: RouteContext<"/api/admin/orders/[orderNumber]/shipment">): Promise<Response> {
  return handleRequest(async (): Promise<Response> => {
    const { orderNumber } = await context.params;
    await shipmentController.setWaybill(orderNumber, await request.json());
    return Response.json({ ok: true });
  });
}
