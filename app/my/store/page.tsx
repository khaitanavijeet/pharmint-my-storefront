import type { Metadata } from "next";
import { listCategories, listProducts } from "@/lib/medusa";
import { CategoryChips, Listing, PageHead, sortOrder } from "@/components/ProductGrid";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.nav.store };

type Search = Promise<{ page?: string; order?: string }>;

export default async function StorePage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const order = sortOrder(sp.order);
  const [{ products, count }, categories] = await Promise.all([listProducts({ page, order }), listCategories()]);
  return (
    <>
      <PageHead eyebrow={t.nav.store} title={t.listing.allProducts} sub="Ubat generik, suplemen, dan bekalan kesihatan untuk perniagaan kesihatan." />
      <CategoryChips categories={categories} />
      <Listing basePath="/my/store" products={products} count={count} page={page} order={order} />
    </>
  );
}
