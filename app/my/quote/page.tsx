import type { Metadata } from "next";
import Link from "next/link";
import { getProduct } from "@/lib/medusa";
import { getCart } from "@/lib/cart";
import { getCustomer } from "@/lib/auth";
import { requestQuote } from "@/lib/checkout";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.quote.title, robots: { index: false } };

type Search = Promise<{ product?: string; cart?: string; error?: string }>;

// A signed-in buyer sends the cart to the backend as a quote request. Everyone else,
// and anyone the backend refuses, gets an email with the details filled in.
export default async function QuotePage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const to = process.env.QUOTE_EMAIL ?? "info@pharmint.my";
  const customer = await getCustomer();
  const fromCart = Boolean(sp.cart) && !sp.product;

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
      {sp.error ? <p className="notice" role="alert">{t.quoteExtra.failed}</p> : null}
      {fromCart && names.length && customer && !sp.error ? (
        <form action={requestQuote} style={{ marginBottom: 12 }}>
          <button type="submit">{t.quoteExtra.send}</button>
        </form>
      ) : null}
      {fromCart && names.length && !customer ? (
        <p>
          <Link className="btn" href="/my/account?next=/my/quote?cart=1">{t.quoteExtra.signInToSend}</Link>
        </p>
      ) : null}
      <a className={fromCart && names.length && !sp.error ? "btn secondary" : "btn"} href={mailto}>{t.quote.emailCta}</a>{" "}
      <Link className="btn secondary" href="/my/store">{t.cart.continue}</Link>
      <p className="muted" style={{ marginTop: 16 }}>
        <a href={`mailto:${to}`}>{to}</a>
      </p>
    </>
  );
}
