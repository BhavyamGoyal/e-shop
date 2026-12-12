import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { fetchDeliveryStatus, type TrackingPayload } from "@/lib/order-api";
import type { TrackingOutcome } from "@/server/types/shipment.types";

export interface DeliveryStatusState {
  fetching: boolean;
  outcome: TrackingOutcome | null;
  fetchAgain: () => void;
}

export function useDeliveryStatus(orderNumber: string, waybill: string): DeliveryStatusState {
  const router = useRouter();
  const [fetching, setFetching] = useState<boolean>(true);
  const [outcome, setOutcome] = useState<TrackingOutcome | null>(null);

  const load = useCallback(
    (): Promise<void> =>
      fetchDeliveryStatus(orderNumber)
        .then((payload: TrackingPayload): void => {
          setOutcome(payload.outcome);
          if (payload.outcome === "updated") router.refresh();
        })
        .catch((): void => setOutcome("unavailable"))
        .finally((): void => setFetching(false)),
    [orderNumber, router],
  );

  useEffect((): void => {
    void load();
  }, [load, waybill]);

  const fetchAgain = (): void => {
    setFetching(true);
    void load();
  };

  return { fetching, outcome, fetchAgain };
}
