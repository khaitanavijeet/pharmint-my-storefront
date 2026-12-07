import type { Metadata } from "next";
import Link from "next/link";
import { getCart, removeItem, updateItem } from "@/lib/cart";
import { formatPrice } from "@/lib/medusa";
import { ORDERING_ENABLED } from "@/lib/config";
import { t } from "@/lib/strings";

const TITLE = ORDERING_ENABLED ? t.cart.title : t.cart.quoteListTitle;

export const metadata: Metadata = { title: TITLE, robots: { index: false } };

// With ordering off this page is a list for a quote request: no prices or totals are
// shown, because the final price comes back in the quote.
export default async function CartPage() {
  const cart = await getCart();
  const items = cart?.items ?? [];
  const currency = cart?.currency_code ?? "myr";
  const money = (amount: number) => formatPrice({ calculated_amount: amount, currency_code: currency });
  const subtotal = items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);

  return (
    <div className="cart">
      <h1>{TITLE}</h1>

      {!items.length ? (
        <>
          <p className="muted">{ORDERING_ENABLED ? t.cart.empty : t.cart.quoteListEmpty}</p>
          <Link className="btn" href="/store">{t.cart.continue}</Link>
        </>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>{t.cart.item}</th>
                <th>{t.cart.quantity}</th>
                {ORDERING_ENABLED ? <th className="num">{t.cart.price}</th> : null}
                {ORDERING_ENABLED ? <th className="num">{t.cart.total}</th> : null}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.product_handle ? (
                      <Link href={`/products/${item.product_handle}`}>{item.product_title ?? item.title}</Link>
                    ) : (
                      item.product_title ?? item.title
                    )}
                  </td>
                  <td>
                    <div className="row-actions">
                      <form action={updateItem} className="row-actions">
                        <input type="hidden" name="line_id" value={item.id} />
                        <input type="number" name="quantity" min={1} max={9999} defaultValue={item.quantity} aria-label={t.cart.quantity} />
                        <button type="submit" className="secondary">{t.cart.update}</button>
                      </form>
                      <form action={removeItem}>
                        <input type="hidden" name="line_id" value={item.id} />
                        <button type="submit" className="link">{t.cart.remove}</button>
                      </form>
                    </div>
                  </td>
                  {ORDERING_ENABLED ? <td className="num">{money(item.unit_price)}</td> : null}
                  {ORDERING_ENABLED ? <td className="num">{money(item.unit_price * item.quantity)}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>

          {ORDERING_ENABLED ? (
            <div className="summary">
              <span>{t.cart.subtotal}</span>
              <span>{money(subtotal)}</span>
            </div>
          ) : null}

          <p style={{ marginTop: 20 }}>
            {ORDERING_ENABLED ? (
              <>
                <Link className="btn" href="/checkout">{t.checkout.go}</Link>{" "}
                <Link className="btn secondary" href="/quote?cart=1">{t.cart.requestQuote}</Link>{" "}
              </>
            ) : (
              <>
                <Link className="btn" href="/quote?cart=1">{t.cart.quoteListCta}</Link>{" "}
              </>
            )}
            <Link className="btn secondary" href="/store">{t.cart.continue}</Link>
          </p>
        </>
      )}
    </div>
  );
}
