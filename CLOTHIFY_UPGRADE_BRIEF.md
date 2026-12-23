# Clothify — Product, UX, Authentication & Admin Upgrade Brief

Dokumen ini menjadi acuan pengembangan Clothify. Tujuannya bukan sekadar menambah halaman, tetapi membuat toko online fashion yang terasa hidup, nyaman digunakan, konsisten secara visual, dan memiliki alur operasional admin yang benar.

## 1. Ringkasan proyek

**Nama:** Clothify  
**Jenis:** Online fashion store  
**Stack yang sudah digunakan:**
- Next.js App Router + TypeScript
- Tailwind CSS
- Next.js Route Handlers
- PostgreSQL di Supabase
- Prisma ORM
- Midtrans Snap Sandbox untuk pembayaran

**Arah visual:**
- Minimalist editorial fashion store
- Modern, warm, premium, tetapi tidak kaku atau terlalu kosong
- Layout responsif untuk desktop, tablet, dan mobile
- Interaksi halus dan micro-interactions seperlunya

### Palet warna

Gunakan palet yang sudah ditetapkan dan pertahankan konsistensinya di storefront maupun admin dashboard.

| Token | Hex | Penggunaan |
|---|---|---|
| Parchment | `#F4F3F0` | Background utama |
| Jet Black | `#111111` | Teks utama, heading, navigasi |
| Terracotta | `#B85D46` | CTA, harga, aksen, status penting |
| Stone Gray | `#D6D3CD` | Border, divider, area pendukung |

Warna netral tambahan boleh digunakan untuk state hover, disabled, success, warning, dan error, tetapi jangan mengganti identitas warna utama.

## 2. Arahan desain: jangan kaku

Evaluasi tampilan yang sudah ada sebelum mengubahnya. Pertahankan bagian yang sudah berfungsi, tetapi tingkatkan kualitas visual dan pengalaman pengguna.

### Storefront

- Buat homepage terasa seperti editorial fashion brand, bukan template katalog generik.
- Gunakan hero section dengan headline kuat, foto fashion yang dominan, dan CTA yang jelas.
- Variasikan komposisi section: editorial banner, featured products, category tiles, new arrivals, best sellers, dan promotional strip.
- Beri ruang bernapas melalui whitespace, tetapi jangan sampai halaman terasa kosong.
- Gunakan ukuran gambar dan rasio yang konsisten pada satu kelompok produk.
- Product card harus memiliki hover state yang halus, tombol quick action yang tidak mengganggu, harga yang mudah dibaca, dan informasi produk yang cukup.
- Gunakan typography hierarchy yang jelas. Hindari semua teks terlihat sama pentingnya.
- Tambahkan loading skeleton, empty state, error state, dan feedback setelah aksi pengguna.
- Hindari animasi berlebihan, efek glassmorphism yang tidak relevan, gradient acak, dan terlalu banyak rounded card.
- Jangan menggunakan emoji sebagai pengganti ikon UI. Gunakan icon set yang konsisten jika sudah tersedia di project.

### Admin dashboard

- Admin dashboard harus memakai palet warna dan identitas visual Clothify yang sama.
- Tetap terasa sebagai bagian dari brand, tetapi optimalkan keterbacaan data dan efisiensi kerja.
- Gunakan sidebar yang dapat collapse, topbar, breadcrumb, dan konten utama yang terstruktur.
- Tabel harus mudah dipindai, responsif, memiliki pencarian/filter/pagination bila relevan.
- Gunakan badge status yang konsisten dan tidak terlalu mencolok.
- Dashboard tidak boleh terlihat seperti template admin yang terpisah dari storefront.

## 3. Produk dan kategori

Perbanyak katalog dengan produk fashion yang relevan. Jangan memasukkan kategori elektronik, makanan, atau produk non-fashion.

### Kategori yang disarankan

- Women
  - Tops
  - Shirts & Blouses
  - Dresses
  - Skirts
  - Pants
  - Outerwear
- Men
  - T-Shirts
  - Shirts
  - Pants
  - Jackets
- Shoes
  - Sneakers
  - Flats
  - Heels
  - Boots
- Bags
  - Shoulder Bags
  - Tote Bags
  - Backpacks
- Accessories
  - Belts
  - Hats
  - Sunglasses
  - Jewelry

Kategori final boleh disesuaikan dengan data sumber yang tersedia. Jangan membuat kategori kosong hanya untuk memenuhi daftar di atas.

