'use client';
import { useCallback, useEffect, useState } from 'react';
import AbsenPage from './AbsenPage';
import JurnalForm from './JurnalForm';
import RiwayatJurnal from './RiwayatJurnal';
import Profil from './Profil';
import Beranda from './Beranda';
import Onboarding from './Onboarding';
import AdminPanel from './AdminPanel';
import { IconClock, IconHome, IconList, IconLogout, IconPen, IconUser } from './Icons';
import * as db from '@/lib/data';
import { initials, todayWIB } from '@/lib/utils';

const NAV = [
  ['beranda', 'Beranda', 'Beranda', IconHome],
  ['absen', 'Absensi', 'Absensi', IconClock],
  ['form', 'Tambah jurnal', 'Tambah', IconPen],
  ['jurnal', 'Riwayat jurnal', 'Riwayat', IconList],
  ['profil', 'Profil', 'Profil', IconUser],
];

export default function AppShell({ user, onLogout }) {
  const uid = user.id;
  const [data, setData] = useState(null); // { P, A, J }
  const [loadErr, setLoadErr] = useState('');
  const [toast, setToast] = useState('');
  const [page, setPage] = useState('beranda');
  const [editId, setEditId] = useState(null);
  const [qRaw, setQRaw] = useState('');
  const q = qRaw.trim().toLowerCase();
  const [onb, setOnb] = useState(false);
  const [onbChecked, setOnbChecked] = useState(false);

  const reload = useCallback(async () => {
    try { setData(await db.loadAll(uid)); setLoadErr(''); }
    catch (e) { setLoadErr(e.message || 'Gagal memuat data.'); }
  }, [uid]);

  useEffect(() => { reload(); }, [reload]);

  // Tampilkan panduan sekali, setelah data pertama selesai dimuat.
  useEffect(() => {
    if (data && !onbChecked) {
      setOnbChecked(true);
      if (data.P.role === 'siswa' && !db.onboardingSudah(user)) setOnb(true);
    }
  }, [data, onbChecked, user]);

  // Bungkus aksi: mengembalikan pesan error (string) atau '' kalau berhasil, lalu muat ulang data.
  const act = (fn, { after, toastError } = {}) => async (...args) => {
    let e = '';
    try { e = (await fn(...args)) || ''; } catch (x) { e = x.message || 'Terjadi kesalahan.'; }
    if (e && toastError) { setToast(e); setTimeout(() => setToast(''), 4000); }
    if (!e) { await reload(); if (after) after(); }
    return e;
  };

  const go = (p) => { setPage(p); window.scrollTo(0, 0); };
  const openForm = (id) => { setEditId(id || null); go('form'); };

  const closeOnb = () => { setOnb(false); db.tandaiOnboarding(uid); };
  const finishOnb = async (f) => {
    closeOnb();
    go('beranda');
    const baru = { name: data.P.nama, nis: f.nis.trim() || data.P.nis, kelas: f.kelas.trim() || data.P.kelas,
      tempat: f.tempat.trim() || data.P.tempat, pemb: f.pemb.trim() || data.P.pemb,
      mulai: f.mulai || data.P.mulai, selesai: f.selesai || data.P.selesai };
    const berubah = ['nis', 'kelas', 'tempat', 'pemb', 'mulai', 'selesai'].some((k) => baru[k] !== data.P[k]);
    if (berubah) await act((x) => db.simpanProfil(uid, x), { toastError: true })(baru);
  };

  if (!data) {
    return (
      <div className="setup">
        {loadErr ? (
          <>
            <h2>Data gagal dimuat</h2>
            <p>{loadErr}</p>
            <p>Pastikan <b>schema.sql</b> sudah dijalankan di Supabase.</p>
            <button className="btn" onClick={reload}>Coba lagi</button>{' '}
            <button className="btn ghost" onClick={onLogout}>Keluar</button>
          </>
        ) : <p>Memuat data...</p>}
      </div>
    );
  }

  // Admin dan pembimbing melihat panel semua siswa, bukan halaman jurnal pribadi.
  if (data.P.role === 'admin' || data.P.role === 'pembimbing') {
    return <AdminPanel me={{ name: data.P.nama, role: data.P.role, email: user.email }} onLogout={onLogout} />;
  }

  const { P, A, J } = data;
  const me = { name: P.nama, email: user.email };
  const avatar = P.photo ? <img src={P.photo} alt="" /> : initials(P.nama || user.email);
  const sub = [P.kelas, P.tempat].filter(Boolean).join(' · ') || 'Siswa Prakerin';

  // Sapaan dan ringkasan di halaman Absensi.
  const first = (P.nama || '').trim().split(/\s+/)[0] || 'Siswa';
  const jam = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false }).format(new Date()));
  const sapa = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
  const hadir = A.filter((a) => a.in).length;
  const libur = A.filter((a) => a.libur).length;
  const DAY = 864e5;
  const t0 = P.mulai ? Date.parse(P.mulai + 'T00:00:00Z') : NaN;
  const t1 = P.selesai ? Date.parse(P.selesai + 'T00:00:00Z') : NaN;
  const tn = Date.parse(todayWIB() + 'T00:00:00Z');
  const prog = t1 > t0 ? {
    total: Math.round((t1 - t0) / DAY) + 1,
    ke: Math.min(Math.max(Math.floor((tn - t0) / DAY) + 1, 0), Math.round((t1 - t0) / DAY) + 1),
  } : null;

  return (
    <section id="app">
      <aside className="sb">
        <div className="sbtop">
          <span className="sbav" id="sbav">{avatar}</span>
          <div className="sbinfo">
            <div className="sbname" id="sbname">{me.name}</div>
            <div className="sbsub" id="sbsub">{sub}</div>
          </div>
        </div>
        <nav id="side">
          {NAV.map(([k, label, short, Icon]) => (
            <button key={k} data-p={k} aria-label={label} className={page === k ? 'on' : ''} onClick={() => (k === 'form' ? openForm() : go(k))}>
              <Icon /><span className="lf">{label}</span><span className="ls">{short}</span>
            </button>
          ))}
        </nav>
        <div className="sbfoot"><button className="btn" id="out" onClick={onLogout}>Keluar</button></div>
      </aside>

      <div className="mainc">
        <div className="bar">
          <div className="search">
            <input id="q" type="search" placeholder="Cari tanggal atau kegiatan" value={qRaw}
              onChange={(e) => setQRaw(e.target.value)} />
          </div>
          <div className="barr">
            <button type="button" id="topAdd" className="topadd" onClick={() => openForm()}>Tambah jurnal</button>
            <span className="av" id="topAv" style={{ cursor: 'pointer' }} title="Profil" onClick={() => go('profil')}>{avatar}</span>
            <button type="button" className="baroutm" aria-label="Keluar" title="Keluar"
              onClick={() => { if (window.confirm('Keluar dari akun?')) onLogout(); }}>
              <IconLogout />
            </button>
          </div>
        </div>
        <main className="content">
          {page === 'beranda' && (
            <header className="hello">
              <div>
                <h1>{sapa}, {first}</h1>
                <p>{sub}</p>
              </div>
              <div className="kpi">
                <div><b>{hadir}</b><span>Hari hadir</span></div>
                <div><b>{J.length}</b><span>Jurnal</span></div>
                <div><b>{libur}</b><span>Libur</span></div>
              </div>
              {prog && (
                <div className="prog">
                  <div className="prog-t">
                    <span>{prog.ke < 1 ? 'Prakerin belum dimulai' : prog.ke >= prog.total ? 'Prakerin selesai' : `Hari ke-${prog.ke} dari ${prog.total}`}</span>
                    <span>{Math.round((prog.ke / prog.total) * 100)}%</span>
                  </div>
                  <div className="prog-b"><i style={{ width: `${Math.round((prog.ke / prog.total) * 100)}%` }} /></div>
                </div>
              )}
            </header>
          )}
          {page === 'beranda' && <Beranda A={A} J={J} go={go} openForm={openForm} />}
          {page === 'absen' && (
            <AbsenPage
              A={A} q={q}
              onAbsen={act((kind, photo) => db.absen(uid, kind, photo))}
              onLibur={act(() => db.tandaiLibur(), { toastError: true })}
              onDelete={act((row) => db.hapusAbsen(row), { toastError: true })}
            />
          )}
          {page === 'form' && (
            <JurnalForm
              key={editId || 'baru'} journals={J} absen={A} onGoAbsen={() => go('absen')} editing={J.find((j) => j.id === editId)}
              onSave={act((f, editing) => db.simpanJurnal(uid, f, editing), { after: () => go('jurnal') })}
              onCancel={() => go('jurnal')}
            />
          )}
          {page === 'jurnal' && (
            <RiwayatJurnal J={J} A={A} q={q} openForm={openForm} onGoAbsen={() => go('absen')}
              onDelete={act((j) => db.hapusJurnal(j), { toastError: true })} />
          )}
          {page === 'profil' && (
            <Profil
              user={me} P={P} A={A} J={J}
              onSaveProfile={act((f) => db.simpanProfil(uid, f))}
              onPhoto={act((url) => db.gantiFotoProfil(uid, url, P.fotoPath), { toastError: true })}
              onChangePassword={(lama, baru) => db.gantiSandi(user.email, lama, baru)}
              onReplay={() => setOnb(true)}
            />
          )}
        </main>
      </div>
      {toast && <div className="toast">{toast}</div>}
      {onb && <Onboarding name={P.nama} P={P} onFinish={finishOnb} onSkip={closeOnb} />}
    </section>
  );
}
