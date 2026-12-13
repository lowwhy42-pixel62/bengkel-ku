# BENGKELKU — versi Firebase

Admin dan kasir memakai data yang sama secara **realtime** (stok yang dijual kasir langsung berubah di layar admin), dari perangkat mana pun.

```
Browser (HTML/JS statis, di-host Vercel) → Firebase Auth + Firestore
```

## 1. Siapkan Firebase (sekali saja)
1. Buka https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
3. Masih di Authentication → tab **Users → Add user**, buat 2 akun:
   | Email | Password (ganti sendiri) |
   |---|---|
   | `admin@bengkelku.app` | min. 6 karakter |
   | `kasir@bengkelku.app` | min. 6 karakter |
   Di layar login cukup mengetik username `admin` atau `kasir`.
4. **Build → Firestore Database → Create database** (mode *production*, pilih lokasi terdekat, mis. `asia-southeast2` Jakarta).
5. Tab **Rules** → hapus isinya, tempel seluruh isi file `firestore.rules` → **Publish**.
6. **Project settings (⚙️) → General → Your apps → ikon Web `</>`** → daftarkan app → salin objek `firebaseConfig`.
7. Tempel nilainya ke `assets/js/firebase-config.js`.

## 1b. Peran & halaman (baru)
| Halaman | Isi |
|---|---|
| `index.html` | Pintu masuk: langsung ke `member/` (domain maupun localhost) |
| `member/` (tanpa login) | **Dashboard sebelum login**: info bengkel, buka/tutup, daftar harga jasa, menu, tombol Masuk/Daftar. Servis, kendaraan, transaksi terkunci sampai login |
| `beranda.html` | Halaman depan publik lama (tidak lagi jadi halaman utama) |
| `login.html` | Login tunggal dengan **dropdown peran**: Admin, Kasir, Member (+ tab *Daftar* untuk member baru) |
| `admin/` | Dashboard admin (hijau) |
| `kasir/` | Dashboard kasir (oranye): penjualan hari ini, servis siap dibayar, stok menipis |
| `member/` | Dashboard member (biru): servis berjalan, riwayat servis, kendaraan, transaksi & struk |

**Member:** daftar sendiri dengan nomor HP + password (akun dibuat sebagai `<hp>@member.bengkelku.app`). Status awal *menunggu*;
admin menekan **Terima** di menu Pelanggan → ditautkan ke pelanggan dengan nomor HP sama (atau dibuat baru) dan otomatis jadi member (diskon Rp 10.000).
Data member dicocokkan lewat **nama pelanggan**. Nama pelanggan kini wajib unik (dicek saat simpan), dan mengganti nama otomatis ikut mengubah riwayat servis, transaksi, dan kendaraan di server agar tautan member tidak putus. Pendaftar yang **ditolak** tetap tersimpan berstatus *ditolak* (bisa diterima lagi dari Pelanggan → Pendaftar ditolak).
**Wajib:** publish ulang `firestore.rules` terbaru (ada aturan baru untuk member & info publik).

## 1c. Optimasi
- Perubahan data dikirim **per-field** (tidak menimpa field yang diubah perangkat lain, mis. status "diambil" dari kasir).
- Banyak update realtime beruntun digabung jadi satu render.
- Menghapus servis yang belum dibayar mengembalikan stok suku cadang; servis dari halaman kasir harus dibayar utuh.
- PWA: bisa di-install ke layar utama (menu browser → *Add to Home screen*) dan terbuka cepat dari cache (`sw.js`, `manifest.json`).

## 2. Jalankan
- Lokal: Firebase Auth tidak andal lewat `file://` (klik dua kali), jadi pakai server statis, mis. `npx serve .` atau ekstensi *Live Server* di VS Code. (XAMPP juga bisa: taruh folder di `htdocs`.)
- **Login admin pertama kali** akan otomatis mengisi data contoh ke Firestore. Setelah itu kasir bisa login.

