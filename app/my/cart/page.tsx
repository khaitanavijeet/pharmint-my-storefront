import type { Metadata } from "next";
import Link from "next/link";
import { getCart, removeItem, updateItem } from "@/lib/cart";
import { formatPrice } from "@/lib/medusa";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.cart.title, robots: { index: false } };

export default async function CartPage() {
  const cart = await getCart();
  const items = cart?.items ?? [];
  const currency = cart?.currency_code ?? "myr";
  const money = (amount: number) => formatPrice({ calculated_amount: amount, currency_code: currency });
  const subtotal = items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);

  return (
    <div className="cart">
      <h1>{t.cart.title}</h1>

      {!items.length ? (
        <>
          <p className="muted">{t.cart.empty}</p>
          <Link className="btn" href="/my/store">{t.cart.continue}</Link>
        </>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>{t.cart.item}</th>
                <th>{t.cart.quantity}</th>
                <th className="num">{t.cart.price}</th>
                <th className="num">{t.cart.total}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.product_handle ? (
                      <Link href={`/my/products/${item.product_handle}`}>{item.product_title ?? item.title}</Link>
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
                  <td className="num">{money(item.unit_price)}</td>
                  <td className="num">{money(item.unit_price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="summary">
            <span>{t.cart.subtotal}</span>
            <span>{money(subtotal)}</span>
          </div>

          <Link className="btn" href="/my/checkout">{t.checkout.go}</Link>{" "}
          <Link className="btn secondary" href="/my/quote?cart=1">{t.cart.requestQuote}</Link>{" "}
          <Link className="btn secondary" href="/my/store">{t.cart.continue}</Link>
        </>
      )}
    </div>
  );
}
