import type { Metadata } from "next";
import { listProducts } from "@/lib/medusa";
import { Listing, PageHead, sortOrder } from "@/components/ProductGrid";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.listing.searchResults, robots: { index: false } };

type Search = Promise<{ q?: string; page?: string; order?: string }>;

export default async function SearchPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.max(1, Number(sp.page) || 1);
  const order = sortOrder(sp.order);
  const { products, count } = q ? await listProducts({ q, page, order }) : { products: [], count: 0 };
  return (
    <>
      <PageHead eyebrow={t.nav.search} title={t.listing.searchResults} />
      <Listing basePath="/my/search" products={products} count={count} page={page} order={order} q={q} />
    </>
  );
}
