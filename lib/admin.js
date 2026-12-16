import { supabase } from './supabase';
import { sign } from './data';

const t5 = (t) => (t ? t.slice(0, 5) : '');

// Supabase membatasi 1000 baris per permintaan, jadi diambil bertahap.
async function all(table, cols) {
  const out = [];
  const size = 1000;
  for (let from = 0; from < 50000; from += size) {
    const { data, error } = await supabase.from(table).select(cols)
      .order('tanggal', { ascending: false }).order('id')
      .range(from, from + size - 1);
    if (error) throw error;
    out.push(...data);
    if (data.length < size) break;
  }
  return out;
}

// Memuat data seluruh siswa. Hanya berhasil untuk akun admin/pembimbing (diatur RLS di Supabase).
export async function loadAdmin() {
  const [pr, ab, ju] = await Promise.all([
    supabase.from('profil')
      .select('id,nama_lengkap,email,role,nis,kelas,tempat_prakerin,pembimbing,tanggal_mulai,tanggal_selesai')
      .order('nama_lengkap'),
    all('absensi', 'id,user_id,tanggal,jam_datang,jam_pulang,libur,foto_datang,foto_pulang,updated_at'),
    all('jurnal', 'id,user_id,tanggal,jam_datang,jam_pulang,kegiatan,foto,updated_at'),
  ]);
  if (pr.error) throw pr.error;
  return {
    S: pr.data.filter((p) => p.role === 'siswa').map((p) => ({
      id: p.id, nama: p.nama_lengkap, email: p.email || '', nis: p.nis || '', kelas: p.kelas || '',
      tempat: p.tempat_prakerin || '', pemb: p.pembimbing || '', mulai: p.tanggal_mulai || '', selesai: p.tanggal_selesai || '',
    })),
    A: ab.map((a) => ({
      id: a.id, uid: a.user_id, date: a.tanggal, in: t5(a.jam_datang), out: t5(a.jam_pulang), libur: a.libur,
      inPath: a.foto_datang || '', outPath: a.foto_pulang || '', upd: a.updated_at || '',
    })),
    J: ju.map((j) => ({
      id: j.id, uid: j.user_id, date: j.tanggal, in: t5(j.jam_datang), out: t5(j.jam_pulang), act: j.kegiatan,
      photoPath: j.foto || '', upd: j.updated_at || '',
    })),
  };
}

export const signPhotos = (bucket, paths) => sign(bucket, paths);
