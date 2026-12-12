"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { saveWaybill } from "@/lib/order-api";
import { Button } from "../atoms";
import { AlertMessage, FormField } from "../molecules";

export function WaybillForm({ orderNumber, saved }: { orderNumber: string; saved: string }) {
  const router = useRouter();
  const [edited, setEdited] = useState<string | null>(null);
  const [pending, setPending] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const waybill: string = edited ?? saved;

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (saved && waybill.trim() !== saved && !window.confirm("Change the AWB? Current tracking history will be cleared.")) return;
    setPending(true);
    setError("");
    saveWaybill(orderNumber, waybill)
      .then((): void => {
        setEdited(null);
        router.refresh();
      })
      .catch((failure: unknown): void => setError(failure instanceof Error ? failure.message : "Save failed"))
      .finally((): void => setPending(false));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 border-t pt-3">
      {error ? <AlertMessage tone="danger" message={error} /> : null}
      <FormField
        id="waybill"
        label="Delhivery AWB number"
        hint="Paste the AWB after creating the shipment in Delhivery. Clear it to remove tracking."
        value={waybill}
        onChange={(e) => setEdited(e.target.value)}
      />
      <Button type="submit" className="self-start" disabled={pending || waybill.trim() === saved}>
        {pending ? "Saving..." : "Save AWB"}
      </Button>
    </form>
  );
}
