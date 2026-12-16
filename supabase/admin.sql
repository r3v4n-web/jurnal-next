-- =====================================================================
--  MEMBUAT AKUN ADMIN (melihat riwayat semua siswa, hanya-baca)
--
--  LANGKAH 1 - Buat akunnya (pilih salah satu):
--    a) Lewat Supabase Dashboard: Authentication > Users > Add user >
--       Create new user. Isi email dan password, centang "Auto Confirm User".
--    b) Atau daftar biasa lewat halaman Sign in di web ini.
--
--  LANGKAH 2 - Jalankan SQL di bawah (SQL Editor > New query > Run).
--    Ganti emailnya dengan email akun admin tadi.
-- =====================================================================

update public.profil
   set role = 'admin'
 where email = 'admin@sekolah.sch.id';

-- Cek hasilnya: harus muncul 1 baris dengan role = admin.
select id, nama_lengkap, email, role from public.profil where role = 'admin';

-- Jika muncul error 'column "role" does not exist', jalankan dulu
-- seluruh isi supabase/schema.sql, lalu ulangi langkah 2.

-- Catatan keamanan:
--  * Peran hanya bisa diubah lewat SQL Editor ini. Siswa tidak bisa
--    mengangkat dirinya sendiri dari aplikasi.
--  * Admin hanya bisa MELIHAT data (tidak bisa mengubah atau menghapus).
--  * Untuk guru pembimbing yang tampilannya sama, gunakan role = 'pembimbing'.
--  * Mencabut akses admin:
--      update public.profil set role = 'siswa' where email = 'admin@sekolah.sch.id';
