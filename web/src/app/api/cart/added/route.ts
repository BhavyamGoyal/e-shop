import type { NextRequest } from "next/server";
import { cartController } from "@/server/controllers/cart.controller";
import { handleRequest } from "@/server/http/handler";

export function POST(request: NextRequest): Promise<Response> {
  return handleRequest(async (): Promise<Response> => {
    await cartController.reportAdd(await request.json().catch(() => null));
    return Response.json({ ok: true });
  });
}
