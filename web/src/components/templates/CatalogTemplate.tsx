import { AutoSubmitForm, SortSelect } from "../molecules";
import { CatalogFilters, Pagination, ProductGrid, SiteFooter, SiteHeader } from "../organisms";
import type { CatalogData } from "@/lib/catalog";
import { useCatalog, type CatalogState } from "@/lib/use-catalog";
import type { FooterGroup } from "@/lib/footer";
import type { HeaderData } from "@/lib/website-data";

interface CatalogTemplateProps {
  header: HeaderData;
  shop: FooterGroup;
  catalog: CatalogData;
}

export function CatalogTemplate({ header, shop, catalog }: CatalogTemplateProps) {
  const { title, description, basePath, facets, storeTotal } = catalog;
  const { search, loading, query, meta, products }: CatalogState = useCatalog(catalog);
  const count: string = loading ? "Loading…" : `${meta.total} of ${storeTotal} ${storeTotal === 1 ? "product" : "products"}`;
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader header={header} />
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pt-4 pb-16 md:px-10 md:pt-10">
        <div className="flex items-baseline justify-between gap-3 md:block md:text-center">
          <h1 className="text-xl font-semibold md:text-4xl">{title}</h1>
          <span className="shrink-0 text-sm text-muted-foreground md:hidden">{count}</span>
        </div>
        {query.q ? (
          <p className="mt-1 text-sm text-muted-foreground md:mx-auto md:mt-2 md:max-w-2xl md:text-center md:text-base">
            Results for “{query.q}”
          </p>
        ) : (
          description && (
            <p className="mx-auto mt-2 hidden max-w-2xl text-center text-muted-foreground md:block">{description}</p>
          )
        )}
        <AutoSubmitForm key={search} action={basePath} className="mt-3 md:mt-8">
          {query.q && <input type="hidden" name="q" value={query.q} />}
          <div className="-mx-4 flex items-center gap-3 overflow-x-auto border-y border-border px-4 py-3 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-between md:gap-4 md:overflow-visible md:px-0 md:py-4 [&::-webkit-scrollbar]:hidden">
            <CatalogFilters
              facets={facets}
              query={query}
              basePath={basePath}
              scope={basePath === "/product" ? undefined : title}
            />
            <div className="flex shrink-0 items-center gap-5">
              <SortSelect value={query.sort} />
              <span className="hidden text-sm text-muted-foreground md:inline">{count}</span>
            </div>
          </div>
          <div className="mt-5 md:mt-8">
            {loading ? (
              <div role="status" aria-live="polite" className="grid min-h-80 place-items-center text-muted-foreground">
                Loading products…
              </div>
            ) : (
              <>
                <ProductGrid products={products} />
                <Pagination meta={meta} query={query} basePath={basePath} />
              </>
            )}
          </div>
        </AutoSubmitForm>
      </main>
      <SiteFooter shop={shop} />
    </div>
  );
}
