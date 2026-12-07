import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Soalan Lazim" };

const FAQ: { q: string; a: string }[] = [
  {
    q: "Siapa yang boleh membuat pesanan di Pharmint?",
    a: "Pharmint dibina untuk perniagaan kesihatan seperti farmasi, hospital, klinik, dan pengedar.",
  },
  {
    q: "Bagaimana saya meminta sebut harga untuk pesanan pukal?",
    a: "Tambah produk dan kuantiti yang anda perlukan ke troli, kemudian pilih Minta Sebut Harga di halaman troli. Pasukan kami akan membalas dengan sebut harga.",
  },
  {
    q: "Bagaimana pembekal disahkan?",
    a: "Kami bekerjasama dengan pengilang yang diperakui GMP dan menyemak dokumentasi kawal selia mereka sebelum produk mereka disenaraikan.",
  },
  {
    q: "Apakah pilihan penghantaran?",
    a: "Penghantaran ke seluruh Malaysia: Penghantaran Standard (3-5 hari bekerja) dan Penghantaran Ekspres (1-2 hari bekerja).",
  },
  {
    q: "Bagaimana saya membuat bayaran?",
    a: "Untuk pesanan pukal, terma pembayaran dipersetujui sebagai sebahagian daripada sebut harga anda.",
  },
  {
    q: "Bolehkah saya mendapatkan dokumen produk seperti sijil analisis?",
    a: "Boleh. Hubungi kami dengan nama produk dan dokumen yang anda perlukan, dan kami akan memintanya daripada pembekal.",
  },
  {
    q: "Bagaimana saya menghubungi sokongan?",
    a: "E-mel kami di info@pharmint.my dan kami akan membalas anda.",
  },
];

export default function FaqPage() {
  return (
    <>
      <p className="eyebrow">Bantuan</p>
      <h1>Soalan lazim</h1>
      <p className="muted">Jawapan ringkas kepada soalan yang paling kerap kami terima daripada pembeli.</p>

      <section className="section">
        {FAQ.map((item) => (
          <details key={item.q} className="notice">
            <summary><strong>{item.q}</strong></summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>

      <section className="section">
        <h2>Masih ada soalan?</h2>
        <p className="muted">Pasukan kami sedia membantu.</p>
        <Link className="btn" href="/my/contact">Hubungi Kami</Link>
      </section>
    </>
  );
}
