import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Akaun", robots: { index: false } };

// Placeholder: sign-in, registration, orders and quotes are the next piece of work.
// They use the backend's customer auth and /store/quotes endpoints.
export default function AccountPage() {
  return (
    <>
      <h1>Akaun perniagaan</h1>
      <p className="muted">
        Log masuk dan pendaftaran akaun perniagaan akan tersedia tidak lama lagi. Buat masa ini, hubungi kami untuk
        membuka akaun atau meminta sebut harga.
      </p>
      <Link className="btn" href="/my/contact">Hubungi Kami</Link>{" "}
      <Link className="btn secondary" href="/my/quote">Minta Sebut Harga</Link>
    </>
  );
}