### Aturan pengayaan katalog

1. Gunakan Platzi Fake Store API (`https://api.escuelajs.co/api/v1`) sebagai salah satu sumber data yang sudah pernah digunakan project.
2. Ambil hanya produk fashion yang sesuai, lalu normalisasi nama, deskripsi, kategori, harga, gambar, dan stok.
3. Tambahkan produk lain yang relevan bila sumber API menyediakan variasi yang cukup.
4. Jangan membuat produk duplikat. Gunakan external ID atau strategi deduplikasi yang aman jika tersedia.
5. Pastikan semua gambar valid dan tampil. Jika URL gambar rusak, gunakan fallback image yang konsisten.
6. Harga di database Clothify saat ini disimpan dalam Rupiah/IDR. Jangan mengalikan harga yang sudah IDR dengan kurs lagi.
7. Jika sumber data mengirim harga USD, lakukan konversi hanya sekali di proses import dan dokumentasikan kurs/aturan konversinya.
8. Jangan menghapus katalog lama secara otomatis. Buat proses seed/import yang aman untuk dijalankan ulang.
9. Jangan mengarang stok seolah-olah stok tersebut berasal dari supplier sungguhan. Untuk kebutuhan demo, gunakan stok simulasi yang masuk akal dan konsisten.

## 4. Authentication dan aturan pemesanan

### Aturan utama

**Pengguna wajib login sebelum dapat melakukan pemesanan/checkout.**

Pengunjung yang belum login tetap boleh:
- Membuka homepage
- Melihat katalog dan detail produk
- Mencari dan memfilter produk
- Melihat kategori

Pengunjung yang belum login tidak boleh menyelesaikan checkout. Ketika menekan checkout/place order, arahkan ke halaman login. Setelah login berhasil, kembalikan pengguna ke alur checkout yang sebelumnya ingin dilakukan.

### Registrasi dan login

Buat:
- Register
- Login
- Logout
- Session persistence yang aman
- Proteksi route berdasarkan session dan role
- Pesan error yang jelas untuk kredensial salah, email sudah terdaftar, dan validasi form

Keamanan:
- Password harus di-hash menggunakan library yang sesuai, misalnya bcrypt.
- Jangan pernah menyimpan password plaintext.
- Jangan menyimpan secret di client-side.
- Jangan percaya `userId`, `role`, harga, atau total pembayaran yang dikirim dari browser.
- Validasi session dan otorisasi dilakukan di server.
- Jangan membuat sistem auth kedua jika project sudah memiliki solusi auth yang berjalan. Audit implementasi saat ini terlebih dahulu dan lanjutkan pola yang paling aman.

### Profile wajib lengkap sebelum checkout

Setiap user harus mengisi data profile terlebih dahulu sebelum dapat melakukan pemesanan.

Data profile minimum:
- Nama lengkap
- Nomor telepon
- Alamat lengkap
- Kota/Kabupaten
- Kode pos

Email berasal dari akun login dan ditampilkan sebagai informasi akun. Jangan meminta user mengisi email berbeda saat checkout kecuali ada alasan bisnis yang jelas.

Alur:
1. User register/login.
2. User diarahkan untuk melengkapi profile jika data wajib belum lengkap.
3. User dapat melihat dan mengedit profile di halaman Account/Profile.
4. Saat checkout, server memeriksa kelengkapan profile.
5. Jika belum lengkap, arahkan ke profile dengan pesan bahwa profile harus dilengkapi dahulu.
6. Jika lengkap, data profile digunakan sebagai nilai awal form pengiriman.
7. User masih boleh mengonfirmasi atau mengubah alamat pengiriman untuk pesanan tersebut jika fitur alamat pengiriman terpisah belum dibuat.
8. Simpan snapshot nama penerima, telepon, dan alamat pada Order agar perubahan profile di masa depan tidak mengubah data pesanan lama.

Jangan hanya mengandalkan validasi frontend. Endpoint pembuatan order harus memeriksa session, profile, stok, dan data pesanan dari sisi server.

### Cart

- Cart harus terkait dengan user yang sedang login.
- Jangan memperlihatkan cart user lain.
- Jika guest cart saat ini memakai localStorage, rencanakan migrasi/sinkronisasi ke cart database setelah login.
- Jangan menghilangkan item cart ketika user batal login.
- Checkout hanya memproses item yang dipilih.
- Setelah order berhasil dibuat, hapus hanya item yang benar-benar dibeli dari cart.

