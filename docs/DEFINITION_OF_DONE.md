# Definition of Done — ParkEase AMEF Reference Implementation

Satu tahap (prompt) hanya boleh dianggap selesai jika **semua** kriteria berikut terpenuhi.

## Kriteria Wajib

1. **Scope prompt telah diimplementasikan**
   Semua yang diminta oleh prompt telah dibuat sesuai spesifikasi.

2. **Tidak ada Critical Semantic Invariant yang dilanggar**
   Semua aturan di `AMEF_GUARDRAILS.md` dipatuhi. Jika ada pengecualian, harus didokumentasikan dan disetujui.

3. **TypeScript lulus**
   `npx tsc --noEmit` tidak menghasilkan error.

4. **Lint lulus**
   Linting tidak menghasilkan error. Warning boleh ada tetapi harus dijustifikasi.

5. **Test yang relevan lulus**
   Semua test yang relevan dengan scope prompt lulus. Critical Semantic Invariants memiliki test.

6. **Build lulus**
   `npm run build` atau `next build` menghasilkan build yang sukses.

7. **Migration valid**
   Jika prompt menambah atau mengubah schema, migration Prisma valid dan dapat dijalankan.

8. **`.env.example` diperbarui**
   Semua environment variable baru ditambahkan ke `.env.example` dengan nilai placeholder yang jelas.

9. **Dokumentasi diperbarui**
   Dokumen di `docs/` yang terkenal perubahan diperbarui. `IMPLEMENTATION_STATUS.md` wajib diperbarui.

10. **`IMPLEMENTATION_STATUS.md` diperbarui**
    Baris baru ditambahkan untuk prompt yang selesai dengan status, scope, dan tanggal. Riwayat sebelumnya tidak dihapus.

## Urutan Validasi

Validasi dijalankan dalam urutan berikut sebelum menandai tahap sebagai COMPLETED:

1. TypeScript check
2. Lint
3. Test
4. Build
5. Migration (jika ada)
6. Periksa `.env.example`
7. Periksa dokumentasi
8. Perbarui `IMPLEMENTATION_STATUS.md`

## Jika Salah Satu Gagal

Jika salah satu kriteria tidak terpenuhi, tahap **tidak boleh** ditandai sebagai COMPLETED. Status harus tetap IN_PROGRESS atau BLOCKED dengan catatan di Known Limitations.