## 3. Deploy ke Vercel
Folder `bengkelku-firebase` ini sendiri adalah root proyek (isi `index.html` langsung di dalamnya).
```
cd bengkelku-firebase
git init && git add . && git commit -m "bengkelku"
# buat repo kosong di GitHub, lalu:
git remote add origin https://github.com/<akun>/bengkelku.git && git branch -M main && git push -u origin main
```
Di vercel.com → **Add New → Project** → import repo → **Framework Preset: Other**; Build Command, Output Directory, dan Install Command **dikosongkan**; Root Directory biarkan `./` → **Deploy**.
Tanpa GitHub: `npx vercel` lalu `npx vercel --prod` dari dalam folder ini.

**Setelah dapat domain** (mis. `bengkelku.vercel.app`) — wajib, kalau tidak login gagal dengan `auth/unauthorized-domain`:
Firebase Console → **Authentication → Settings → Authorized domains → Add domain** → isi domain Vercel (dan domain sendiri bila ada).

**Daftar periksa sebelum dipakai sungguhan**
1. Authentication → Email/Password aktif; akun `admin@bengkelku.app` dan `kasir@bengkelku.app` sudah dibuat dengan password kuat.
2. `firestore.rules` terbaru sudah **Publish** (Firestore → Rules). Alternatif lewat terminal: `npx firebase-tools deploy --only firestore:rules` (proyek sudah diatur di `.firebaserc`).
3. (Disarankan) Google Cloud Console → APIs & Services → Credentials → API key browser → batasi **HTTP referrers** ke domain Vercel kamu dan `localhost`.
4. Buka `https://<domain>/login.html` → login **admin** sekali: data contoh terisi otomatis. Ubah nama/alamat/jam di Admin → Profil, lalu hapus data contoh yang tidak dipakai (pelanggan, item, servis) satu per satu. Jangan tekan "Reset ke data contoh" di produksi: itu justru mengisi ulang data contoh.
5. Uji HP: buka domain di Chrome Android / Safari iOS → menu → *Add to Home Screen*.
- `vercel.json` sudah memasang header keamanan dasar dan memastikan `sw.js` selalu dicek ulang; `.vercelignore` menjaga README dan rules tidak ikut dipublikasikan.
- Update berikutnya: cukup `git push`, Vercel deploy otomatis; pengguna mendapat versi baru di buka-ulang berikutnya.

## Catatan
- Keamanan ada di `firestore.rules`: kasir hanya bisa membuat transaksi, mengurangi stok, dan menandai servis "diambil". Harga, hapus data, dan master data hanya admin.
- Pembayaran kasir memakai **transaksi Firestore** (cek stok, kurangi stok, nomor struk, simpan transaksi, catat mutasi, status servis — semua atau tidak sama sekali).
- Tombol "Reset ke data contoh" di Admin → Profil menghapus data di server untuk semua perangkat.
- Menambah kasir: **buat akunnya dulu** di Authentication (pendaftaran email/password terbuka untuk member, jadi email yang belum dibuat bisa diklaim orang lain), lalu tambahkan emailnya di `ROLES.kasir.emails` (`core.js`) dan di fungsi `isKasir()` pada `firestore.rules`.
- Paket gratis Firebase (Spark) cukup untuk skala satu bengkel.

## Perubahan v4 (audit + tampilan HP)
- **Tolak member** kini menyimpan status `ditolak` (sebelumnya data dihapus lalu muncul lagi saat login). Hapus pelanggan yang tertaut memutus tautan member (kembali *menunggu*).
- **Reset ke data contoh** benar-benar membersihkan semua koleksi di server (semua tanggal, termasuk `counters`) lalu mengisi ulang; tautan member diputus.
- **Peringatan stok menipis**: saklar di Profil kini mengatur banner di Beranda admin dan kartu peringatan di Beranda kasir.
- **Kasir**: riwayat memuat 7 hari terakhir tanpa batas 50 (total "hari ini" tidak lagi kurang hitung); item servis terkunci (qty tidak bisa diubah); tombol *Kosongkan* ditambahkan; keranjang jadi panel geser dengan bilah ringkas di bawah layar.
- **HP**: area aman layar (notch/gestur), header menempel, tombol dan target sentuh minimal 44px, notifikasi aksi berupa toast, warna bilah status mengikuti peran, ikon PNG untuk install ke layar utama (Android & iOS).
- **Service worker** memakai jaringan-dulu untuk berkas app (deploy baru langsung terpakai; offline tetap dari cache).
