import Link from "next/link";
import { listCategories, listCollections } from "@/lib/medusa";
import { cartCount } from "@/lib/cart";
import { t } from "@/lib/strings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [categories, collections, count] = await Promise.all([
    listCategories().catch(() => []),
    listCollections().catch(() => []),
    cartCount().catch(() => 0),
  ]);

  return (
    <>
      <header className="header">
        <div className="wrap">
          {/* The logo is a link, not a heading: each page supplies its own single H1. */}
          <Link href="/my" className="brand">
            {t.siteName}
            <span>{t.siteSuffix}</span>
          </Link>
          <nav className="nav" aria-label="Utama">
            <Link href="/my/store">{t.nav.store}</Link>
            <Link href="/my/about">{t.nav.about}</Link>
            <Link href="/my/faq">{t.nav.faq}</Link>
            <Link href="/my/contact">{t.nav.contact}</Link>
          </nav>
          <div className="header-right">
            <form className="search" action="/my/search" role="search">
              <input type="search" name="q" placeholder={t.nav.searchPlaceholder} aria-label={t.nav.search} />
              <button type="submit">{t.nav.search}</button>
            </form>
            <Link href="/my/account">{t.nav.account}</Link>
            <Link href="/my/cart">
              {t.nav.cart} ({count})
            </Link>
          </div>
        </div>
      </header>

      <main>
        <div className="wrap">{children}</div>
      </main>

      <footer className="footer">
        <div className="wrap">
          <div className="cols">
            <div>
              <div className="label">{t.footer.categories}</div>
              <ul>
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/my/categories/${c.handle}`}>{c.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="label">{t.footer.collections}</div>
              <ul>
                {collections.map((c) => (
                  <li key={c.id}>
                    <Link href={`/my/collections/${c.handle}`}>{c.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="label">{t.footer.company}</div>
              <ul>
                <li><Link href="/my/about">{t.nav.about}</Link></li>
                <li><Link href="/my/contact">{t.nav.contact}</Link></li>
                <li><Link href="/my/faq">{t.nav.faq}</Link></li>
                <li><a href="mailto:info@pharmint.my">info@pharmint.my</a></li>
              </ul>
            </div>
          </div>
          <p className="legal">
            © {new Date().getFullYear()} {t.siteName}. {t.footer.rights}
          </p>
        </div>
      </footer>
    </>
  );
}
