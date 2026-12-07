import type { Metadata } from "next";
import Link from "next/link";
import { getCustomer, isApproved, login, logout, register } from "@/lib/auth";
import { BUSINESS_TYPES } from "@/lib/config";
import { listOrders, listQuotes } from "@/lib/checkout";
import { formatPrice } from "@/lib/medusa";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.nav.account, robots: { index: false } };

type Search = Promise<{ mode?: string; error?: string; next?: string; welcome?: string; quote?: string; reset?: string; pending?: string }>;

function formatDate(value?: string): string {
  if (!value) return "";
  return new Intl.DateTimeFormat("ms-MY", { dateStyle: "medium" }).format(new Date(value));
}

function status(value?: string): string {
  return value ? (t.account.statuses[value] ?? value.replace(/_/g, " ")) : "";
}

export default async function AccountPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const customer = await getCustomer();
  const a = t.account;

  if (!customer) {
    const registering = sp.mode === "register";
    const error = sp.error ? a.errors[sp.error] : "";
    return (
      <div className="form-page">
        <h1>{registering ? a.register : a.signIn}</h1>
        {error ? <p className="notice" role="alert">{error}</p> : null}
        {sp.reset ? <p className="notice">{a.resetDone}</p> : null}

        {registering ? (
          <form action={register} className="form">
            <p className="muted">{a.businessOnly}</p>
            <label>{a.company}<input name="company_name" required maxLength={120} autoComplete="organization" /></label>
            <label>{a.regNo}<input name="business_reg_no" required maxLength={40} /></label>
            <label>
              {a.businessType}
              <select name="business_type" required defaultValue="">
                <option value="" disabled>-</option>
                {BUSINESS_TYPES.map((b) => (
                  <option key={b.value} value={b.value}>{b.label}</option>
                ))}
              </select>
            </label>
            <label>{a.firstName}<input name="first_name" required maxLength={80} autoComplete="given-name" /></label>
            <label>{a.lastName}<input name="last_name" maxLength={80} autoComplete="family-name" /></label>
            <label>{a.phone}<input name="phone" type="tel" maxLength={40} autoComplete="tel" /></label>
            <label>{a.email}<input name="email" type="email" required autoComplete="email" /></label>
            <label>
              {a.password}
              <input name="password" type="password" required minLength={8} autoComplete="new-password" />
              <span className="muted">{a.passwordHint}</span>
            </label>
            <button type="submit">{a.register}</button>
            <p className="muted">{a.haveAccount} <Link href="/account">{a.signIn}</Link></p>
          </form>
        ) : (
          <form action={login} className="form">
            <input type="hidden" name="next" value={sp.next ?? ""} />
            <label>{a.email}<input name="email" type="email" required autoComplete="email" /></label>
            <label>{a.password}<input name="password" type="password" required autoComplete="current-password" /></label>
            <button type="submit">{a.signIn}</button>
            <p className="muted"><Link href="/account/reset">{a.forgot}</Link></p>
            <p className="muted">{a.noAccount} <Link href="/account?mode=register">{a.register}</Link></p>
          </form>
        )}
      </div>
    );
  }

  const [orders, quotes, approved] = await Promise.all([listOrders(), listQuotes(), isApproved(customer)]);
  const meta = (customer.metadata ?? {}) as Record<string, unknown>;
  const businessType = BUSINESS_TYPES.find((b) => b.value === meta.business_type)?.label;

  return (
    <>
      <h1>{a.title}</h1>
      {sp.welcome ? <p className="notice">{a.welcome}</p> : null}
      {!approved ? <p className="notice" role="status">{a.pending}</p> : null}
      {sp.quote === "sent" ? <p className="notice">{a.quoteSent}</p> : null}

      <section className="section">
        <h2>{a.details}</h2>
        <p>
          {customer.company_name ? <><strong>{customer.company_name}</strong><br /></> : null}
          {[customer.first_name, customer.last_name].filter(Boolean).join(" ")}<br />
          {customer.email}
          {customer.phone ? <><br />{customer.phone}</> : null}
          {meta.business_reg_no ? <><br />{a.regNo}: {String(meta.business_reg_no)}</> : null}
          {businessType ? <><br />{a.businessType}: {businessType}</> : null}
          {approved ? <><br /><span className="accent">{a.approved}</span></> : null}
        </p>
        <form action={logout}>
          <button type="submit" className="secondary">{a.signOut}</button>
        </form>
      </section>

      <section className="section cart">
        <h2>{a.orders}</h2>
        {!orders.length ? (
          <p className="muted">{a.noOrders}</p>
        ) : (
          <table>
            <thead>
              <tr><th>{a.order}</th><th>{a.date}</th><th>{a.status}</th><th className="num">{a.total}</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/order/${o.id}`}>#{o.display_id ?? o.id.slice(-6)}</Link></td>
                  <td>{formatDate(o.created_at)}</td>
                  <td>{status(o.fulfillment_status ?? o.status)}</td>
                  <td className="num">{formatPrice({ calculated_amount: o.total ?? 0, currency_code: o.currency_code })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="section cart">
        <h2>{a.quotes}</h2>
        {!quotes.length ? (
          <p className="muted">{a.noQuotes}</p>
        ) : (
          <table>
            <thead>
              <tr><th>{a.quotes}</th><th>{a.date}</th><th>{a.status}</th></tr>
            </thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q.id}>
                  <td>#{q.draft_order?.display_id ?? q.id.slice(-6)}</td>
                  <td>{formatDate(q.created_at)}</td>
                  <td>{status(q.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
