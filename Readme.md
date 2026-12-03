# Technical Test - PT Garuda Cyber Indonesia - Sakti Pardano

Hallo tim Reviewer,

Terimakasih sudah memberikan kesempatan untuk mengikuti technical test ini. Saya berusaha untuk sebisa mungkin mengerjakan test ini sesuai dengan requirements yang ada dan fokus pada kode yang bersih, dan alur yang mudah untuk dipahami.

Berikut tech-stack yang saya gunakan pada projek ini:

| Layer         | Teknologi                                                                |
| ------------- | ------------------------------------------------------------------------ |
| **Backend**   | PHP ^8.2, Laravel ^12.0, Laravel Sanctum ^4.0                            |
| **Frontend**  | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, DaisyUI 5 |
| **Database**  | MySQL 8.0                                                                |
| **Container** | Docker & Docker Compose                                                  |

---

## Akun Reviewer (Seeder)

Database seeder (`ReviewerSeeder`) otomatis membuat akun siap pakai beserta **30 dummy posts** (6 halaman pagination) untuk keperluan pengujian:

- **Email**: `reviewer@example.com`
- **Password**: `password123`

---

## Cara Menjalankan Aplikasi

### Menggunakan Docker Compose (Direkomendasikan)

Pastikan **Docker Desktop** sudah berjalan, lalu jalankan perintah berikut di root repository:

```bash
docker compose up --build
```

Perintah di atas akan otomatis:

- Menjalankan **MySQL 8.0** (port host `3307` → container `3306`)
- Menjalankan **Laravel** di `http://localhost:8000` (beserta `storage:link` dan `migrate --seed`)
- Menjalankan **Next.js** di `http://localhost:3000`

Untuk menghentikan container:

```bash
docker compose down
```

_(Tambahkan `-v` jika ingin mereset volume database dan storage.)_

---

### Menjalankan Secara Manual (Lokal)

#### 1. Backend (`/laravel`)

Prasyarat: PHP >= 8.2, Composer, dan MySQL.

```bash
cd laravel
composer install
cp .env.example .env
php artisan key:generate
```

Sesuaikan konfigurasi database di `laravel/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=test_post
DB_USERNAME=root
DB_PASSWORD=
```

Lalu jalankan migrasi, seeder, symlink storage, dan server:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Backend API akan berjalan di `http://localhost:8000`.

#### 2. Frontend (`/nextjs`)

Prasyarat: Node.js >= 20 dan npm.

```bash
cd nextjs
npm install
```

Buat file `.env.local` di dalam folder `nextjs/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Jalankan development server:

```bash
npm run dev
```

Frontend dapat diakses di `http://localhost:3000`.

---

## Struktur Proyek

```text
garudacyber-tech-test/
├── laravel/             # Backend REST API (Laravel + Sanctum)
├── nextjs/              # Frontend Web App (Next.js App Router + DaisyUI)
├── docker-compose.yml   # Orkestrasi MySQL, Laravel, dan Next.js
└── README.md
```

---

## Daftar Endpoint API

| Method   | Endpoint            | Auth  | Keterangan                                 |
| -------- | ------------------- | ----- | ------------------------------------------ |
| `POST`   | `/api/register`     | Tidak | Registrasi user baru & mengembalikan token |
| `POST`   | `/api/login`        | Tidak | Login user & mengembalikan token           |
| `POST`   | `/api/logout`       | Ya    | Revoke token aktif                         |
| `GET`    | `/api/posts?page=1` | Ya    | Daftar post (pagination 5 per halaman)     |
| `GET`    | `/api/posts/{id}`   | Ya    | Detail post                                |
| `POST`   | `/api/posts`        | Ya    | Membuat post baru (`multipart/form-data`)  |
| `PUT`    | `/api/posts/{id}`   | Ya    | Mengedit post milik sendiri                |
| `DELETE` | `/api/posts/{id}`   | Ya    | Menghapus post milik sendiri               |

---

## Catatan Teknis

- **Upload Gambar pada Update Post**: Karena Saya menambahkan upload gambar dan PHP/Laravel tidak mem-parsing `multipart/form-data` secara native pada request `PUT`, frontend mengirim request `POST /api/posts/{id}` dengan field `_method=PUT` (method spoofing Laravel). File disimpan di disk `public` (`storage/app/public/posts`) dan diakses melalui `image_url`.
- **Autentikasi & HTTP Status Code**: Endpoint yang terproteksi menggunakan middleware `auth:sanctum` dengan header `Authorization: Bearer <token>`. API mengembalikan status code sesuai skenario (`200`, `201`, `401`, `403`, `404`, `422`).
- **Port MySQL Docker (`3307:3306`)**: Port host MySQL di `docker-compose.yml` dipetakan ke `3307` agar tidak bentrok apabila di komputer reviewer sudah berjalan MySQL lokal pada port `3306`.
- **Rich Text Content**: Konten post menggunakan HTML editor pada frontend dan disanitasi sebelum dirender untuk mencegah XSS.
