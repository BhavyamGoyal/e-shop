import type { AddressTextKey } from "@/server/types/address.types";
import type { GuestCheckout } from "@/server/types/order.types";

export const EMPTY_GUEST: GuestCheckout = {
  email: "",
  phone: "",
  address: { fullName: "", line1: "", line2: "", landmark: "", city: "", state: "", postalCode: "", location: null },
};

const REQUIRED: AddressTextKey[] = ["fullName", "line1", "city", "state", "postalCode"];

const POSTAL_CODE = /^[1-9]\d{5}$/;

export const isGuestReady = (guest: GuestCheckout): boolean =>
  POSTAL_CODE.test(guest.address.postalCode.trim()) &&
  guest.email.trim() !== "" &&
  guest.phone.trim() !== "" &&
  REQUIRED.every((key: AddressTextKey): boolean => guest.address[key].trim() !== "");