## 5. Alur checkout dan pembayaran Midtrans

Pertahankan integrasi Midtrans Snap Sandbox yang sudah pernah dibuat.

Alur yang diharapkan:
1. User login dan profile lengkap.
2. User memilih item dan mengisi/konfirmasi alamat pengiriman.
3. Server mengambil harga produk dari database, memvalidasi stok, dan menghitung total.
4. Server membuat Order dan OrderItem dalam transaksi database.
5. Server membuat transaksi Midtrans menggunakan Server Key hanya di backend.
6. User diarahkan ke halaman pembayaran Midtrans.
7. Setelah pembayaran, user dapat kembali ke halaman order-success.
8. Halaman order-success mengambil status order dari backend dan menampilkan status yang benar.

### Aturan keamanan pembayaran

- Jangan menandai order `PAID` hanya karena browser kembali ke halaman sukses.
- Verifikasi status transaksi ke Midtrans dari server, atau gunakan webhook/notification handler yang memverifikasi notifikasi.
- Buat endpoint notification/webhook Midtrans yang aman dan idempotent.
- Simpan referensi transaksi Midtrans bila diperlukan.
- Mapping status Midtrans ke status order harus jelas.
- Jangan mengirim `MIDTRANS_SERVER_KEY` ke browser.
- Gunakan environment variables Vercel untuk deployment.
- Pertahankan Sandbox selama pengembangan/UAS; jangan mengaktifkan Production tanpa instruksi eksplisit.
- Pastikan redirect URL mengarah ke domain deployment yang benar, bukan localhost.

### Status order

Gunakan enum yang sudah ada jika memungkinkan:
- `PENDING`
- `PAID`
- `PROCESSING`
- `SHIPPED`
- `COMPLETED`
- `CANCELLED`

Jangan mengubah nama enum yang sudah dipakai tanpa migrasi dan penyesuaian seluruh kode. Definisikan transisi status yang diperbolehkan. Admin tidak boleh mengubah order menjadi `PAID` secara manual tanpa bukti/verifikasi pembayaran.

## 6. Account/Profile untuk customer

Buat area akun yang bisa diakses setelah login.

Fitur minimum:
- Ringkasan akun
- Lihat/edit profile
- Lihat daftar pesanan
- Lihat detail pesanan
- Lihat status pembayaran dan pengiriman
- Logout

Halaman order history harus menampilkan order milik user yang sedang login saja. Detail order menampilkan item, jumlah, harga saat transaksi, total, alamat pengiriman snapshot, tanggal, dan status.

## 7. Admin dashboard

Buat dashboard admin yang hanya bisa diakses user dengan role `ADMIN`. User biasa tidak boleh dapat mengakses route admin atau endpoint admin, meskipun mereka mengetik URL secara langsung.

### 7.1 Dashboard overview

Tampilkan ringkasan:
- Total pesanan
- Pesanan menunggu pembayaran
- Pesanan dibayar
- Pesanan sedang diproses
- Pesanan dikirim
- Pesanan selesai
- Pesanan dibatalkan
- Total customer
- Total produk aktif
- Produk stok rendah

Tampilkan visualisasi yang benar-benar berasal dari database:
- Ringkasan penjualan per periode
- Distribusi status pesanan
- Produk terlaris
- Pesanan terbaru

Jangan membuat angka dummy yang terlihat seperti data nyata. Jika belum ada data, tampilkan empty state.

### 7.2 Product management

Admin dapat:
- Melihat daftar produk
- Mencari dan memfilter produk berdasarkan kategori/status stok
- Menambah produk
- Mengedit produk
- Menghapus atau menonaktifkan produk dengan aman
- Mengelola nama, deskripsi, harga IDR, stok, gambar, dan kategori
- Melihat indikator stok rendah

Validasi:
- Harga tidak boleh negatif.
- Stok tidak boleh negatif.
- Nama wajib diisi.
- Kategori harus valid.
- URL gambar harus divalidasi.
- Hindari menghapus produk yang sudah direferensikan oleh order lama. Gunakan soft delete/arsip atau aturan aman agar histori transaksi tetap utuh.

### 7.3 Category management

