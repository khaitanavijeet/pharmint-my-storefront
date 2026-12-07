import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Hubungi Kami" };

export default function ContactPage() {
  return (
    <>
      <p className="eyebrow">Hubungi</p>
      <h1>Berbincang dengan pasukan Pharmint</h1>
      <p className="muted">
        Ada soalan tentang produk, pesanan pukal, atau akaun anda? Hubungi kami menggunakan butiran di bawah.
      </p>

      <section className="section">
        <h2>E-mel</h2>
        <p>Untuk pesanan, sebut harga, dan pertanyaan pembekal.</p>
        <p><a href="mailto:info@pharmint.my">info@pharmint.my</a></p>
      </section>

      <section className="section">
        <h2>Lokasi</h2>
        <p>Kuala Lumpur, Malaysia</p>
      </section>

      <section className="section">
        <h2>Penghantaran</h2>
        <ul>
          <li>Penghantaran ke seluruh Malaysia</li>
          <li>Penghantaran Standard (3-5 hari bekerja)</li>
          <li>Penghantaran Ekspres (1-2 hari bekerja)</li>
        </ul>
      </section>

      <section className="section">
        <h2>Perlukan harga pukal?</h2>
        <p>Tambah produk ke troli anda dan minta sebut harga.</p>
        <Link className="btn" href="/my/quote">Minta Sebut Harga</Link>{" "}
        <Link className="btn secondary" href="/my/faq">Soalan Lazim</Link>
      </section>
    </>
  );
}
