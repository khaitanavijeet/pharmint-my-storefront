import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset, resetPassword } from "@/lib/auth";
import { t } from "@/lib/strings";

export const metadata: Metadata = { title: t.account.resetTitle, robots: { index: false } };

type Search = Promise<{ token?: string; email?: string; sent?: string; error?: string }>;

// Two uses: without a token it asks for the account email; with the token from the
// emailed link it sets the new password. The email itself is sent by the backend.
export default async function ResetPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const a = t.account;

  return (
    <div className="form-page">
      <h1>{a.resetTitle}</h1>
      {sp.sent ? <p className="notice">{a.resetSent}</p> : null}
      {sp.error === "password" ? <p className="notice" role="alert">{a.errors.password}</p> : null}
      {sp.error === "reset" ? <p className="notice" role="alert">{a.resetFailed}</p> : null}

      {sp.token ? (
        <form action={resetPassword} className="form">
          <input type="hidden" name="token" value={sp.token} />
          <input type="hidden" name="email" value={sp.email ?? ""} />
          <label>
            {a.newPassword}
            <input name="password" type="password" required minLength={8} autoComplete="new-password" />
            <span className="muted">{a.passwordHint}</span>
          </label>
          <button type="submit">{a.resetSave}</button>
        </form>
      ) : (
        <form action={requestPasswordReset} className="form">
          <p className="muted">{a.resetIntro}</p>
          <label>{a.email}<input name="email" type="email" required autoComplete="email" /></label>
          <button type="submit">{a.resetSend}</button>
        </form>
      )}
      <p className="muted" style={{ marginTop: 16 }}><Link href="/my/account">{a.signIn}</Link></p>
    </div>
  );
}
