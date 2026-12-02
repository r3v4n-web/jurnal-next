'use client';
import { useState } from 'react';
import { IconClock, IconList, IconPen, IconUser } from './Icons';

const IconBook = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
const ArrowR = () => (<svg {...svg} className="arr arr-r"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>);
const ArrowL = () => (<svg {...svg} className="arr arr-l"><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></svg>);
const Check = () => (<svg {...svg} className="arr"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);

const STEPS = [
  {
    icon: IconBook,
    title: (n) => `Selamat datang, ${n}!`,
    text: 'Jurnal Prakerin membantu kamu mencatat absen dan kegiatan prakerin setiap hari. Yuk kenalan dengan fiturnya, cuma sekitar satu menit.',
  },
  {
    icon: IconClock,
    title: () => 'Absen dengan foto',
    text: 'Jam tercatat otomatis dari server, jadi tidak perlu diisi sendiri.',
    points: ['Tekan Absen datang saat tiba, lalu ambil foto selfie', 'Tekan Absen pulang saat selesai', 'Tidak masuk? Tekan Libur hari ini'],
  },
  {
    icon: IconPen,
    title: () => 'Tulis jurnal harian',
    text: 'Catat apa yang kamu kerjakan lewat menu Tambah jurnal.',
    points: ['Isi tanggal, jam datang dan pulang, serta kegiatan', 'Lampirkan foto sebagai bukti', 'Satu hari satu jurnal, bisa diedit atau dihapus'],
  },
  {
    icon: IconList,
    title: () => 'Lihat riwayat',
    text: 'Semua catatanmu tersimpan rapi dan mudah dicari.',
    points: ['Riwayat absensi ada di halaman Absensi', 'Riwayat jurnal ada di menu Riwayat', 'Cari tanggal atau kegiatan lewat kolom pencarian di atas'],
  },
  {
    icon: IconUser,
    title: () => 'Lengkapi profilmu',
    text: 'Boleh dikosongkan dulu, nanti bisa diisi di menu Profil.',
    profile: true,
  },
];

export default function Onboarding({ name, P, onFinish, onSkip }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [f, setF] = useState({ nis: P.nis, kelas: P.kelas, tempat: P.tempat, pemb: P.pemb, mulai: P.mulai, selesai: P.selesai });
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const s = STEPS[i];
  const Icon = s.icon;
  const last = i === STEPS.length - 1;
  const go = (n) => { setDir(n > i ? 1 : -1); setI(n); };
  const first = (name || '').split(' ')[0] || 'siswa';

  return (
    <div className="onb" role="dialog" aria-modal="true" aria-label="Panduan penggunaan">
      <div className="onbcard">
        <div className="onbtop">
          <span className="onbstep">Langkah {i + 1} dari {STEPS.length}</span>
          <button type="button" className="btn ghost sm onbskip" id="onbSkip" onClick={onSkip}>Lewati</button>
        </div>

        <div className={'onbbody ' + (dir > 0 ? 'next' : 'prev')} key={i}>
          <div className="onbico"><Icon /></div>
          <h2 id="onbTitle">{s.title(first)}</h2>
          {s.text && <p>{s.text}</p>}
          {s.points && (
            <ul>
              {s.points.map((t) => (
                <li key={t}><span className="tick">✓</span><span>{t}</span></li>
              ))}
            </ul>
          )}
          {s.profile && (
            <div className="onbform g2">
              <div><label>NIS</label><input id="oNis" value={f.nis} onChange={up('nis')} /></div>
              <div><label>Kelas / jurusan</label><input id="oKelas" placeholder="Contoh: XII TKJ 1" value={f.kelas} onChange={up('kelas')} /></div>
              <div><label>Tempat prakerin</label><input id="oTempat" value={f.tempat} onChange={up('tempat')} /></div>
              <div><label>Pembimbing lapangan</label><input id="oPemb" value={f.pemb} onChange={up('pemb')} /></div>
              <div><label>Tanggal mulai</label><input type="date" id="oMulai" value={f.mulai} onChange={up('mulai')} /></div>
              <div><label>Tanggal selesai</label><input type="date" id="oSelesai" value={f.selesai} onChange={up('selesai')} /></div>
            </div>
          )}
        </div>

        <div className="onbfoot">
          <div className="onbdots">
            {STEPS.map((_, k) => <i key={k} className={k === i ? 'on' : k < i ? 'done' : ''} />)}
          </div>
  
          <div className="onbact">
            {i > 0 && <button type="button" className="btn ghost" id="onbBack" onClick={() => go(i - 1)}><ArrowL />Kembali</button>}
            <button type="button" className={'btn' + (last ? ' fin' : '')} id="onbNext" onClick={() => (last ? onFinish(f) : go(i + 1))}>
              {last ? <>Mulai sekarang<Check /></> : <>Lanjut<ArrowR /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
