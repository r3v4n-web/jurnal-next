'use client';
import { useState } from 'react';
import { IconClock, IconIn, IconList, IconOut, IconPen } from './Icons';

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
const ArrowR = () => (<svg {...svg} className="arr arr-r"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>);
const ArrowL = () => (<svg {...svg} className="arr arr-l"><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></svg>);
const Check = () => (<svg {...svg} className="arr"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);

const STEPS = [
  {
    visual: 'menu',
    title: (n) => `Selamat datang, ${n}!`,
    text: 'Jurnal Prakerin membantu kamu mencatat absen dan kegiatan prakerin setiap hari. Yuk kenalan dengan fiturnya, cuma sekitar satu menit.',
  },
  {
    visual: 'absen',
    title: () => 'Absen datang sampai pulang',
    text: 'Jam tercatat otomatis dari server, jadi tidak perlu diisi sendiri. Fotonya harus langsung dari kamera.',
    points: ['Tekan Absen datang saat tiba, lalu ambil selfie dari kamera', 'Saat selesai, tekan Absen pulang (harus sebelum menulis jurnal)', 'Tidak masuk? Tekan Libur hari ini'],
  },
  {
    visual: 'menu',
    title: () => 'Urutan yang benar tiap hari',
    text: 'Ikuti alur ini supaya jam di jurnalmu selalu cocok dengan absen.',
    points: ['Pagi: absen datang dengan foto', 'Selama prakerin: catat apa yang kamu kerjakan', 'Selesai: absen pulang', 'Sebelum hari berganti: tulis jurnal hari itu'],
  },
  {
    visual: 'jurnal',
    title: () => 'Tulis jurnal setelah absen pulang',
    text: 'Buka menu Tambah jurnal setelah absen pulang dan sebelum hari berganti.',
    points: ['Jam datang dan pulang terisi otomatis dari riwayat absenmu', 'Isi kegiatan dan lampirkan foto bukti dari galeri atau kamera', 'Satu hari satu jurnal, bisa diedit atau dihapus'],
  },
  {
    visual: 'riwayat',
    title: () => 'Lihat riwayat',
    text: 'Semua catatanmu tersimpan rapi dan mudah dicari.',
    points: ['Riwayat absensi ada di halaman Absensi', 'Riwayat jurnal ada di menu Riwayat', 'Cari tanggal atau kegiatan lewat kolom pencarian di atas'],
  },
  {
    visual: 'profil',
    title: () => 'Lengkapi profilmu',
    text: 'Boleh dikosongkan dulu, nanti bisa diisi di menu Profil.',
    profile: true,
  },
];

// Pratinjau kecil layar aslinya di bagian atas kartu.
function Visual({ kind, first }) {
  if (kind === 'menu') return (
    <>
      <div className="mt t1"><IconClock /><span>Absensi</span></div>
      <div className="mt t2"><IconPen /><span>Tambah</span></div>
      <div className="mt t3"><IconList /><span>Riwayat</span></div>
    </>
  );
  if (kind === 'absen') return (
    <>
      <div className="mt t1"><IconIn /><small>Masuk</small><b>07:58</b></div>
      <div className="mt t2"><IconOut /><small>Pulang</small><b>16:03</b></div>
    </>
  );
  if (kind === 'jurnal') return (
    <div className="mt wide">
      <div className="col"><small>Rabu, 2 Desember</small><i className="ln" /><i className="ln s" /></div>
      <span className="ph" />
    </div>
  );
  if (kind === 'riwayat') return (
    <div className="mt wide">
      <div className="col">
        <div className="rw"><small>2 Des</small><i className="ln" /></div>
        <div className="rw"><small>1 Des</small><i className="ln s" /></div>
        <div className="rw"><small>30 Nov</small><i className="ln" /></div>
      </div>
    </div>
  );
  return (
    <div className="mt wide">
      <span className="av2">{(first[0] || 'S').toUpperCase()}</span>
      <div className="col"><small>Profil siswa</small><i className="ln" /><i className="ln s" /></div>
    </div>
  );
}

export default function Onboarding({ name, P, onFinish, onSkip }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [f, setF] = useState({ nis: P.nis, kelas: P.kelas, tempat: P.tempat, pemb: P.pemb, mulai: P.mulai, selesai: P.selesai });
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const s = STEPS[i];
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

        <div className={'onbhero ' + (dir > 0 ? 'next' : 'prev')} key={'h' + i} aria-hidden="true">
          <Visual kind={s.visual} first={first} />
        </div>

        <div className={'onbbody ' + (dir > 0 ? 'next' : 'prev')} key={i}>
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
