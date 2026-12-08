import type { NextRequest } from "next/server";
import { productAdminController } from "@/server/controllers/product-admin.controller";
import { handleRequest } from "@/server/http/handler";
import type { ProductListQuery } from "@/server/types/admin.types";

const MAX_LIMIT = 1000;

const flag = (value: string | null): boolean | null => (value === "true" ? true : value === "false" ? false : null);

const positive = (value: string | null, fallback: number): number => {
  const parsed: number = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

function parseQuery(params: URLSearchParams): ProductListQuery {
  const [sortKey, sortDir] = (params.get("sort") ?? "").split(":");
  return {
    page: positive(params.get("page"), 1),
    limit: Math.min(positive(params.get("limit"), 20), MAX_LIMIT),
    sortKey: sortKey || null,
    sortDir: sortDir === "desc" ? "desc" : "asc",
    title: params.get("title")?.trim() ?? "",
    productType: params.get("productType")?.trim() ?? "",
    available: flag(params.get("available")),
    active: flag(params.get("active")),
  };
}

export function GET(request: NextRequest): Promise<Response> {
  return handleRequest(async (): Promise<Response> =>
    Response.json(await productAdminController.list(parseQuery(request.nextUrl.searchParams))),
  );
}

export function POST(request: NextRequest): Promise<Response> {
  return handleRequest(async (): Promise<Response> => {
    const saved = await productAdminController.save(null, await request.json());
    return Response.json(saved, { status: 201 });
  });
}
