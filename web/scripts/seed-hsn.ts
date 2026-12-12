import mongoose from "mongoose";
import { CATEGORY_RULES, HANDLE_RULES, type TaxClass } from "./data/hsn";

interface ProductRow {
  handle: string;
  categories?: string[];
  hsnCode?: string;
}

const classify = ({ handle, categories = [] }: ProductRow): TaxClass | undefined =>
  categories.includes("lamps") && !/wall-lamp/.test(handle)
    ? CATEGORY_RULES[0][1]
    : (HANDLE_RULES.find(([pattern]): boolean => pattern.test(handle))?.[1] ??
      CATEGORY_RULES.find(([category]): boolean => categories.includes(category))?.[1]);

async function main(): Promise<void> {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  const apply: boolean = process.argv.includes("--apply");
  await mongoose.connect(process.env.MONGODB_URI);
  const products = mongoose.connection.collection<ProductRow>("products");
  for (const product of await products.find().toArray()) {
    if (product.hsnCode) continue;
    const tax: TaxClass | undefined = classify(product);
    if (!tax) {
      console.log(`UNCLASSIFIED ${product.handle}`);
      continue;
    }
    console.log(`${tax.hsnCode} ${tax.gstRate}% ${product.handle}`);
    if (apply) await products.updateOne({ _id: product._id }, { $set: { ...tax } });
  }
  console.log(apply ? "applied" : "dry run, pass --apply to write");
  await mongoose.disconnect();
}

main().catch((error: unknown): void => {
  console.error(error);
  process.exit(1);
});
