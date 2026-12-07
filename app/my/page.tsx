import Image from "next/image";
import Link from "next/link";
import { formatPrice, getCollection, isQuoteOnly, listCategories, listProducts, productPrice } from "@/lib/medusa";
import { ProductGrid } from "@/components/ProductGrid";
import { t } from "@/lib/strings";
import { DoseArt, hasRealPhoto } from "@/components/DoseArt";

const DOSE_FORMS: { label: string; q: string }[] = [
  { label: "Tablet", q: "tablet" },
  { label: "Sirap", q: "syrup" },
  { label: "Serbuk", q: "powder" },
  { label: "Kapsul", q: "capsule" },
  { label: "Ampaian", q: "suspension" },
  { label: "Krim", q: "cream" },
];

const REASONS: { title: string; text: string }[] = [
  { title: "Pembekal Disahkan", text: "Kami bekerjasama dengan pengilang yang diperakui GMP dan menyemak dokumentasi kawal selia mereka sebelum produk mereka disenaraikan." },
  { title: "Sebut Harga Tersuai", text: "Minta sebut harga yang disesuaikan untuk pesanan pukal, kemudian ikuti statusnya daripada akaun anda." },
  { title: "Dokumen Produk", text: "Sijil analisis dan helaian data keselamatan tersedia atas permintaan bagi produk yang disenaraikan." },
  { title: "Penjejakan Pesanan", text: "Lihat status dan butiran setiap pesanan daripada akaun anda, daripada pesanan dibuat hingga penghantaran." },
];

const STEPS: { title: string; text: string }[] = [
  { title: "Buat akaun perniagaan", text: "Daftarkan farmasi, hospital, klinik, atau perniagaan pengedaran anda untuk membuat pesanan dan mengurus sebut harga di satu tempat." },
  { title: "Cari produk atau minta sebut harga", text: "Layari katalog mengikut kategori atau cari mengikut nama. Untuk kuantiti pukal, tambah item ke troli dan minta sebut harga." },
  { title: "Pesan dan jejak penghantaran", text: "Sahkan pesanan anda semasa pembayaran dan ikuti statusnya daripada akaun anda sehingga ia sampai kepada anda." },
];

export default async function HomePage() {
  const [categories, bestSellers, all] = await Promise.all([
    listCategories(),
    getCollection("best-sellers"),
    listProducts({ limit: 1 }),
  ]);
  const best = bestSellers
    ? await listProducts({ collectionId: bestSellers.id, limit: 8 })
    : { products: [], count: 0 };
  // Prefer a best seller that has its own photo and a visible price.
  const featured =
    best.products.find((p) => !isQuoteOnly(p) && hasRealPhoto(p.thumbnail)) ??
    best.products.find((p) => hasRealPhoto(p.thumbnail)) ??
    best.products[0];
  const featuredPrice = featured ? formatPrice(productPrice(featured)) : "";

  return (
    <>
      <section className="hero2">
        <div>
          <p className="eyebrow line">{t.home.eyebrow}</p>
          <h1>
            Rakan farmaseutikal dipercayai anda <span className="accent">di Malaysia</span>
          </h1>
          <p className="muted lead">{t.siteDescription}</p>
          <div className="actions">
            <Link className="btn" href="/my/store">{t.home.viewProducts}</Link>
            <Link className="btn secondary" href="/my/account?mode=register">{t.home.createAccount}</Link>
          </div>
          <dl className="stats">
            <div><dd>{all.count}</dd><dt>produk disenaraikan</dt></div>
            <div><dd>{categories.length}</dd><dt>kategori</dt></div>
            <div><dd>{best.count}</dd><dt>produk terlaris</dt></div>
          </dl>
        </div>

        <div className="hero-cards">
          {featured ? (
            <Link href={`/my/products/${featured.handle}`} className="panel feature">
              {hasRealPhoto(featured.thumbnail) ? (
                <Image src={featured.thumbnail} alt="" width={160} height={160} priority sizes="120px" />
              ) : (
                <DoseArt title={featured.title} compact />
              )}
              <div>
                <p className="eyebrow">Terlaris</p>
                <p className="strong">{featured.title}</p>
                <p>{isQuoteOnly(featured) ? t.product.requestQuote : featuredPrice}</p>
              </div>
            </Link>
          ) : null}
          <div className="panel-row">
            <div className="panel">
              <p className="strong">Dokumen atas permintaan</p>
              <p className="muted small">Sijil analisis dan helaian data keselamatan untuk produk yang disenaraikan.</p>
            </div>
            <div className="panel">
              <p className="strong">Sebut harga pukal</p>
              <p className="muted small">Harga yang disesuaikan untuk farmasi, hospital, klinik, dan pengedar.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="panel search-panel">
        <form className="search wide" action="/my/search" role="search">
          <input type="search" name="q" placeholder="Cari mengikut nama produk atau molekul" aria-label={t.nav.search} />
          <button type="submit">{t.nav.search}</button>
        </form>
        <div className="chips">
          <span className="muted small" style={{ alignSelf: "center" }}>Bentuk dos</span>
          {DOSE_FORMS.map((d) => (
            <Link key={d.q} className="chip" href={`/my/search?q=${d.q}`}>{d.label}</Link>
          ))}
        </div>
        <div className="chips">
          <span className="muted small" style={{ alignSelf: "center" }}>{t.home.categories}</span>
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

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Mengapa Perniagaan Kesihatan Memilih Pharmint</h2>
            <p className="muted">Katalog, sebut harga, pesanan, dan sejarah pesanan dalam satu akaun</p>
          </div>
          <Link href="/my/about">Tentang Pharmint</Link>
        </div>
        <div className="tiles">
          {REASONS.map((r) => (
            <div key={r.title} className="panel">
              <h3>{r.title}</h3>
              <p className="muted small">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Cara Pharmint Berfungsi</h2>
        <p className="muted">Daripada carian pertama hingga penghantaran dalam tiga langkah</p>
        <ol className="tiles steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="panel">
              <span className="num" aria-hidden="true">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p className="muted small">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel cta">
        <div>
          <h2>Bersedia untuk memperkemas perolehan farmaseutikal anda?</h2>
          <p className="muted">Buat akaun perniagaan percuma untuk membuat pesanan dan meminta sebut harga tersuai.</p>
        </div>
        <div className="actions">
          <Link className="btn" href="/my/account?mode=register">Mula Sekarang</Link>
          <Link className="btn secondary" href="/my/store">{t.home.viewProducts}</Link>
        </div>
      </section>
    </>
  );
}
