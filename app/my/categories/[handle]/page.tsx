import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory, listCategories, listProducts } from "@/lib/medusa";
import { CategoryChips, Listing, PageHead, sortOrder } from "@/components/ProductGrid";
import { t } from "@/lib/strings";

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
  const [{ products, count }, categories] = await Promise.all([
    listProducts({ categoryId: category.id, page, order }),
    listCategories(),
  ]);
  return (
    <>
      <PageHead eyebrow={t.home.categories} title={category.name} />
      <CategoryChips categories={categories} active={category.handle} />
      <Listing basePath={`/my/categories/${category.handle}`} products={products} count={count} page={page} order={order} />
    </>
  );
}
