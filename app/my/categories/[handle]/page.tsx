import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory, listProducts } from "@/lib/medusa";
import { Listing, sortOrder } from "@/components/ProductGrid";

type Params = Promise<{ handle: string }>;
type Search = Promise<{ page?: string; order?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const category = await getCategory((await params).handle);
  // Only the category name: the layout appends "| Pharmint" once.
  return { title: category?.name ?? "Kategori" };
}

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { handle } = await params;
  const sp = await searchParams;
  const category = await getCategory(handle);
  if (!category) notFound();
  const page = Math.max(1, Number(sp.page) || 1);
  const order = sortOrder(sp.order);
  const { products, count } = await listProducts({ categoryId: category.id, page, order });
  return (
    <>
      <h1>{category.name}</h1>
      <Listing basePath={`/my/categories/${category.handle}`} products={products} count={count} page={page} order={order} />
    </>
  );
}
