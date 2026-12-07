import type { Metadata } from "next";
import { listProducts } from "@/lib/medusa";
import { Listing, sortOrder } from "@/components/ProductGrid";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.nav.store };

type Search = Promise<{ page?: string; order?: string }>;

export default async function StorePage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const order = sortOrder(sp.order);
  const { products, count } = await listProducts({ page, order });
  return (
    <>
      <h1>{t.listing.allProducts}</h1>
      <Listing basePath="/my/store" products={products} count={count} page={page} order={order} />
    </>
  );
}
