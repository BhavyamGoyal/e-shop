"use client";

import { useHydrated } from "@/hooks/useHydrated";
import { formatDateTime } from "@/lib/shipment-status";

export function LocalTime({ iso, short = false }: { iso: string; short?: boolean }) {
  const hydrated: boolean = useHydrated();
  const format = (): string => (short ? formatDateTime(iso) : new Date(iso).toLocaleString());
  return <time dateTime={iso}>{hydrated ? format() : null}</time>;
}
