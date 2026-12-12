import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { FormField } from "../molecules";
import type { AddressTextKey } from "@/server/types/address.types";

interface AddressFieldsProps {
  idPrefix: string;
  values: Record<AddressTextKey, string>;
  onChange: (key: AddressTextKey, value: string) => void;
  phoneField: ReactNode;
}

export function AddressFields({ idPrefix, values, onChange, phoneField }: AddressFieldsProps) {
  const field = (key: AddressTextKey, label: string, extra: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <FormField
      id={`${idPrefix}-${key}`}
      label={label}
      value={values[key]}
      onChange={(event: ChangeEvent<HTMLInputElement>): void => onChange(key, event.target.value)}
      {...extra}
    />
  );

  return (
    <>
      {field("fullName", "Full name", { required: true, autoComplete: "name" })}
      {phoneField}
      {field("line1", "Flat, house no., building", { required: true })}
      {field("line2", "Area, street, locality")}
      {field("landmark", "Landmark (optional)")}
      {field("postalCode", "PIN code", { required: true, inputMode: "numeric", maxLength: 6 })}
      {field("city", "City", { required: true })}
      {field("state", "State", { required: true })}
    </>
  );
}