Admin dapat:
- Melihat kategori
- Menambah kategori
- Mengedit kategori
- Menghapus kategori hanya jika aman dan tidak menyebabkan produk kehilangan kategori
- Melihat jumlah produk pada kategori

### 7.4 Order management

Admin dapat:
- Melihat semua order
- Mencari order berdasarkan ID/nama customer
- Memfilter berdasarkan tanggal dan status
- Membuka detail order
- Melihat item, jumlah, harga, total, alamat pengiriman, dan status pembayaran
- Mengubah status pemrosesan/pengiriman sesuai transisi yang diizinkan
- Menambahkan nomor resi jika field/fitur tracking dibuat
- Melihat waktu perubahan status

Aturan penting:
- Status `PAID` harus berasal dari verifikasi Midtrans, bukan tombol manual admin.
- Order `PENDING` tidak boleh langsung dianggap lunas.
- Perubahan status harus tercatat.
- Jangan mengubah harga OrderItem lama ketika harga Product berubah.
- Jangan menghapus histori order.

### 7.5 Customer management

Admin dapat:
- Melihat daftar customer
- Mencari customer
- Melihat profile dan riwayat order customer
- Melihat total transaksi customer

Jangan tampilkan password/hash password di dashboard atau API response. Jangan memberi admin akses untuk melihat atau mengubah password user.

### 7.6 Inventory

Admin dapat:
- Melihat stok seluruh produk
- Melihat produk stok rendah/habis
- Mengubah stok dengan validasi
- Melihat riwayat perubahan stok jika fitur stock movement ditambahkan

Jika menambahkan stock movement, catat jumlah sebelum/sesudah, alasan, waktu, dan admin yang melakukan perubahan.

### 7.7 Admin profile dan keamanan

- Admin dapat melihat profile akun admin sendiri.
- Route admin dan API admin wajib memeriksa role di server.
- Jangan hanya menyembunyikan tombol admin di frontend.
- Jangan pernah memberi role ADMIN melalui form registrasi publik.
- Pembuatan admin pertama dilakukan melalui seed atau prosedur server-side yang aman dan terdokumentasi.

## 8. Struktur data dan migrasi database

Sebelum mengubah schema:
1. Periksa schema Prisma dan database aktual.
2. Identifikasi field yang sudah tersedia.
3. Jangan membuat model/field duplikat.
4. Buat migrasi Prisma yang aman.
5. Pertahankan data existing.
6. Jalankan generate dan validasi migrasi.
7. Update seluruh API, server actions, types, dan UI yang terdampak.

Schema saat ini diketahui memiliki model:
- `User` dengan `name`, `email`, `password`, `role`
- `Category`
- `Product`
- `CartItem`
- `Order`
- `OrderItem`

`Order.userId` saat ini nullable untuk guest checkout. Setelah aturan login diterapkan, order baru harus selalu memiliki userId. Pertimbangkan migrasi ke required hanya jika seluruh data lama sudah ditangani aman.

Profile dapat menggunakan field pada User atau model Profile terpisah. Pilih solusi yang paling konsisten dengan struktur project saat ini. Jika field alamat ditambahkan ke User, pastikan Order tetap menyimpan snapshot alamat.

Periksa apakah schema membutuhkan:
- `User.phone`
- `User.address`
- `User.city`
- `User.postalCode`
- `OrderItem` snapshot nama produk/gambar bila histori perlu tetap utuh setelah produk diarsipkan
- `Order.paymentReference` atau field transaksi Midtrans
- `Product.isActive`
- `Product.isFeatured` bila dibutuhkan untuk homepage
- timestamp/status history untuk order dan stok jika scope memungkinkan

Jangan menambah seluruh field di atas secara otomatis. Tambahkan hanya yang dibutuhkan oleh implementasi yang dipilih.

## 9. Struktur halaman yang diharapkan

Sesuaikan dengan struktur route yang sudah ada. Ini adalah daftar kebutuhan, bukan instruksi untuk menggandakan halaman yang sudah tersedia.

### Public/storefront
- `/`
- `/products`
- `/products/[id]`
- `/categories/[slug-or-id]`
- `/login`
- `/register`

### Customer
- `/account`
- `/account/profile`
- `/account/orders`
- `/account/orders/[id]`
- `/cart`
- `/checkout`
- `/order-success`

### Admin
- `/admin`
- `/admin/products`
- `/admin/products/new`
- `/admin/products/[id]/edit`
- `/admin/categories`
- `/admin/orders`
- `/admin/orders/[id]`
- `/admin/customers`
- `/admin/inventory`

