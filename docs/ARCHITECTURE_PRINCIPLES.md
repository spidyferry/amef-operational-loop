# Architecture Principles — ParkEase AMEF Reference Implementation

Prinsip arsitektur berikut wajib dipatuhi di seluruh tahap pengembangan ParkEase.

## 1. Modular Monolith

Aplikasi dibangun sebagai **modular monolith** — satu deployable unit dengan modul-modul yang memiliki batas yang jelas. Bukan microservices, bukan big ball of mud.

Setiap modul memiliki:

- domain logic yang terenkapsulasi;
- public interface yang eksplisit;
- dependency ke modul lain hanya melalui public interface.

## 2. Strict Module Boundaries

Modul tidak boleh mengakses internal modul lain. Komunikasi antar modul hanya melalui:

- public function/method yang diekspor;
- event melalui transactional outbox;
- command yang ditangani oleh modul pemilik.

Import langsung ke internal modul lain dilarang.

## 3. Domain Logic Tidak Berada di React Component

React component hanya untuk presentasi dan interaksi pengguna. Domain logic (Qualification, Evaluation, Reasoning, Learning) harus berada di modul domain, bukan di component atau hook UI.

Component tidak boleh:

- menghitung Candidate State;
- menghitung Occupancy Ratio;
- menjalankan Qualification;
- menghasilkan Evidence;
- menghasilkan Estimate;
- menilai Sufficiency.

## 4. API Route Tidak Mengakses Prisma Langsung

API route adalah lapisan transport. API route harus mendelegasikan ke modul domain atau application service.

API route tidak boleh:

- memanggil `prisma.*` langsung;
- menulis query database kompleks;
- mengandung domain logic.

API route boleh:

- memvalidasi input dengan Zod;
- memanggil application service atau domain module;
- mengembalikan response HTTP.

## 5. UI Tidak Menghitung AMEF Outcome

UI hanya menampilkan hasil yang sudah dihitung oleh backend. UI tidak boleh:

- menggabungkan Evidence;
- menghitung Candidate State dari raw data;
- menentukan Safe Abstention;
- melakukan Reasoning client-side;
- memodifikasi Evidence atau Estimate.

## 6. Database adalah Authoritative Source

PostgreSQL adalah satu-satunya authoritative source of truth. Tidak ada state penting yang hanya ada di memory, file, atau cache yang tidak dapat dibangun ulang dari database.

Cache boleh digunakan untuk performa, tetapi harus dapat di-invalidate dan dibangun ulang dari database.

## 7. Append-Oriented History

History dipertahankan dengan pola append-oriented. Record yang merepresentasikan kejadian (Observation, Evidence, Evaluation Result, Reasoning Episode, Estimate) tidak dihapus atau dimodifikasi.

Koreksi dilakukan dengan membuat record baru, bukan mengubah record lama. Lihat AMEF_GUARDRAILS.md Section 3.

## 8. Immutable Process Result

Hasil dari setiap proses AMEF (Qualification, Evaluation, Reasoning, Learning) bersifat immutable setelah dibentuk. Jika ada kesalahan, buat record baru dengan referensi ke record lama — jangan ubah record lama.

## 9. Explicit Transaction Boundary

Setiap operasi yang mengubah state harus berada dalam transaction boundary yang eksplisit. Tidak ada implicit auto-commit untuk operasi multi-step.

Transactional outbox wajib digunakan ketika satu logical operation harus mengubah database dan mengirim event secara atomik.

## 10. Idempotent Command Handling

Setiap command handler harus idempotent. Command yang sama yang dikirim dua kali tidak boleh menghasilkan efek ganda.

Gunakan idempotency key atau unique constraint untuk mencegah duplikasi.

## 11. Transactional Outbox

Event yang harus dikirim ke sistem eksternal atau worker ditulis ke **transactional outbox** dalam transaction yang sama dengan perubahan data. Worker membaca outbox dan mengirim event.

Ini menjamin bahwa tidak ada event yang hilang jika sistem crash antara commit database dan pengiriman event.

## 12. No Cloud-Only Dependency

Aplikasi tidak boleh memiliki ketergantungan wajib pada:

- Supabase;
- Firebase;
- Vercel Database;
- Vercel Blob;
- layanan autentikasi cloud;
- database cloud;
- layanan proprietary Bolt.

Semua layanan harus dapat dijalankan lokal melalui Docker Compose. Lihat DOCKER_REQUIREMENTS.md.

## 13. Docker-First Development

Development dan deployment utama dilakukan melalui Docker Compose. Developer harus dapat:

```
docker compose up --build
```

dan mendapatkan aplikasi yang berjalan lengkap dengan database dan artifact storage.

## 14. Test-First untuk Critical Semantic Invariants

Critical Semantic Invariants dari AMEF (lihat AMEF_GUARDRAILS.md) harus memiliki test yang memverikasi mereka. Test ini ditulis sebelum atau bersamaan dengan implementasi.

Invariant yang wajib diuji:

- Observation immutability;
- Correction membuat Observation baru;
- Evidence hanya dari Qualification;
- Evaluation tidak memodifikasi Evidence;
- Satu Reasoning Episode menghasilkan tepat satu Estimate atau Safe Abstention;
- Technical failure menghasilkan neither;
- Tidak ada S5;
- Knowledge tidak memenuhi Sufficiency sendirian;
- Configuration Bundle immutable per episode;
- Historical records tidak dihitung ulang dengan Configuration terbaru.
