"use client";

import type { ProductInput } from "@/server/types/admin.types";
import { useEffect, useState } from "react";
import { fetchCategories, fetchTags } from "@/lib/admin-api";
import { fetchCustomizers } from "@/lib/customizer-api";
import { Select } from "@/components/atoms/Controls/Select";
import type { SelectOption } from "@/components/atoms/Controls/Select.types";
import { Heading, Label } from "../atoms";
import { CheckField, FormField, ListField, TextAreaField } from "../molecules";
import { DescriptionPreview } from "./DescriptionPreview";
import { TagPicker } from "./TagPicker";

export interface ProductBasicsFieldsProps {
  input: ProductInput;
  onChange: (patch: Partial<ProductInput>) => void;
}

type DimensionKey = "length" | "width" | "height" | "weight";

const DIMENSION_FIELDS: { key: DimensionKey; label: string }[] = [
  { key: "length", label: "Length (cm)" },
  { key: "width", label: "Width (cm)" },
  { key: "height", label: "Height (cm)" },
  { key: "weight", label: "Weight (g)" },
];

export function ProductBasicsFields({ input, onChange }: ProductBasicsFieldsProps) {
  const [tagOptions, setTagOptions] = useState<string[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<string[]>([]);
  const [customizerOptions, setCustomizerOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    fetchTags()
      .then((tags): void => setTagOptions(tags.map((tag): string => tag.name)))
      .catch((): void => setTagOptions([]));
    fetchCategories()
      .then((categories): void => setCategoryOptions(categories.map((category): string => category.slug)))
      .catch((): void => setCategoryOptions([]));
    fetchCustomizers()
      .then((customizers): void =>
        setCustomizerOptions(customizers.map((item): SelectOption => ({ value: item.slug, label: item.title }))),
      )
      .catch((): void => setCustomizerOptions([]));
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <Heading level={3}>Details</Heading>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="title" label="Title" value={input.title} onChange={(e) => onChange({ title: e.target.value })} required />
        <FormField
          id="handle"
          label="Handle (URL slug)"
          hint={`/product/${input.handle || "..."}`}
          value={input.handle}
          onChange={(e) => onChange({ handle: e.target.value })}
        />
        <FormField id="vendor" label="Vendor" value={input.vendor} onChange={(e) => onChange({ vendor: e.target.value })} />
        <FormField id="productType" label="Product type" value={input.productType} onChange={(e) => onChange({ productType: e.target.value })} />
        <FormField
          id="price"
          label="Price (INR)"
          type="number"
          min={0}
          value={input.price}
          hint="Overridden by the lowest variant price when variants exist"
          onChange={(e) => onChange({ price: Number(e.target.value) })}
        />
        <FormField
          id="compareAtPrice"
          label="Compare-at price"
          type="number"
          min={0}
          value={input.compareAtPrice ?? ""}
          onChange={(e) => onChange({ compareAtPrice: e.target.value === "" ? null : Number(e.target.value) })}
        />
        <FormField
          id="manufacturingDays"
          label="Manufacturing days"
          type="number"
          min={0}
          step={1}
          value={input.manufacturingDays}
          hint="Days to make the product before it ships; used for the delivery date"
          onChange={(e) => onChange({ manufacturingDays: Number(e.target.value) })}
        />
        {DIMENSION_FIELDS.map(({ key, label }) => (
          <FormField
            key={key}
            id={key}
            label={label}
            type="number"
            min={0}
            step="any"
            value={input[key] ?? ""}
            onChange={(e) => onChange({ [key]: e.target.value === "" ? null : Number(e.target.value) })}
          />
        ))}
        <FormField id="material" label="Material" value={input.material ?? ""}onChange={(e) => onChange({ material: e.target.value })} />
        <FormField
          id="hsnCode"
          label="HSN code"
          hint="4, 6 or 8 digits, printed on the GST invoice"
          value={input.hsnCode}
          onChange={(e) => onChange({ hsnCode: e.target.value })}
        />
        <FormField
          id="gstRate"
          label="GST rate (%)"
          type="number"
          min={0}
          hint="Included in the price"
          value={input.gstRate ?? ""}
          onChange={(e) => onChange({ gstRate: e.target.value === "" ? null : Number(e.target.value) })}
        />
        <div className="flex flex-col gap-1.5">
          <Label>Tags</Label>
          <TagPicker options={tagOptions} selected={input.tags} onChange={(tags: string[]) => onChange({ tags })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Categories</Label>
          <TagPicker
            options={categoryOptions}
            selected={input.categories}
            onChange={(categories: string[]) => onChange({ categories })}
            addLabel="Add categories"
            emptyText="No categories yet."
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="customizerSlug">Customizer</Label>
          <Select
            id="customizerSlug"
            options={customizerOptions}
            placeholder="None (normal product)"
            value={input.customizerSlug}
            onChange={(e) => onChange({ customizerSlug: e.target.value })}
          />
        </div>
        <ListField
          id="collections"
          label="Collections"
          hint="Comma separated collection handles"
          values={input.collections}
          onCommit={(collections: string[]) => onChange({ collections })}
        />
      </div>
      <CheckField label="Available for sale" checked={input.available} onChange={(e) => onChange({ available: e.target.checked })} />
      <CheckField label="Active (inactive products are hidden from the store, search and sitemap)" checked={input.active} onChange={(e) => onChange({ active: e.target.checked })} />
      <div className="grid gap-4 lg:grid-cols-2">
        <TextAreaField
          id="descriptionHtml"
          label="Description (HTML)"
          className="min-h-48 font-mono"
          value={input.descriptionHtml}
          onChange={(e) => onChange({ descriptionHtml: e.target.value })}
        />
        <DescriptionPreview html={input.descriptionHtml} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="seoTitle" label="SEO title" value={input.seoTitle} onChange={(e) => onChange({ seoTitle: e.target.value })} />
        <FormField id="seoDescription" label="SEO description" value={input.seoDescription} onChange={(e) => onChange({ seoDescription: e.target.value })} />
      </div>
    </section>
  );
}