Jika struktur route saat ini berbeda, ikuti konvensi yang sudah ada dan jangan membuat duplikasi.

## 10. Kualitas, responsivitas, dan aksesibilitas

- Semua halaman harus responsif.
- Navigasi mobile harus nyaman.
- Form memiliki label, validasi, dan pesan error yang jelas.
- Tombol memiliki loading/disabled state saat request berjalan.
- Gunakan semantic HTML.
- Pastikan kontras teks memadai.
- Gunakan image optimization Next.js jika sesuai.
- Hindari layout shift dan gambar yang tidak memiliki dimensi/rasio.
- Pastikan tidak ada horizontal overflow.
- Pastikan halaman tidak menampilkan data sensitif.
- Jangan gunakan `any` secara sembarangan; jika terpaksa, beri alasan dan batasi.
- Jangan menonaktifkan TypeScript/ESLint untuk menyembunyikan error.

## 11. Acceptance criteria

Pekerjaan dianggap selesai jika:

### Customer
- Pengunjung dapat menjelajahi katalog tanpa login.
- User dapat register, login, dan logout.
- User wajib melengkapi profile sebelum checkout.
- User yang belum login tidak dapat membuat order melalui API.
- User hanya dapat melihat cart dan order miliknya.
- Harga dan stok selalu divalidasi di server.
- Checkout membuat order dan order item secara konsisten.
- Pembayaran Sandbox dapat dibuat dan statusnya diverifikasi.
- Halaman sukses menampilkan status order yang benar, bukan status palsu.

### Admin
- User biasa tidak dapat mengakses dashboard maupun API admin.
- Admin dapat mengelola produk dan kategori.
- Admin dapat memantau dan memproses order.
- Admin dapat melihat customer dan riwayat order.
- Admin dapat memantau stok.
- Data dashboard berasal dari database, bukan hardcoded dummy.

### Design
- Storefront dan admin menggunakan palet Clothify.
- Storefront terasa editorial, modern, dan tidak kaku.
- Admin terlihat rapi dan profesional.
- Semua halaman penting responsif dan memiliki loading/empty/error states.

### Engineering
- Build berhasil.
- Tidak ada TypeScript error baru.
- Prisma schema dan migrations konsisten.
- API memvalidasi authorization di server.
- Tidak ada secret di source code atau client bundle.
- Data existing tidak hilang.

---

<!-- # 12. Prompt siap pakai untuk Antigravity

Salin prompt di bawah ini setelah menambahkan dokumen ini ke root project sebagai `CLOTHIFY_UPGRADE_BRIEF.md`.

--- -->



## Cara kerja wajib

1. **Audit dahulu, jangan langsung rewrite.**
   - Periksa struktur folder, `package.json`, Prisma schema, route handlers, halaman storefront, cart, checkout, order, dan integrasi Midtrans yang sudah ada.
   - Identifikasi fitur yang sudah berjalan dan pertahankan.
   - Jangan mengasumsikan implementasi berdasarkan dokumen saja; cocokkan dengan kode aktual.
   - Jangan menghapus atau mengganti teknologi yang sudah digunakan tanpa alasan teknis yang kuat.

2. **Buat rencana implementasi singkat.**
   - Kelompokkan perubahan menjadi database/backend, authentication/profile, storefront/catalog, admin dashboard, dan payment.
   - Sebutkan file yang akan dibuat/diubah dan risiko migrasinya.
   - Setelah itu lanjutkan implementasi secara bertahap. Jangan berhenti hanya pada rencana.

3. **Jaga data dan kompatibilitas.**
   - Jangan reset database, drop tabel, atau menghapus data existing.
   - Periksa schema sebelum menambah field/model.
   - Gunakan Prisma migration yang aman dan pertahankan data lama.
   - Jangan membuat model atau route duplikat.
   - Jangan mengubah nama enum/status yang sudah digunakan tanpa migrasi menyeluruh.

4. **Authentication dan profile.**
   - Terapkan register, login, logout, dan session yang aman menggunakan pola yang paling sesuai dengan project saat ini.
   - Password wajib di-hash.
   - User wajib login untuk checkout dan wajib melengkapi profile sebelum membuat order.
   - User biasa tidak boleh dapat membuat dirinya sendiri menjadi ADMIN.
   - Validasi session, role, kepemilikan cart/order, dan kelengkapan profile di server, bukan hanya di UI.
   - Setelah login, kembalikan user ke tujuan sebelumnya jika memungkinkan.
   - Jangan menghilangkan isi cart ketika user diarahkan ke login.

