# TEGS Store — Fullstack Next.js Migration

Project ini memindahkan backend Express ke Next.js Route Handlers dan mempertahankan PostgreSQL + Prisma serta Midtrans. Tidak ada server Express terpisah.

## Stack
- Next.js 14 App Router + TypeScript
- Next.js Route Handler API di `app/api/[...path]/route.ts`
- PostgreSQL + Prisma (schema dan migration history asli)
- Midtrans Snap server integration
- Zustand, Chakra UI, Axios, React Toastify

## Menjalankan
1. Gunakan Node.js 20 LTS.
2. `npm install`
3. Salin `.env.example` menjadi `.env` dan isi `DATABASE_URL`, `JWT_SECRET`, serta kredensial Midtrans.
4. `npx prisma generate`
5. `npx prisma migrate deploy` (gunakan database PostgreSQL yang sesuai dengan migration lama).
6. `npm run dev` lalu buka `http://localhost:3000`.

## Admin dashboard
- Jalankan `npx prisma migrate deploy` untuk menambahkan kolom role; role semua akun yang ada otomatis `USER`.
- Untuk menetapkan admin pertama, jalankan SQL berikut di PostgreSQL setelah migrasi. Ganti email dengan email akun yang sudah terdaftar:
  ```sql
  UPDATE "users" SET "role" = 'ADMIN' WHERE lower("email") = lower('admin@example.com');
  ```
- Login melalui `http://localhost:3000/admin/login`, lalu buka `http://localhost:3000/admin`. Endpoint admin-login hanya membuat sesi untuk role `ADMIN`; akun `USER` tidak mendapat sesi admin.
- Role diverifikasi di server untuk setiap `/api/admin/*` request; menyembunyikan atau membuka halaman admin di browser tidak memberikan hak akses.
- Akun yang ber-role `ADMIN` tidak dapat dihapus melalui dashboard. Role dapat diubah kembali menjadi `USER` lewat SQL jika perlu.
- Dashboard mendukung CRUD kategori, produk, dan pengguna, serta daftar/detail transaksi. Gambar produk dimasukkan sebagai URL, satu URL per baris.
- Kategori dengan produk dan produk yang sudah dipakai pada keranjang/transaksi tidak dapat dihapus. Pengguna yang memiliki riwayat transaksi juga tidak dapat dihapus. Password user baru dan reset password di-hash sebelum disimpan.

## Checkout tanpa RajaOngkir
- Endpoint `/api/raja-ongkir/cost` sengaja tidak disediakan.
- Checkout tidak menghitung ongkir dari RajaOngkir; biaya kirim bernilai 0 dan informasi pengiriman disimpan sebagai pengaturan manual.
- Service fee lama sebesar Rp5.000 tetap diterapkan.
- Pengiriman/alamat tetap dapat dicatat pada profil pengguna tanpa lookup kota RajaOngkir.

## API yang dipindahkan
- `POST /api/users/register`, `POST /api/users/login`, `POST /api/users/verify-email`
- `GET /api/products`, `GET /api/product-detail/:id`, `GET /api/search-products`
- `GET /api/best-products`, `GET /api/recommended-products`, `GET /api/products/:id/similar`
- `GET /api/categories/:categoryName`
- Authenticated: `/api/users/current`, `/api/shopping-cart`, `/api/transaction`
- Midtrans webhook: `POST /api/transaction/notification`

## Known migration items requiring verification before production
1. The original UI is wrapped in a compatibility shell that still uses `react-router-dom` internally. It is hosted by Next App Router, but route components have not yet been individually converted to native `next/navigation` pages.
2. Admin product CRUD currently accepts image URLs; profile image upload uses Cloudinary and should be tested with the target Cloudinary account.
3. Original email verification request and Google OAuth flows need SMTP/OAuth callback wiring and credential testing. The corresponding frontend Google link is changed to same-origin but OAuth handler is not yet implemented.
4. Existing service and model logic was carried over. Run typecheck/build against the target Node/Prisma versions and exercise every API against a staging database before production.
5. Midtrans notification handler and transaction status logic must be verified with a Midtrans sandbox webhook. Configure `MIDTRANS_APP_URL` and `MIDTRANS_SERVER_KEY`.
6. For safety, `.env` and credentials from the source archive are not copied into this project. Configure values in your own `.env`.

## Security notes
- Change `JWT_SECRET` to a long random secret.
- Keep `MIDTRANS_SERVER_KEY`, SMTP credentials and Cloudinary API secret server-side only.
- Never commit `.env`.
