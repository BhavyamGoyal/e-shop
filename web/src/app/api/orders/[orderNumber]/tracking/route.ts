import { shipmentController } from "@/server/controllers/shipment.controller";
import { handleRequest } from "@/server/http/handler";

export const dynamic = "force-dynamic";

export function POST(_request: Request, context: RouteContext<"/api/orders/[orderNumber]/tracking">): Promise<Response> {
  return handleRequest(async (): Promise<Response> => {
    const { orderNumber } = await context.params;
    return Response.json(await shipmentController.sync(orderNumber));
  });
}
