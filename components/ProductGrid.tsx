import Image from "next/image";
import Link from "next/link";
import { formatPrice, isQuoteOnly, productPrice, PAGE_SIZE, type Category, type Product } from "@/lib/medusa";
import { t } from "@/lib/strings";
import { DoseArt, hasRealPhoto } from "@/components/DoseArt";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const quoteOnly = isQuoteOnly(product);
  const price = formatPrice(productPrice(product));
  return (
    <Link href={`/my/products/${product.handle}`} className="card">
      {hasRealPhoto(product.thumbnail) ? (
        <div className="thumb">
          <Image
            src={product.thumbnail}
            alt={product.title}
            width={400}
            height={300}
            sizes="(max-width: 760px) 50vw, 260px"
            priority={priority}
          />
        </div>
      ) : (
        <div className="thumb art">
          <DoseArt title={product.title} />
        </div>
      )}
      <div className="body">
        {product.categories?.[0] ? <div className="kicker">{product.categories[0].name}</div> : null}
        <div className="title">{product.title}</div>
        <div className="foot">
          {quoteOnly ? (
            <span className="quote">{t.product.requestQuote}</span>
          ) : (
            <span className="price">{price || t.product.priceOnRequest}</span>
          )}
          <span className="arrow" aria-hidden="true">→</span>
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) return <p className="muted">{t.listing.empty}</p>;
  return (
    <ul className="grid">
      {products.map((p, i) => (
        <li key={p.id}>
          {/* The first row loads eagerly so the top of the page is never blank. */}
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}

const SORTS: { value: string; label: string }[] = [
  { value: "-created_at", label: t.listing.latest },
  { value: "title", label: t.listing.nameAZ },
  { value: "-title", label: t.listing.nameZA },
];

export function sortOrder(value: string | undefined): string {
  return SORTS.some((s) => s.value === value) ? (value as string) : "-created_at";
}

function href(basePath: string, params: Record<string, string | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  const s = sp.toString();
  return s ? `${basePath}?${s}` : basePath;
}

export function Listing({
  basePath,
  products,
  count,
  page,
  order,
  q,
}: {
  basePath: string;
  products: Product[];
  count: number;
  page: number;
  order: string;
  q?: string;
}) {
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  return (
    <>
      <div className="toolbar">
        <span className="muted">{q ? t.listing.found(count, q) : t.listing.productCount(count)}</span>
        <div className="chips" aria-label={t.listing.sortBy}>
          <span className="muted" style={{ alignSelf: "center" }}>{t.listing.sortBy}:</span>
          {SORTS.map((s) => (
            <Link
              key={s.value}
              href={href(basePath, { q, order: s.value === "-created_at" ? undefined : s.value })}
              className={`chip${s.value === order ? " active" : ""}`}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      <ProductGrid products={products} />

      {pages > 1 ? (
        <nav className="pager" aria-label="Halaman">
          {page > 1 ? (
            <Link className="btn secondary" href={href(basePath, { q, order: order === "-created_at" ? undefined : order, page: page > 2 ? String(page - 1) : undefined })}>
              {t.listing.previous}
            </Link>
          ) : null}
          <span className="muted">{t.listing.page(page, pages)}</span>
          {page < pages ? (
            <Link className="btn secondary" href={href(basePath, { q, order: order === "-created_at" ? undefined : order, page: String(page + 1) })}>
              {t.listing.next}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}

export function CategoryChips({ categories, active }: { categories: Category[]; active?: string }) {
  return (
    <nav className="chips cat-chips" aria-label={t.home.categories}>
      <Link href="/my/store" className={`chip${active ? "" : " active"}`}>{t.listing.allProducts}</Link>
      {categories.map((c) => (
        <Link key={c.id} href={`/my/categories/${c.handle}`} className={`chip${c.handle === active ? " active" : ""}`}>
          {c.name}
        </Link>
      ))}
    </nav>
  );
}

export function PageHead({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) {
  return (
    <header className="page-head">
      {eyebrow ? <p className="eyebrow line">{eyebrow}</p> : null}
      <h1>{title}</h1>
      {sub ? <p className="muted">{sub}</p> : null}
    </header>
  );
}
