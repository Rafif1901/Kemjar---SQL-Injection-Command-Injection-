# Finpro Kemjar – Lab Target (SQL Injection & Command Injection)

> **Aplikasi ini SENGAJA dibuat rentan** untuk latihan pen testing. Semua data dummy. Jangan pernah dipakai sebagai contoh kode produksi.

## Struktur
- `backend/` – Express.js (`controllers/`, `models/`, `routes/`, `middleware/`), PostgreSQL (NeonDB)
- `frontend/` – Next.js (TypeScript / `.tsx`, App Router: login, sign up, dashboard)

## Menjalankan
```bash
# backend
cd backend
cp .env.example .env     # isi DATABASE_URL NeonDB
npm install
npm run seed             # isi 92 user (admin: muhammadra2, haikalgi)
npm start                # http://localhost:4000

# frontend
cd frontend
# .env.local -> NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev              # http://localhost:3000
```
Di Windows PowerShell gunakan `npm.cmd` jika `npm` diblokir execution policy.

## Endpoint
| Method | Path | Auth | Catatan |
|---|---|---|---|
| POST | `/users/login` | – | **SQLi**. Sesi hanya dibuat bila tepat 1 baris; selain itu hanya mengembalikan daftar identitas |
| POST | `/users/register` | – | Aman. Input `{ name, username, email, password }`, role `user`, password plaintext |
| GET | `/users/me` | user | |
| GET | `/users/search?name=` | user | **SQLi**. User: `name, username`. Admin: semua kolom |
| POST | `/tools/ping` | user | **Command injection** (`{ "host": "..." }`) |
| GET | `/admin/users` | admin | Lihat semua |
| PATCH | `/admin/users/:id/role` | admin | `{ "role": "user"\|"admin" }` |
| DELETE | `/admin/users/:id` | admin | |

## Deploy Vercel
- Backend: root `backend/`, set env `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`. (`vercel.json` sudah ada.) Catatan: command injection di serverless Vercel terbatas (binary `ping` mungkin tidak tersedia, filesystem read-only), tetapi injeksi shell tetap bisa dieksekusi (mis. `; id`).
- Frontend: root `frontend/`, set `NEXT_PUBLIC_API_URL` ke URL backend.

## Akun
Admin: `muhammadra2` (Muhammad Rafif Batubara) dan `haikalgi` (Haikal Ghiffari Inzaghi). Lainnya `user`. Data seed awal menggunakan email `username@gmail.com` dan password sesuai list pass; akun baru dari halaman Sign Up menggunakan email yang diinput user.

## Fitur Halaman Frontend
- `/` (Login): login dengan `username` dan `password`. Jika klik **Back to login** dari dashboard, sesi tetap aktif dan kolom login terisi ulang otomatis (tersedia tombol **Back to dashboard**); **Logout** menghapus sesi.
- `/signup`: registrasi akun baru (`name`, `username`, `email`, `password`).
- `/dashboard`: pencarian mahasiswa (`/users/search`), network check ping (`/tools/ping`), serta Admin Panel (lihat semua user, ubah role, hapus akun) khusus role `admin`.
