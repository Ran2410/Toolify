# SiPinjam — Sistem Peminjaman Barang

Aplikasi web untuk manajemen peminjaman barang berbasis sekolah. Terdiri dari tiga bagian:

| Bagian | Teknologi | Port |
|--------|-----------|------|
| **Backend** (API) | Node.js + Express + Sequelize + PostgreSQL | `5000` |
| **Frontend** (User) | React + Vite + Tailwind CSS | `5173` |
| **Admin** (Panel Admin) | React + Vite + Tailwind CSS | `5174` |

---

## Prasyarat

Pastikan sudah terinstall:

- [Node.js](https://nodejs.org/) v18 atau lebih baru
- [PostgreSQL](https://www.postgresql.org/) v14 atau lebih baru
- npm (sudah termasuk bersama Node.js)
- Akun Gmail dengan **App Password** (untuk fitur reset password via email)

---

## Langkah Instalasi

### 1. Clone Repository

```bash
git clone https://github.com/username/nama-repo.git
cd nama-repo
```

---

### 2. Setup Database (PostgreSQL)

1. Buka **pgAdmin** atau **psql**
2. Buat database baru:

```sql
CREATE DATABASE ukk_peminjaman;
```

> Database akan di-*sync* otomatis oleh Sequelize saat server pertama kali dijalankan.

---

### 3. Setup Backend

```bash
cd backend
npm install
```

Buat file `.env` berdasarkan template:

```bash
copy .env.example .env
```

Edit file `backend/.env` sesuai konfigurasi lokal:

```env
# Server
PORT=5000

# Database (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ukk_peminjaman
DB_USER=postgres
DB_PASSWORD=password_database_anda

# JWT
JWT_SECRET=isi_dengan_random_string_panjang
JWT_EXPIRES_IN=7h

# Timezone
TIMEZONE=Asia/Jakarta

# Frontend URL (digunakan untuk link reset password di email)
FRONTEND_URL=http://localhost:5173

# Email SMTP (Gmail)
# Cara mendapatkan App Password:
#   1. Aktifkan 2FA di Google Account
#   2. Buka: Kelola Akun Google > Keamanan > Sandi Aplikasi
#   3. Buat sandi baru, salin 16 karakter ke EMAIL_PASS
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=email_anda@gmail.com
EMAIL_PASS=xxxx_xxxx_xxxx_xxxx
EMAIL_FROM=Nama Web Sesuai Kemauan Anda <email_anda@gmail.com>
```

Jalankan backend:

```bash
npm start
```

Server berjalan di `http://localhost:5000`

> Saat pertama kali dijalankan, Sequelize akan membuat semua tabel secara otomatis dan menjalankan seeder untuk akun admin default.

---

### 4. Setup Frontend (Aplikasi User)

Buka terminal baru:

```bash
cd frontend
npm install
npm run dev
```

Aplikasi user berjalan di `http://localhost:5173`

---

### 5. Setup Admin (Panel Admin)

Buka terminal baru:

```bash
cd admin
npm install
npm run dev
```

Panel admin berjalan di `http://localhost:5174`

---

## Akun Default

Setelah backend pertama kali dijalankan, seeder akan membuat akun berikut:

| Role | Email | Password |
|------|-------|----------|
| Admin | *(lihat file `backend/seeders/userseeder.js`)* | *(lihat file seeder)* |

---

## Fitur Utama

- Login & autentikasi JWT (user & admin)
- Reset password via email (nodemailer + Gmail SMTP)
- Manajemen kategori & barang
- Peminjaman & pengembalian barang
- Upload foto barang & foto pengembalian
- Tarif & perhitungan denda otomatis (cron job harian)
- Dashboard statistik
- Export data (admin)

---

## Struktur Folder

```
UKK/
├── backend/          # REST API (Express + Sequelize)
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middlewares/
│   ├── configs/
│   ├── cron/
│   ├── seeders/
│   ├── uploads/      # File yang diupload (diabaikan git)
│   ├── .env          # Konfigurasi lokal (JANGAN di-commit)
│   └── .env.example  # Template konfigurasi
├── frontend/         # Aplikasi untuk pengguna (port 5173)
├── admin/            # Panel admin (port 5174)
└── .gitignore
```

---

## Catatan Penting

- File `.env` **tidak** di-commit ke GitHub karena berisi kredensial sensitif
- Folder `backend/uploads/` **tidak** di-commit, hanya struktur foldernya (`.gitkeep`)
- Jalankan **backend terlebih dahulu** sebelum frontend/admin agar API tersedia
- Pastikan PostgreSQL sudah berjalan sebelum menjalankan backend
