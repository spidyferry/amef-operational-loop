# AGENTS.md — ParkEase AMEF Reference Implementation

Instruksi wajib untuk setiap AI coding agent yang bekerja di repository ini.

## 1. Baca Dokumentasi Sebelum Bekerja

Sebelum melakukan perubahan apa pun, agent wajib:

1. Membaca **seluruh dokumen** di folder `docs/`.
2. Membaca `docs/IMPLEMENTATION_STATUS.md` untuk mengetahui progress terakhir.
3. Memeriksa schema dan migration terakhir (jika sudah ada) untuk memahami state database saat ini.

## 2. Jangan Menghapus Fitur yang Sudah Selesai

Fitur yang sudah ditandai COMPLETED di `IMPLEMENTATION_STATUS.md` tidak boleh dihapus atau dilemahkan tanpa persetujuan eksplisit. Jika perubahan diperlukan, dokumentasikan alasannya.

## 3. Jangan Mengubah AMEF Guardrails

Aturan di `docs/AMEF_GUARDRAILS.md` bersifat non-negotiable. Jangan:

- menambah S5;
- mengubah empat foundational AMEF representations;
- mengubah empat AMEF processes;
- mengizinkan Evidence dibuat tanpa Qualification;
- mengizinkan Reasoning Episode menghasilkan lebih dari satu Estimate;
- atau melanggar aturan immutability manapun.

## 4. Hanya Ubah Scope yang Diminta

Jangan melakukan refactoring, penambahan fitur, atau perubahan di luar scope prompt yang diberikan. Perubahan kecil yang diperlukan untuk membuat scope prompt berfungsi diperbolehkan, tetapi jangan meluas.

## 5. Tambahkan Test

Setiap implementasi wajib disertai test. Critical Semantic Invariants dari AMEF wajib memiliki test yang memverifikasinya. Lihat `docs/ARCHITECTURE_PRINCIPLES.md` Section 14.

## 6. Jalankan Validation

Sebelum menandai tahap sebagai selesai, jalankan validasi sesuai `docs/DEFINITION_OF_DONE.md`:

1. TypeScript check
2. Lint
3. Test
4. Build
5. Migration (jika ada)
6. Periksa `.env.example`
7. Periksa dokumentasi
8. Perbarui `IMPLEMENTATION_STATUS.md`

## 7. Perbarui Progress Ledger

Setelah tahap selesai, tambahkan baris baru di `docs/IMPLEMENTATION_STATUS.md` dengan:

- nomor prompt;
- phase;
- scope;
- status;
- migrations, routes, APIs, tests yang dibuat;
- known limitations;
- completed at.

**Jangan menghapus riwayat sebelumnya.**

## 8. Laporkan File yang Diubah

Setelah selesai, berikan laporan yang mencakup:

- file yang dibuat atau diubah;
- keputusan arsitektur yang dibuat;
- validasi yang dijalankan dan hasilnya;
- known limitations;
- dependency untuk prompt berikutnya.

## 9. Docker-First

Ingat bahwa aplikasi harus dapat dijalankan dengan `docker compose up --build` tanpa layanan cloud. Lihat `docs/DOCKER_REQUIREMENTS.md`.

## 10. Keamanan

Ikuti `docs/SECURITY_BASELINE.md`. Tidak ada hardcoded secret, validasi input wajib, dan otorisasi dilakukan server-side.
