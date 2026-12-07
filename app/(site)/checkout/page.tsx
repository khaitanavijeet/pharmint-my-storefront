import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCart } from "@/lib/cart";
import { getCustomer } from "@/lib/auth";
import { listShippingOptions, placeOrder } from "@/lib/checkout";
import { formatPrice, getProduct, isQuoteOnly } from "@/lib/medusa";
import { t } from "@/lib/strings";
import { ORDERING_ENABLED } from "@/lib/config";

export const metadata: Metadata = { title: t.checkout.title, robots: { index: false } };

type Search = Promise<{ error?: string }>;

export default async function CheckoutPage({ searchParams }: { searchParams: Search }) {
  if (!ORDERING_ENABLED) redirect("/quote?cart=1");
  const sp = await searchParams;
  const [customer, cart] = await Promise.all([getCustomer(), getCart()]);
  const items = cart?.items ?? [];
  if (!cart || !items.length) redirect("/cart");
  if (!customer) redirect("/account?next=/checkout");

  const c = t.checkout;
  const a = t.account;
  const products = await Promise.all(items.map((i) => (i.product_handle ? getProduct(i.product_handle) : null)));
  const hasQuoteOnly = products.some((p) => p && isQuoteOnly(p));
  const options = await listShippingOptions(cart.id);
  const money = (amount: number) => formatPrice({ calculated_amount: amount, currency_code: cart.currency_code });
  const subtotal = items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);
  const optionPrice = (o: (typeof options)[number]) => o.calculated_price?.calculated_amount ?? o.amount ?? 0;
  const error = sp.error ? c.errors[sp.error] : "";

  if (hasQuoteOnly) {
    return (
      <>
        <h1>{c.title}</h1>
        <p className="notice">{c.quoteOnlyNote}</p>
        <Link className="btn" href="/quote?cart=1">{t.cart.requestQuote}</Link>
      </>
    );
  }

  return (
    <>
      <h1>{c.title}</h1>
      {error ? <p className="notice" role="alert">{error}</p> : null}

      <div className="product">
        <form action={placeOrder} className="form">
          <h2>{c.shippingAddress}</h2>
          <label>{a.company}<input name="company" maxLength={120} defaultValue={customer.company_name ?? ""} autoComplete="organization" /></label>
          <label>{a.firstName}<input name="first_name" required maxLength={80} defaultValue={customer.first_name ?? ""} autoComplete="given-name" /></label>
          <label>{a.lastName}<input name="last_name" maxLength={80} defaultValue={customer.last_name ?? ""} autoComplete="family-name" /></label>
          <label>{c.address1}<input name="address_1" required maxLength={200} autoComplete="address-line1" /></label>
          <label>{c.address2}<input name="address_2" maxLength={200} autoComplete="address-line2" /></label>
          <label>{c.city}<input name="city" required maxLength={80} autoComplete="address-level2" /></label>
          <label>{c.province}<input name="province" maxLength={80} autoComplete="address-level1" /></label>
          <label>{c.postalCode}<input name="postal_code" required maxLength={20} autoComplete="postal-code" /></label>
          <label>{a.phone}<input name="phone" type="tel" required maxLength={40} defaultValue={customer.phone ?? ""} autoComplete="tel" /></label>
          <p className="muted">{c.country}</p>

          <h2>{c.shippingMethod}</h2>
          {!options.length ? (
            <p className="notice">{c.noShipping}</p>
          ) : (
            options.map((o, i) => (
              <label key={o.id} className="radio">
                <input type="radio" name="shipping_option" value={o.id} defaultChecked={i === 0} required />
                <span>{o.name} ({money(optionPrice(o))})</span>
              </label>
            ))
          )}

          <p className="notice">{c.paymentNote}</p>
          <button type="submit" disabled={!options.length}>{c.place}</button>
        </form>

        <div className="cart">
          <h2>{c.summary}</h2>
          <table>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td>{i.product_title ?? i.title} × {i.quantity}</td>
                  <td className="num">{money(i.unit_price * i.quantity)}</td>
                </tr>
              ))}
              <tr>
                <td><strong>{t.cart.subtotal}</strong></td>
                <td className="num"><strong>{money(subtotal)}</strong></td>
              </tr>
            </tbody>
          </table>
          <p className="muted">{c.shipping} + {c.tax}: dikira semasa pesanan dibuat.</p>
        </div>
      </div>
    </>
  );
}
