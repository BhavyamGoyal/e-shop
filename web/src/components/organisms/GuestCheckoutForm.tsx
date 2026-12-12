"use client";

import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import { FormField } from "../molecules";
import { AddressFields } from "./AddressFields";
import { LazyLocationPicker } from "./LazyLocationPicker";
import type { GuestCheckout } from "@/server/types/order.types";

interface GuestCheckoutFormProps {
  value: GuestCheckout;
  onChange: Dispatch<SetStateAction<GuestCheckout>>;
  loginNext: string;
}

type Extra = { inputMode?: "numeric" | "tel" | "email"; maxLength?: number; type?: string; autoComplete?: string };

export function GuestCheckoutForm({ value, onChange, loginNext }: GuestCheckoutFormProps) {
  const contact = (key: "email" | "phone", label: string, extra: Extra) => (
    <FormField
      id={`guest-${key}`}
      label={label}
      value={value[key]}
      required
      onChange={(event: ChangeEvent<HTMLInputElement>): void => onChange({ ...value, [key]: event.target.value })}
      {...extra}
    />
  );

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Contact &amp; delivery</h2>
        <a href={`/login?next=${encodeURIComponent(loginNext)}`} className="text-sm font-medium text-primary hover:underline">
          Have an account? Log in
        </a>
      </div>
      <div className="flex flex-col gap-4 rounded-2xl border border-(--pp-line) bg-(--pp-card) p-4 md:p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">{contact("email", "Email", { type: "email", inputMode: "email", autoComplete: "email" })}</div>
          <AddressFields
            idPrefix="guest"
            values={value.address}
            onChange={(key, text): void => onChange({ ...value, address: { ...value.address, [key]: text } })}
            phoneField={contact("phone", "Mobile number", { inputMode: "tel", maxLength: 15, autoComplete: "tel" })}
          />
        </div>
        <LazyLocationPicker
          value={value.address.location}
          onChange={(location): void => onChange((current) => ({ ...current, address: { ...current.address, location } }))}
        />
      </div>
    </section>
  );
}
