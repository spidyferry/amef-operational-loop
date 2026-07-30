# Docker Requirements — ParkEase AMEF Reference Implementation

Dokumen ini menetapkan persyaratan Docker untuk ParkEase. Semua persyaratan wajib dipenuhi agar aplikasi dapat dijalankan dan di-deploy secara lokal tanpa layanan cloud.

## 1. Perintah Utama

Aplikasi harus dapat dijalankan dengan:

```
docker compose up --build
```

Perintah ini harus:

- membangun seluruh image aplikasi;
- menjalankan semua service yang dibutuhkan;
- menginisialisasi database dan artifact storage;
- menyajikan aplikasi di port yang dapat diakses.

## 2. Layanan Lokal Utama

| Service      | Fungsi                                      |
| ------------ | ------------------------------------------- |
| `app`        | Aplikasi Next.js                            |
| `postgres`   | Database PostgreSQL                         |
| `minio`      | Penyimpanan Artifact                        |
| `minio-init` | Inisialisasi bucket MinIO                   |
| `worker`     | Background processing, ditambahkan bertahap |

## 3. Persyaratan Wajib

### Database

- Menggunakan **PostgreSQL**, bukan SQLite.
- Versi image dipasang secara eksplisit (lihat Section 5).

### Artifact Storage

- Menggunakan **MinIO** untuk local Artifact Storage.
- MinIO menggantikan Vercel Blob, Supabase Storage, atau layanan cloud lain.
- Bucket diinisialisasi oleh service `minio-init`.

### Volumes

- Menggunakan **named volumes** untuk persistensi data.
- Tidak menggunakan anonymous volumes atau bind mounts untuk data persisten.

### Health Checks

- Setiap service memiliki health check.
- `app` menunggu `postgres` dan `minio` sehat sebelum start.
- `worker` menunggu `postgres` sehat sebelum start.

### Environment

- File `.env.example` disediakan dengan semua variable yang dibutuhkan.
- Tidak ada hardcoded secret di image atau compose file.
- Secret dibaca dari environment variable.

### Independence

- Tidak bergantung pada layanan Bolt setelah diekspor.
- Tidak bergantung pada Supabase, Firebase, atau Vercel services.
- Semua layanan dapat berjalan offline setelah image dibangun.

### Image Tags

- Menggunakan **pinned image tags** — tidak menggunakan `latest`.
- Versi setiap image ditulis secara eksplisit di `docker-compose.yml`.

## 4. Kompatibilitas Platform

Docker setup harus mendukung:

- Linux
- macOS
- Docker Desktop pada Windows

## 5. Contoh Image Tags (Pinned)

Berikut contoh image tags yang dipasang eksplisit. Versi aktual mengikuti versi yang divalidasi saat implementasi.

| Service      | Image                 | Tag (contoh)                   |
| ------------ | --------------------- | ------------------------------ |
| `app`        | Built from Dockerfile | —                              |
| `postgres`   | `postgres`            | `16-alpine`                    |
| `minio`      | `quay.io/minio/minio` | `RELEASE.2024-xx-xxTxx-xx-xxZ` |
| `minio-init` | `minio/mc`            | `RELEASE.2024-xx-xxTxx-xx-xxZ` |
| `worker`     | Built from Dockerfile | —                              |

## 6. Prosedur yang Harus Tersedia

### Backup

```
docker compose exec postgres pg_dump -U <user> <dbname> > backup.sql
```

### Reset

```
docker compose down -v
docker compose up --build
```

### Migration

```
docker compose exec app npx prisma migrate deploy
```

### Seed

```
docker compose exec app npx prisma db seed
```

### Test

```
docker compose exec app npm test
```

## 7. Struktur File Docker

File-file berikut harus ada di root proyek:

- `Dockerfile` — build image aplikasi Next.js.
- `docker-compose.yml` — definisi semua service.
- `.dockerignore` — mengecualikan `node_modules`, `.next`, `.env`, dll.
- `.env.example` — template environment variable.

## 8. Urutan Start Service

1. `postgres` — start, lalu health check.
2. `minio` — start, lalu health check.
3. `minio-init` — inisialisasi bucket, lalu exit.
4. `app` — start setelah `postgres` dan `minio` sehat.
5. `worker` — start setelah `postgres` sehat (ditambahkan bertahap).
