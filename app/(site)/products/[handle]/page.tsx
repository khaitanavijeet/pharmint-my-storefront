import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { formatPrice, getProduct, isQuoteOnly, listProducts, productPrice } from "@/lib/medusa";
import { addToCart } from "@/lib/cart";
import { ProductGrid } from "@/components/ProductGrid";
import { t } from "@/lib/strings";
import oldHandles from "@/lib/old-product-handles.json";
import { DoseArt, hasRealPhoto } from "@/components/DoseArt";
import { ORDERING_ENABLED } from "@/lib/config";

// The previous site used addresses like /products/product-1739201. Send those to the new address.
function newHandleFor(handle: string): string | undefined {
  const match = /^product-(\d+)$/.exec(handle);
  return match ? (oldHandles as Record<string, string>)[match[1]] : undefined;
}

type Params = Promise<{ handle: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { handle } = await params;
  if (newHandleFor(handle)) return {};
  const product = await getProduct(handle);
  if (!product) return { title: t.product.notFound };
  return {
    title: product.title,
    description: product.description ?? undefined,
    alternates: { canonical: `/products/${product.handle}` },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { handle } = await params;
  const moved = newHandleFor(handle);
  if (moved) permanentRedirect(`/products/${moved}`);
  const product = await getProduct(handle);
  if (!product) notFound();

  const quoteOnly = isQuoteOnly(product);
  const price = formatPrice(productPrice(product));
  const image = product.images?.[0]?.url ?? product.thumbnail;
  const category = product.categories?.[0];
  const related = category
    ? (await listProducts({ categoryId: category.id, limit: 5 })).products.filter((p) => p.id !== product.id).slice(0, 4)
    : [];

  return (
    <>
      <nav className="crumbs" aria-label="Laluan">
        <Link href="/store">{t.nav.store}</Link>
        {category ? <><span aria-hidden="true">/</span><Link href={`/categories/${category.handle}`}>{category.name}</Link></> : null}
        <span aria-hidden="true">/</span>
        <span className="here">{product.title}</span>
      </nav>
      <div className="product">
        {hasRealPhoto(image) ? (
          <div className="media">
            <Image src={image} alt={product.title} width={800} height={800} priority sizes="(max-width: 760px) 100vw, 560px" />
          </div>
        ) : (
          <div className="media art">
            <DoseArt title={product.title} />
          </div>
        )}

        <div>
          {product.collection ? (
            <p className="eyebrow">
              <Link href={`/collections/${product.collection.handle}`}>{product.collection.title}</Link>
            </p>
          ) : null}
          {/* The product name is the page's single H1. */}
          <h1>{product.title}</h1>
          {product.description ? <p className="muted">{product.description}</p> : null}

          <div className="buy">
            {quoteOnly ? (
              <p className="notice">{t.product.quoteOnlyNote}</p>
            ) : (
              <div className="price">
                {price || t.product.priceOnRequest} {price ? <span className="muted" style={{ fontSize: 14 }}>{t.product.each}</span> : null}
              </div>
            )}
            {!ORDERING_ENABLED && !quoteOnly && price ? <p className="muted small">{t.product.indicative}</p> : null}

            {ORDERING_ENABLED && quoteOnly ? (
              <Link className="btn" href={`/quote?product=${encodeURIComponent(product.handle)}`}>
                {t.product.requestQuote}
              </Link>
            ) : (
              <form action={addToCart}>
                <input type="hidden" name="handle" value={product.handle} />
                <label className="qty">
                  <span>{t.product.quantity}</span>
                  <input type="number" name="quantity" min={1} max={9999} defaultValue={1} />
                </label>
                <button type="submit">{ORDERING_ENABLED ? t.product.addToCart : t.product.addToQuote}</button>{" "}
                <Link className="btn secondary" href={`/quote?product=${encodeURIComponent(product.handle)}`}>
                  {t.product.requestQuote}
                </Link>
              </form>
            )}
          </div>

          <dl className="facts">
            {category ? (
              <div className="panel">
                <dt>{t.product.category}</dt>
                <dd><Link href={`/categories/${category.handle}`}>{category.name}</Link></dd>
              </div>
            ) : null}
            <div className="panel">
              <dt>Penghantaran</dt>
              <dd>Ke seluruh Malaysia. Standard 3-5 hari bekerja, Ekspres 1-2 hari bekerja.</dd>
            </div>
            <div className="panel">
              <dt>Dokumen produk</dt>
              <dd>Sijil analisis dan helaian data keselamatan tersedia atas permintaan.</dd>
            </div>
          </dl>
        </div>
      </div>

      {related.length ? (
        <section className="section">
          <h2>{t.product.related}</h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
    </>
  );
}
