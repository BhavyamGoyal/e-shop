import { ValidationError } from "../http/errors";
import type { CostInput, ImageInput, MetaDataInput, OptionInput, ProductInput, ReviewedInput, VariantInput } from "../types/admin.types";

type Raw = Record<string, unknown>;

const HSN_CODE = /^(\d{4}|\d{6}|\d{8})$/;
const GST_RATES: readonly number[] = [0, 3, 5, 12, 18, 28, 40];

const asRecord = (value: unknown): Raw =>
  value && typeof value === "object" ? (value as Raw) : {};

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const strings = (value: unknown): string[] =>
  list(value)
    .map(text)
    .filter((item: string): boolean => item.length > 0);

function amount(value: unknown, label: string): number {
  const parsed: number = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) throw new ValidationError(`${label} must be a positive number`);
  return parsed;
}

function optionalAmount(value: unknown, label: string): number | null {
  if (value === null || value === undefined || value === "") return null;
  return amount(value, label);
}

function wholeDays(value: unknown, label: string): number {
  const parsed: number = amount(value, label);
  if (!Number.isInteger(parsed)) throw new ValidationError(`${label} must be a whole number`);
  return parsed;
}

function hsnCode(value: unknown): string {
  const code: string = text(value);
  if (code && !HSN_CODE.test(code)) throw new ValidationError("HSN code must be 4, 6 or 8 digits");
  return code;
}

function gstRate(value: unknown): number | null {
  const rate: number | null = optionalAmount(value, "GST rate");
  if (rate !== null && !GST_RATES.includes(rate)) {
    throw new ValidationError(`GST rate must be one of ${GST_RATES.join(", ")}`);
  }
  return rate;
}

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toImage = (value: unknown): ImageInput => {
  const raw: Raw = asRecord(value);
  return { url: text(raw.url), alt: text(raw.alt) };
};

const toOption = (value: unknown): OptionInput => {
  const raw: Raw = asRecord(value);
  return { name: text(raw.name), values: strings(raw.values) };
};

const toVariant = (value: unknown, index: number): VariantInput => {
  const raw: Raw = asRecord(value);
  const id: number = Number(raw.id);
  return {
    id: Number.isFinite(id) && id > 0 ? id : null,
    title: text(raw.title),
    sku: text(raw.sku),
    price: amount(raw.price, `Variant ${index + 1} price`),
    compareAtPrice: optionalAmount(raw.compareAtPrice, `Variant ${index + 1} compare price`),
    available: raw.available !== false,
    options: strings(raw.options),
    image: text(raw.image),
  };
};

const toCost = (value: unknown): CostInput => {
  const raw: Raw = asRecord(value);
  const name: string = text(raw.name);
  return { name, amount: amount(raw.amount === "" ? 0 : raw.amount, `Cost "${name}"`) };
};

const toReviewed = (value: unknown): ReviewedInput => {
  const raw: Raw = asRecord(value);
  return { description: raw.description === true, images: raw.images === true, title: raw.title === true };
};

const toMetaData = (value: unknown): MetaDataInput[] => {
  const seen: Set<string> = new Set();
  return list(value)
    .map((item: unknown): MetaDataInput => {
      const raw: Raw = asRecord(item);
      return { key: text(raw.key), value: typeof raw.value === "string" ? raw.value : "" };
    })
    .filter((entry: MetaDataInput): boolean => entry.key.length > 0)
    .map((entry: MetaDataInput): MetaDataInput => {
      if (entry.key.includes(".") || entry.key.startsWith("$")) {
        throw new ValidationError(`Meta data key "${entry.key}" cannot contain "." or start with "$"`);
      }
      if (seen.has(entry.key)) throw new ValidationError(`Duplicate meta data key "${entry.key}"`);
      seen.add(entry.key);
      return entry;
    });
};

export function parseProductInput(payload: unknown): ProductInput {
  const raw: Raw = asRecord(payload);
  const title: string = text(raw.title);
  if (!title) throw new ValidationError("Title is required");
  const handle: string = slugify(text(raw.handle) || title);
  if (!handle) throw new ValidationError("Handle is required");
  return {
    title,
    handle,
    vendor: text(raw.vendor),
    productType: text(raw.productType),
    customizerSlug: text(raw.customizerSlug),
    tags: strings(raw.tags),
    categories: strings(raw.categories),
    collections: strings(raw.collections).map(slugify),
    descriptionHtml: typeof raw.descriptionHtml === "string" ? raw.descriptionHtml : "",
    price: amount(raw.price, "Price"),
    compareAtPrice: optionalAmount(raw.compareAtPrice, "Compare-at price"),
    manufacturingDays: wholeDays(raw.manufacturingDays, "Manufacturing days"),
    length: optionalAmount(raw.length, "Length"),
    width: optionalAmount(raw.width, "Width"),
    height: optionalAmount(raw.height, "Height"),
    weight: optionalAmount(raw.weight, "Weight"),
    material: text(raw.material),
    hsnCode: hsnCode(raw.hsnCode),
    gstRate: gstRate(raw.gstRate),
    available: raw.available !== false,
    active: raw.active !== false,
    images: list(raw.images).map(toImage).filter((image: ImageInput): boolean => image.url.length > 0),
    options: list(raw.options).map(toOption).filter((option: OptionInput): boolean => option.name.length > 0),
    variants: list(raw.variants).map(toVariant),
    costs: list(raw.costs).map(toCost).filter((cost: CostInput): boolean => cost.name.length > 0),
    seoTitle: text(raw.seoTitle),
    seoDescription: text(raw.seoDescription),
    reviewed: toReviewed(raw.reviewed),
    metaData: toMetaData(raw.metaData),
  };
}
