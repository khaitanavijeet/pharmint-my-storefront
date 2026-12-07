// Every visible string in one place, in Malay. A native speaker should review before launch.

export const t = {
  siteName: "Pharmint",
  siteSuffix: ".MY",
  siteTitle: "Platform Farmaseutikal B2B",
  siteDescription:
    "Dapatkan ubat generik daripada pengilang yang diperakui GMP. Minta sebut harga untuk kuantiti pukal dan jejak setiap pesanan daripada satu akaun perniagaan.",

  nav: {
    store: "Kedai",
    about: "Tentang Kami",
    faq: "Soalan Lazim",
    contact: "Hubungi Kami",
    account: "Akaun",
    cart: "Troli",
    searchPlaceholder: "Cari produk...",
    search: "Cari",
  },

  home: {
    eyebrow: "Platform Farmaseutikal B2B",
    heading: "Rakan farmaseutikal dipercayai anda di Malaysia",
    viewProducts: "Lihat Produk",
    createAccount: "Buat Akaun",
    categories: "Kategori",
    bestSellers: "Produk Terlaris",
    bestSellersSub: "Produk popular daripada katalog",
    viewAll: "Lihat semua",
  },

  listing: {
    allProducts: "Semua Produk",
    sortBy: "Susun mengikut",
    latest: "Terbaru",
    nameAZ: "Nama: A hingga Z",
    nameZA: "Nama: Z hingga A",
    searchResults: "Hasil Carian",
    found: (n: number, q: string) => `${n} produk ditemui untuk "${q}"`,
    productCount: (n: number) => `${n} produk`,
    empty: "Tiada produk ditemui.",
    previous: "Sebelumnya",
    next: "Seterusnya",
    page: (p: number, total: number) => `Halaman ${p} daripada ${total}`,
  },

  product: {
    quantity: "Kuantiti",
    addToCart: "Tambah ke Troli",
    each: "seunit",
    requestQuote: "Minta Sebut Harga",
    quoteOnlyNote: "Produk ini dibekalkan melalui sebut harga sahaja kepada perniagaan kesihatan berdaftar.",
    information: "Maklumat Produk",
    category: "Kategori",
    related: "Produk berkaitan",
    notFound: "Produk tidak ditemui",
    priceOnRequest: "Harga atas permintaan",
  },

  cart: {
    title: "Troli",
    empty: "Troli anda kosong.",
    item: "Produk",
    quantity: "Kuantiti",
    price: "Harga",
    total: "Jumlah",
    subtotal: "Jumlah kecil",
    remove: "Buang",
    update: "Kemas kini",
    continue: "Teruskan membeli-belah",
    requestQuote: "Minta sebut harga untuk troli ini",
    checkoutSoon: "Pembayaran dalam talian akan tersedia tidak lama lagi. Buat masa ini, minta sebut harga dan pasukan kami akan menghubungi anda.",
  },

  quote: {
    title: "Minta Sebut Harga",
    intro: "Beritahu kami produk dan kuantiti yang anda perlukan. Pasukan kami akan membalas dengan sebut harga.",
    product: "Produk",
    emailCta: "Hantar permintaan melalui e-mel",
    subject: (name: string) => `Permintaan sebut harga: ${name}`,
    body: (name: string) =>
      `Nama syarikat:\nNombor pendaftaran perniagaan:\nProduk: ${name}\nKuantiti:\nAlamat penghantaran:\nNombor telefon:\n`,
  },

  footer: {
    categories: "Kategori",
    collections: "Koleksi",
    company: "Syarikat",
    rights: "Hak cipta terpelihara.",
  },
};
