"use client";

import { useState } from "react";
import { downloadInvoice } from "@/lib/order-api";
import { Button, Text } from "../atoms";

export function InvoiceButton({ orderNumber }: { orderNumber: string }) {
  const [pending, setPending] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const download = (): void => {
    setPending(true);
    setError("");
    downloadInvoice(orderNumber)
      .catch((failure: unknown): void => setError(failure instanceof Error ? failure.message : "Download failed"))
      .finally((): void => setPending(false));
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <Button variant="outline" size="sm" disabled={pending} onClick={download}>
        {pending ? "Preparing..." : "Download invoice"}
      </Button>
      {error ? <Text className="text-sm text-muted-foreground">{error}</Text> : null}
    </div>
  );
}
