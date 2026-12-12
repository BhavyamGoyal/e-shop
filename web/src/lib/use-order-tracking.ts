import { useCallback, useEffect, useState } from "react";
import { AuthRequiredError } from "@/lib/api-request";
import { fetchOrder, syncTracking, type TrackingPayload } from "@/lib/order-api";
import { useAccountStore } from "@/stores/account/Account.store";
import type { OrderDetail } from "@/server/types/order-view.types";

export interface OrderTrackingState {
  order: OrderDetail | null;
  checking: boolean;
  stale: boolean;
  authRequired: boolean;
  error: string;
  refresh: () => void;
}

function remember(order: OrderDetail): void {
  const { orders, setOrders } = useAccountStore.getState();
  if (orders.some((item: OrderDetail): boolean => item.orderNumber === order.orderNumber)) {
    setOrders(orders.map((item: OrderDetail): OrderDetail => (item.orderNumber === order.orderNumber ? order : item)));
  }
}

export function useOrderTracking(orderNumber: string): OrderTrackingState {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [checking, setChecking] = useState<boolean>(true);
  const [stale, setStale] = useState<boolean>(false);
  const [authRequired, setAuthRequired] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const sync = useCallback(
    (): Promise<void> =>
      syncTracking(orderNumber)
        .then(({ data, outcome }: TrackingPayload): void => {
          setOrder(data);
          setStale(outcome === "unavailable");
          remember(data);
        })
        .catch((): void => setStale(true))
        .finally((): void => setChecking(false)),
    [orderNumber],
  );

  useEffect((): void => {
    fetchOrder(orderNumber)
      .then((loaded: OrderDetail): Promise<void> => {
        setOrder(loaded);
        return sync();
      })
      .catch((failure: unknown): void => {
        if (failure instanceof AuthRequiredError) setAuthRequired(true);
        else setError(failure instanceof Error ? failure.message : "Something went wrong");
        setChecking(false);
      });
  }, [orderNumber, sync]);

  const refresh = (): void => {
    setChecking(true);
    void sync();
  };

  return { order, checking, stale, authRequired, error, refresh };
}
