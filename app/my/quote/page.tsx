import type { Metadata } from "next";
import Link from "next/link";
import { getProduct } from "@/lib/medusa";
import { getCart } from "@/lib/cart";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.quote.title, robots: { index: false } };

type Search = Promise<{ product?: string; cart?: string }>;

// Interim quote request: opens the buyer's email with the details filled in.
// Replace with a form posting to the backend's /store/quotes once a signed-in
// business account flow exists (that endpoint needs an authenticated customer).
export default async function QuotePage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const to = process.env.QUOTE_EMAIL ?? "info@pharmint.my";

  let names: string[] = [];
  if (sp.product) {
    const product = await getProduct(sp.product);
    if (product) names = [product.title];
  } else if (sp.cart) {
    const cart = await getCart();
    names = (cart?.items ?? []).map((i) => `${i.product_title ?? i.title} x ${i.quantity}`);
  }
  const label = names.join("; ") || "-";
  const mailto = `mailto:${to}?subject=${encodeURIComponent(t.quote.subject(names[0] ?? t.siteName))}&body=${encodeURIComponent(t.quote.body(label))}`;

  return (
    <>
      <h1>{t.quote.title}</h1>
      <p className="muted">{t.quote.intro}</p>
      {names.length ? (
        <div className="notice">
          <strong>{t.quote.product}:</strong>
          <ul>
            {names.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <a className="btn" href={mailto}>{t.quote.emailCta}</a>{" "}
      <Link className="btn secondary" href="/my/store">{t.cart.continue}</Link>
      <p className="muted" style={{ marginTop: 16 }}>
        <a href={`mailto:${to}`}>{to}</a>
      </p>
    </>
  );
}
