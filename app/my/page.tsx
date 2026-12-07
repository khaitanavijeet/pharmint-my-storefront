import Link from "next/link";
import { getCollection, listCategories, listProducts } from "@/lib/medusa";
import { ProductGrid } from "@/components/ProductGrid";
import { t } from "@/lib/strings";

export default async function HomePage() {
  const [categories, bestSellers] = await Promise.all([listCategories(), getCollection("best-sellers")]);
  const best = bestSellers
    ? await listProducts({ collectionId: bestSellers.id, limit: 8 })
    : { products: [], count: 0 };

  return (
    <>
      <section className="hero">
        <p className="eyebrow">{t.home.eyebrow}</p>
        <h1>{t.home.heading}</h1>
        <p className="muted">{t.siteDescription}</p>
        <div className="actions">
          <Link className="btn" href="/my/store">{t.home.viewProducts}</Link>
          <Link className="btn secondary" href="/my/account">{t.home.createAccount}</Link>
        </div>
      </section>

      <section className="section">
        <h2>{t.home.categories}</h2>
        <div className="chips">
          {categories.map((c) => (
            <Link key={c.id} className="chip" href={`/my/categories/${c.handle}`}>{c.name}</Link>
          ))}
        </div>
      </section>

      {best.products.length ? (
        <section className="section">
          <div className="section-head">
            <div>
              <h2>{t.home.bestSellers}</h2>
              <p className="muted">{t.home.bestSellersSub}</p>
            </div>
            <Link href="/my/collections/best-sellers">{t.home.viewAll} ({best.count})</Link>
          </div>
          <ProductGrid products={best.products} />
        </section>
      ) : null}
    </>
  );
}