5. **Storefront dan katalog.**
   - Redesign homepage dan halaman katalog agar terasa seperti brand fashion editorial yang modern, hangat, premium, dan tidak kaku.
   - Gunakan palet warna yang ditetapkan dalam brief.
   - Perkaya katalog dengan produk fashion yang relevan, bukan produk acak/non-fashion.
   - Gunakan sumber API fashion yang sudah pernah dipakai project jika masih cocok. Buat proses import/seed yang idempotent dan deduplikasi produk.
   - Perhatikan bahwa harga produk existing di database sudah dalam IDR. Jangan melakukan konversi dua kali.
   - Tambahkan pencarian, filter kategori, dan sort yang berguna jika belum tersedia.
   - Jangan membuat data produk dummy yang tidak konsisten atau gambar rusak.

6. **Customer account.**
   - Buat halaman account/profile dan order history.
   - User hanya boleh melihat dan mengubah data miliknya.
   - Detail order harus tetap menunjukkan snapshot harga dan alamat saat transaksi dibuat.

7. **Admin dashboard.**
   - Buat admin dashboard dengan identitas visual Clothify yang sama.
   - Implementasikan overview metrics, product management, category management, order management, customer management, dan inventory monitoring.
   - Admin-only route dan API harus memeriksa role di server.
   - Dashboard harus mengambil data real dari database. Jangan hardcode angka statistik.
   - Jangan izinkan admin mengubah order menjadi PAID tanpa verifikasi pembayaran Midtrans.
   - Pertahankan histori transaksi dan hindari hard delete produk yang direferensikan order lama.

8. **Midtrans.**
   - Pertahankan Midtrans Snap Sandbox yang sudah terintegrasi.
   - Server Key hanya boleh digunakan di backend.
   - Implementasikan verifikasi status pembayaran yang benar melalui backend dan/atau notification handler yang aman serta idempotent.
   - Redirect ke halaman sukses tidak boleh dianggap sebagai bukti pembayaran.
   - Jangan mengganti Sandbox ke Production.
   - Jangan menampilkan secret atau token sensitif di log.

9. **UI/UX.**
   - Jangan sekadar mengganti warna. Perbaiki layout, typography, visual hierarchy, imagery, spacing, navigation, product cards, dan interaction states.
   - Hindari tampilan dashboard generik dan storefront yang terlalu kaku.
   - Buat loading skeleton, empty state, error state, success feedback, dan responsive mobile layout.
   - Gunakan komponen yang konsisten dan reusable.
   - Jangan menambahkan animasi berlebihan atau dekorasi yang mengganggu proses belanja.

10. **Validasi setelah implementasi.**
    - Jalankan Prisma generate dan migration sesuai kebutuhan.
    - Jalankan lint/typecheck/build menggunakan script yang tersedia di package.json.
    - Perbaiki error yang muncul akibat perubahan.
    - Uji alur utama: register → login → lengkapi profile → tambah produk ke cart → checkout → buat transaksi Sandbox → verifikasi pembayaran → order history.
    - Uji role: user biasa ditolak dari admin dashboard/API, admin dapat mengakses fitur admin.
    - Laporkan fitur yang selesai, file penting yang berubah, perintah yang harus dijalankan, environment variables yang diperlukan (tanpa meminta atau menampilkan nilainya), dan hal yang belum selesai.

## Batasan penting

- Jangan menulis ulang seluruh project dari nol.
- Jangan menghapus fitur yang sudah berjalan.
- Jangan mengarang bahwa fitur sudah dites jika belum benar-benar menjalankan tes.
- Jangan menampilkan atau meminta isi `.env`.
- Jangan memasukkan secret ke frontend, repository, screenshot, atau log.
- Jangan membuat tombol yang hanya tampak berfungsi tetapi tidak memiliki aksi.
- Jika ada keputusan yang belum jelas, periksa pola project terlebih dahulu dan pilih solusi paling konsisten. Tanyakan hanya jika keputusan tersebut benar-benar tidak dapat ditentukan dengan aman.

Mulai dengan audit repository dan implementasikan upgrade secara bertahap sampai hasilnya dapat dijalankan.
