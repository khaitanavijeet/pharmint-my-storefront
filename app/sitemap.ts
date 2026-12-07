import type { MetadataRoute } from "next";
import { listAllHandles, listCategories, listCollections } from "@/lib/medusa";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.SITE_URL ?? "https://pharmint.my").replace(/\/$/, "");
  const [handles, categories, collections] = await Promise.all([
    listAllHandles().catch(() => []),
    listCategories().catch(() => []),
    listCollections().catch(() => []),
  ]);
  const paths = [
    "/",
    "/store",
    "/about",
    "/contact",
    "/faq",
    ...categories.map((c) => `/categories/${c.handle}`),
    ...collections.map((c) => `/collections/${c.handle}`),
    ...handles.map((h) => `/products/${h}`),
  ];
  return paths.map((p) => ({ url: `${base}${p}` }));
}
