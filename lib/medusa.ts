// Server-side client for the Medusa Store API. Never import this from a client component.

const BACKEND = process.env.MEDUSA_BACKEND_URL ?? "https://api.pharmint.my";
const KEY = process.env.MEDUSA_PUBLISHABLE_KEY ?? "";
export const REGION_ID = process.env.MEDUSA_REGION_ID ?? "";

export const QUOTE_ONLY_TAG = "quote-only";
export const PAGE_SIZE = 24;

const PRODUCT_FIELDS =
  "id,title,handle,subtitle,description,thumbnail,created_at,*images,*tags,*categories,*collection,*variants.calculated_price";

export type Price = { calculated_amount: number; currency_code: string } | null;
export type Variant = { id: string; title: string; calculated_price?: Price };
export type Product = {
  id: string;
  title: string;
  handle: string;
  subtitle: string | null;
  description: string | null;
  thumbnail: string | null;
  created_at?: string;
  images?: { url: string }[];
  tags?: { value: string }[];
  categories?: { id: string; name: string; handle: string }[];
  collection?: { id: string; title: string; handle: string } | null;
  variants?: Variant[];
};
export type Category = { id: string; name: string; handle: string; description?: string };
export type Collection = { id: string; title: string; handle: string };

type FetchOptions = { method?: string; body?: unknown; revalidate?: number | false; cache?: RequestCache; token?: string; timeoutMs?: number };

export class MedusaError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function medusa<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const init: RequestInit & { next?: { revalidate?: number | false } } = {
    method: opts.method ?? "GET",
    headers: {
      "x-publishable-api-key": KEY,
      "Content-Type": "application/json",
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
  };
  if (opts.body !== undefined) init.body = JSON.stringify(opts.body);
  // Anything sent with a customer token is personal: never cache it.
  if (opts.token) init.cache = "no-store";
  else if (opts.cache) init.cache = opts.cache;
  else init.next = { revalidate: opts.revalidate ?? 60 };

