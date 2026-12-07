import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Tentang Kami" };

// Text carried over from the previous site. The line claiming full NPRA compliance
// was left out pending confirmation from Pharmint's regulatory lead.
export default function AboutPage() {
  return (
    <>
      <p className="eyebrow">Tentang Pharmint</p>
      <h1>Perolehan farmaseutikal yang lebih mudah untuk perniagaan kesihatan</h1>
      <p className="muted">
        Pharmint ialah platform B2B tempat farmasi, hospital, klinik, dan pengedar mendapatkan ubat generik, bahan aktif,
        dan bekalan perubatan daripada pembekal yang disahkan.
      </p>

      <section className="section">
        <h2>Apa yang kami lakukan</h2>
        <p>
          Membeli farmaseutikal secara pukal biasanya melibatkan banyak panggilan telefon, senarai harga yang berselerak,
          dan dokumen yang sukar disahkan. Pharmint menghimpunkan katalog, sebut harga, pesanan, dan sejarah pesanan dalam
          satu akaun, supaya pasukan anda kurang masa mengejar pembekal dan lebih masa melayani pesakit.
        </p>
      </section>

      <section className="section">
        <h2>Kualiti dan pematuhan</h2>
        <p>
          Kami bekerjasama dengan pengilang yang diperakui GMP dan meminta pembekal menyediakan dokumentasi kawal selia,
          seperti sijil analisis dan helaian data keselamatan, bagi produk yang mereka senaraikan.
        </p>
      </section>

      <section className="section">
        <h2>Cara Pharmint Berfungsi</h2>
        <ol>
          <li>
            <strong>Buat akaun perniagaan.</strong> Daftarkan farmasi, hospital, klinik, atau perniagaan pengedaran anda
            untuk menyimpan alamat, membuat pesanan, dan mengurus sebut harga di satu tempat.
          </li>
          <li>
            <strong>Cari produk atau minta sebut harga.</strong> Layari katalog mengikut kategori atau cari mengikut nama.
            Untuk kuantiti pukal, tambah item ke troli dan minta sebut harga untuk harga yang disesuaikan.
          </li>
          <li>
            <strong>Pesan dan jejak penghantaran.</strong> Sahkan pesanan anda dan ikuti statusnya daripada akaun anda
            sehingga ia sampai kepada anda.
          </li>
        </ol>
      </section>

      <section className="section">
        <h2>Mengapa Perniagaan Kesihatan Memilih Pharmint</h2>
        <ul>
          <li><strong>Pembekal Disahkan.</strong> Kami menyemak dokumentasi kawal selia pengilang sebelum produk mereka disenaraikan.</li>
          <li><strong>Sebut Harga Tersuai.</strong> Minta sebut harga yang disesuaikan untuk pesanan pukal.</li>
          <li><strong>Pematuhan Peraturan.</strong> Sijil analisis dan helaian data keselamatan tersedia atas permintaan.</li>
          <li><strong>Penjejakan Pesanan.</strong> Lihat status setiap pesanan, daripada pesanan dibuat hingga penghantaran.</li>
        </ul>
      </section>

      <section className="section">
        <Link className="btn" href="/my/store">Lihat Produk</Link>{" "}
        <Link className="btn secondary" href="/my/contact">Hubungi Kami</Link>
      </section>
    </>
  );
}
