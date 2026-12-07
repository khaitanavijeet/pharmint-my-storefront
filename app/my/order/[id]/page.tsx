import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/checkout";
import { formatPrice } from "@/lib/medusa";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.account.order, robots: { index: false } };

type Params = Promise<{ id: string }>;
type Search = Promise<{ placed?: string }>;

export default async function OrderPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { id } = await params;
  const sp = await searchParams;
  const order = await getOrder(id);
  if (!order) notFound();

  const c = t.checkout;
  const money = (amount?: number) => formatPrice({ calculated_amount: amount ?? 0, currency_code: order.currency_code });

  return (
    <div className="cart">
      <h1>{t.account.order} #{order.display_id ?? order.id.slice(-6)}</h1>
      {sp.placed ? <p className="notice">{c.placed} {c.paymentNote}</p> : null}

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
          {(order.items ?? []).map((i) => (
            <tr key={i.id}>
              <td>{i.product_title ?? i.title}</td>
              <td>{i.quantity}</td>
              <td className="num">{money(i.unit_price)}</td>
              <td className="num">{money(i.unit_price * i.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="totals">
        <div><span>{t.cart.subtotal}</span><span>{money(order.item_subtotal)}</span></div>
        <div><span>{c.shipping}</span><span>{money(order.shipping_subtotal ?? order.shipping_total)}</span></div>
        <div><span>{c.tax}</span><span>{money(order.tax_total)}</span></div>
        <div className="grand"><span>{t.cart.total}</span><span>{money(order.total)}</span></div>
      </div>

      <Link className="btn secondary" href="/my/account">{c.backToAccount}</Link>
    </div>
  );
}
