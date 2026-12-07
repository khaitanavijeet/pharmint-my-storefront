import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollection, listProducts } from "@/lib/medusa";
import { Listing, PageHead, sortOrder } from "@/components/ProductGrid";

type Params = Promise<{ handle: string }>;
type Search = Promise<{ page?: string; order?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const collection = await getCollection((await params).handle);
  return { title: collection?.title ?? "Koleksi" };
}

export default async function CollectionPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { handle } = await params;
  const sp = await searchParams;
  const collection = await getCollection(handle);
  if (!collection) notFound();
  const page = Math.max(1, Number(sp.page) || 1);
  const order = sortOrder(sp.order);
  const { products, count } = await listProducts({ collectionId: collection.id, page, order });
  return (
    <>
      <PageHead eyebrow="Koleksi" title={collection.title} />
      <Listing basePath={`/my/collections/${collection.handle}`} products={products} count={count} page={page} order={order} />
    </>
  );
}