  // Never let a slow backend call hold a page or a form open indefinitely.
  init.signal = AbortSignal.timeout(opts.timeoutMs ?? 20000);
  const res = await fetch(`${BACKEND}${path}`, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new MedusaError(res.status, `Medusa ${init.method} ${path} failed: ${res.status} ${text.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

function qs(params: Record<string, string | number | undefined | string[]>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "") continue;
    if (Array.isArray(v)) v.forEach((x) => sp.append(`${k}[]`, x));
    else sp.set(k, String(v));
  }
  return sp.toString();
}

export type ProductQuery = {
  page?: number;
  q?: string;
  categoryId?: string;
  collectionId?: string;
  order?: string;
  limit?: number;
};

// How this backend's product list behaves (checked against api.pharmint.my, December 2026):
// - GET /store/products honours filters (q, handle, id, category_id, collection_id, created_at)
//   but ignores limit, offset, order and fields. It always returns the first 50 matches,
//   without prices or categories.
// - GET /store/products/:id honours fields and returns the price and categories.
// So a listing reads every match by splitting the creation-date range until each slice
// holds 50 or fewer, sorts and pages here, then fetches full details for the visible page only.

type ListResponse = { products: Product[]; count?: number };
type Filter = Record<string, string | number | undefined | string[]>;

async function listSlice(filter: Filter, from: string, to: string, depth = 0): Promise<Product[]> {
  const search = qs({
    ...filter,
    region_id: REGION_ID,
    "created_at[$gte]": from || undefined,
    "created_at[$lt]": to || undefined,
  });
  const { products, count } = await medusa<ListResponse>(`/store/products?${search}`, { revalidate: 300 });
  if ((count ?? products.length) <= products.length || depth > 40) return products;

  const stamps = [...new Set(products.map((p) => p.created_at ?? ""))].filter(Boolean).sort();
  if (!stamps.length) return products;
  if (stamps.length === 1) {
    const at = stamps[0];
    const next = new Date(new Date(at).getTime() + 1).toISOString();
    if (from === at && to === next) {
      console.warn(`More than ${products.length} products share the creation time ${at}; some are not listed.`);
      return products;
    }
    const parts = await Promise.all([
      listSlice(filter, from, at, depth + 1),
      listSlice(filter, at, next, depth + 1),
      listSlice(filter, next, to, depth + 1),
    ]);
    return parts.flat();
  }
  const pivot = stamps[Math.ceil(stamps.length / 2)] ?? stamps[1];
  const parts = await Promise.all([listSlice(filter, from, pivot, depth + 1), listSlice(filter, pivot, to, depth + 1)]);
  return parts.flat();
}

async function listAll(filter: Filter): Promise<Product[]> {
  const seen = new Map<string, Product>();
  for (const p of await listSlice(filter, "", "")) seen.set(p.id, p);
  return [...seen.values()];
}

function sortProducts(products: Product[], order: string): Product[] {
  const byTitle = (a: Product, b: Product) => a.title.localeCompare(b.title, "ms", { sensitivity: "base" });
  if (order === "title") return products.sort(byTitle);
  if (order === "-title") return products.sort((a, b) => byTitle(b, a));
  // Newest first; the id breaks ties because imported products share creation times.
  return products.sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? "") || a.id.localeCompare(b.id));
}

async function getProductById(id: string): Promise<Product | null> {
  try {
    const search = qs({ region_id: REGION_ID, fields: PRODUCT_FIELDS });
    const { product } = await medusa<{ product: Product }>(`/store/products/${id}?${search}`);
    return product ?? null;
  } catch {
    return null;
  }
}

export async function listProducts(query: ProductQuery = {}): Promise<{ products: Product[]; count: number }> {
  const limit = query.limit ?? PAGE_SIZE;
  const page = Math.max(1, query.page ?? 1);
  const all = sortProducts(
    await listAll({
      q: query.q,
      category_id: query.categoryId ? [query.categoryId] : undefined,
      collection_id: query.collectionId ? [query.collectionId] : undefined,
    }),
    query.order ?? "-created_at"
  );
  const visible = all.slice((page - 1) * limit, page * limit);
  // The list has no prices, so fetch the visible products one by one (cached for a minute).
  const detailed = await Promise.all(visible.map(async (p) => (await getProductById(p.id)) ?? p));
  return { products: detailed, count: all.length };
}

export async function getProduct(handle: string): Promise<Product | null> {
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(handle)) return null;
  const search = qs({ handle, region_id: REGION_ID });
  const { products } = await medusa<ListResponse>(`/store/products?${search}`);
  const match = products.find((p) => p.handle === handle);
  return match ? getProductById(match.id) : null;
}

export async function listCategories(): Promise<Category[]> {
  const { product_categories } = await medusa<{ product_categories: Category[] }>(
    `/store/product-categories?${qs({ limit: 100, fields: "id,name,handle,description" })}`,
    { revalidate: 300 }
  );
  return product_categories.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCategory(handle: string): Promise<Category | null> {
  const { product_categories } = await medusa<{ product_categories: Category[] }>(
    `/store/product-categories?${qs({ handle, limit: 1, fields: "id,name,handle,description" })}`,
    { revalidate: 300 }
  );
  return product_categories[0] ?? null;
}

export async function listCollections(): Promise<Collection[]> {
  const { collections } = await medusa<{ collections: Collection[] }>(
    `/store/collections?${qs({ limit: 100 })}`,
    { revalidate: 300 }
  );
  return collections;
}

export async function getCollection(handle: string): Promise<Collection | null> {
  const { collections } = await medusa<{ collections: Collection[] }>(
    `/store/collections?${qs({ handle, limit: 1 })}`,
    { revalidate: 300 }
  );
  return collections[0] ?? null;
}

export function isQuoteOnly(product: Product): boolean {
  return (product.tags ?? []).some((t) => t.value === QUOTE_ONLY_TAG);
}

export function productPrice(product: Product): Price {
  return product.variants?.[0]?.calculated_price ?? null;
}

export function formatPrice(price: Price): string {
  if (!price || price.calculated_amount == null) return "";
  return new Intl.NumberFormat("ms-MY", {
    style: "currency",
    currency: (price.currency_code || "myr").toUpperCase(),
    currencyDisplay: "code",
  }).format(price.calculated_amount);
}

// Every product address, without prices: used by the sitemap.
export async function listAllHandles(): Promise<string[]> {
  return (await listAll({})).map((p) => p.handle);
}
