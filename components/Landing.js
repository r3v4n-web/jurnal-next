'use client';
import { IconIn, IconClock, IconPen, IconList, IconCal, IconFlame, IconDownload, IconShield } from './Icons';

const BARIS_1 = ['Prakerin', 'lancar,'];
const BARIS_2 = ['jurnal', 'anti', 'telat.'];

const FITUR = [
  [IconIn, 'Absen selfie', 'Datang dan pulang dengan foto dari kamera, jam diambil dari server WIB.'],
  [IconPen, 'Jurnal harian', 'Tulis kegiatan, jam kerja, dan lampirkan foto bukti dalam satu form.'],
  [IconList, 'Riwayat & pencarian', 'Cari berdasarkan tanggal atau kegiatan, lalu filter 7 hari atau bulan ini.'],
  [IconCal, 'Kalender kehadiran', 'Lihat hari hadir, libur, dan hari yang sudah ada jurnalnya sekilas.'],
  [IconFlame, 'Streak hadir', 'Hitung hari berturut-turut kamu absen supaya makin semangat.'],
  [IconClock, 'Progres prakerin', 'Pantau sudah hari ke berapa dari total masa prakerinmu.'],
  [IconDownload, 'Ekspor CSV', 'Unduh absensi dan jurnal untuk bahan laporan akhir.'],
  [IconShield, 'Data aman', 'Data tiap siswa terkunci, hanya kamu yang bisa membukanya.'],
];

const LANGKAH = [
  ['Buat akun', 'Daftar dengan email, lengkapi profil prakerinmu.'],
  ['Absen tiap hari', 'Ambil foto saat datang dan pulang.'],
  ['Isi jurnal', 'Catat kegiatan sebelum pulang, laporan akhir tinggal ekspor.'],
];

const MOTES = Array.from({ length: 18 }, (_, i) => ({
  l: `${(i * 29 + 6) % 100}%`,
  s: 4 + (i % 4) * 3,
  d: 12 + (i % 5) * 3,
  w: (i * 1.7) % 12,
}));

export default function Landing({ go, leaving }) {
  const kata = (w, i, extra = '') => (
    <span key={w + i} className={'w ' + extra} style={{ '--i': i }}>{w}</span>
  );

  return (
    <section id="landing" className={leaving ? 'leaving' : ''}>
      <div className="sunbeam" aria-hidden="true" />
      <div className="motes" aria-hidden="true">
        {MOTES.map((m, i) => (
          <i key={i} style={{ left: m.l, width: m.s, height: m.s, animationDuration: `${m.d}s`, animationDelay: `-${m.w}s` }} />
        ))}
      </div>

      <div className="nav">
        <div className="logo glass"><i></i>Jurnal Prakerin</div>
        <div className="navr glass">
          <a data-go="login" onClick={() => go('login')}>Login</a>
          <button className="pill" data-go="daftar" onClick={() => go('daftar')}>Sign in</button>
        </div>
      </div>

      <div className="hero">
        <h1>
          {BARIS_1.map((w, i) => kata(w, i))}
          <br />
          {BARIS_2.map((w, i) => kata(w, i + BARIS_1.length))}
        </h1>
        <p>Absen dulu, lalu tulis kegiatan hari ini. Kalau rajin dicatat, laporan akhir jadi lebih gampang.</p>
        <div className="row">
          <button className="pill" data-go="login" onClick={() => go('login')}>Login</button>
          <button className="pill line" data-go="daftar" onClick={() => go('daftar')}>Sign in</button>
        </div>
      </div>

      <div className="lsec">
        <h2>Semua yang kamu butuh selama prakerin</h2>
        <div className="fgrid">
          {FITUR.map(([Icon, t, d]) => (
            <div className="fbox glass" key={t}>
              <Icon /><b>{t}</b><p>{d}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lsec">
        <h2>Cara pakainya</h2>
        <div className="steps">
          {LANGKAH.map(([t, d], i) => (
            <div className="step glass" key={t}>
              <span className="sn">{i + 1}</span><b>{t}</b><p>{d}</p>
            </div>
          ))}
        </div>
        <div className="cta glass">
          <b>Siap mulai?</b>
          <button className="pill" onClick={() => go('daftar')}>Buat akun gratis</button>
        </div>
      </div>
    </section>
  );
}
