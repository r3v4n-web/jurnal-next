'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadAdmin, signPhotos } from '@/lib/admin';
import { downloadCSV, fmt, ftab, initials, todayWIB } from '@/lib/utils';
import { IconLogout } from './Icons';

const STATUS = { hadir: ['ok', 'Hadir'], libur: ['lb', 'Libur'], belum: ['no', 'Belum absen'] };
const mins = (a) => (a.in && a.out ? +a.out.slice(0, 2) * 60 + +a.out.slice(3) - (+a.in.slice(0, 2) * 60 + +a.in.slice(3)) : 0);
const jamKerja = (m) => `${Math.floor(m / 60)} j ${m % 60} m`;

export default function AdminPanel({ me, onLogout }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('hari'); // hari | siswa
  const [date, setDate] = useState(todayWIB());
  const [q, setQ] = useState('');
  const [kelas, setKelas] = useState('');
  const [st, setSt] = useState('all');
  const [sel, setSel] = useState(null);
  const [dtab, setDtab] = useState('absen');
  const [ph, setPh] = useState({ a: {}, j: {} });
  const [zoom, setZoom] = useState('');

  const load = useCallback(async () => {
    setBusy(true);
    try { setD(await loadAdmin()); setErr(''); }
    catch (e) { setErr(e.message || 'Gagal memuat data.'); }
    setBusy(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const idx = useMemo(() => {
    if (!d) return null;
    const ab = new Map(); const ju = new Map(); const cnt = {};
    d.S.forEach((s) => { cnt[s.id] = { hadir: 0, libur: 0, jurnal: 0, last: '' }; });
    d.A.forEach((a) => {
      ab.set(a.uid + '|' + a.date, a);
      const c = cnt[a.uid];
      if (c) { if (a.libur) c.libur++; else c.hadir++; if (a.upd > c.last) c.last = a.upd; }
    });
    d.J.forEach((j) => {
      ju.set(j.uid + '|' + j.date, j);
      const c = cnt[j.uid];
      if (c) { c.jurnal++; if (j.upd > c.last) c.last = j.upd; }
    });
    return { ab, ju, cnt };
  }, [d]);

  const hari = useMemo(() => (d && idx ? d.S.map((s) => {
    const a = idx.ab.get(s.id + '|' + date);
    const j = idx.ju.get(s.id + '|' + date);
    return { s, a, j, status: a ? (a.libur ? 'libur' : 'hadir') : 'belum' };
  }) : []), [d, idx, date]);

  const stat = {
    total: hari.length,
    hadir: hari.filter((r) => r.status === 'hadir').length,
    pulang: hari.filter((r) => r.a && r.a.out).length,
    libur: hari.filter((r) => r.status === 'libur').length,
    belum: hari.filter((r) => r.status === 'belum').length,
    jurnal: hari.filter((r) => r.j).length,
  };

  const cocok = (s) => {
    const t = q.trim().toLowerCase();
    return (!kelas || s.kelas === kelas) && (!t || (s.nama + ' ' + s.nis + ' ' + s.kelas + ' ' + s.tempat).toLowerCase().includes(t));
  };
  const kelasList = d ? [...new Set(d.S.map((s) => s.kelas).filter(Boolean))].sort() : [];
  const rowsHari = hari.filter((r) => cocok(r.s) && (st === 'all' || r.status === st));
  const rowsSiswa = d ? d.S.filter(cocok) : [];

  // ---- detail siswa ----
  const siswa = d && sel ? d.S.find((s) => s.id === sel) : null;
  const sA = d && sel ? d.A.filter((a) => a.uid === sel) : [];
  const sJ = d && sel ? d.J.filter((j) => j.uid === sel) : [];

  function buka(id) {
    setPh({ a: {}, j: {} });
    setDtab('absen');
    setSel(id);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    if (!sel || !d) return undefined;
    let alive = true;
    const A = d.A.filter((a) => a.uid === sel);
    const J = d.J.filter((j) => j.uid === sel);
    signPhotos('foto-absen', A.flatMap((a) => [a.inPath, a.outPath])).then((m) => alive && setPh((p) => ({ ...p, a: m })));
    signPhotos('foto-jurnal', J.map((j) => j.photoPath)).then((m) => alive && setPh((p) => ({ ...p, j: m })));
    return () => { alive = false; };
  }, [sel, d]);

  const thumb = (url) => (url ? <img className="th" src={url} alt="Foto" onClick={() => setZoom(url)} /> : null);

  function exportSiswa() {
    downloadCSV('rekap-siswa.csv', ['Nama', 'NIS', 'Kelas', 'Tempat prakerin', 'Pembimbing', 'Hadir', 'Libur', 'Jurnal'],
      rowsSiswa.map((s) => { const c = idx.cnt[s.id]; return [s.nama, s.nis, s.kelas, s.tempat, s.pemb, c.hadir, c.libur, c.jurnal]; }));
  }
  function exportHari() {
    downloadCSV(`absensi-${date}.csv`, ['Nama', 'NIS', 'Kelas', 'Status', 'Datang', 'Pulang', 'Jurnal'],
      rowsHari.map((r) => [r.s.nama, r.s.nis, r.s.kelas, STATUS[r.status][1], r.a ? r.a.in : '', r.a ? r.a.out : '', r.j ? r.j.act : '']));
  }

  const bar = (
    <div className="admbar glass">
      <div className="admwho">
        <span className="av">{initials(me.name)}</span>
        <div><b>{me.name}</b><small>{me.role === 'admin' ? 'Admin' : 'Pembimbing'} · {me.email}</small></div>
      </div>
      <div className="admact">
        <button type="button" className="btn ghost sm" onClick={load} disabled={busy}>{busy ? 'Memuat...' : 'Muat ulang'}</button>
        <button type="button" className="btn ghost sm" onClick={() => { if (window.confirm('Keluar dari akun?')) onLogout(); }}>
          <IconLogout />Keluar
        </button>
      </div>
    </div>
  );

  if (err) {
    return (
      <div className="admwrap">{bar}
        <div className="panel"><h3>Data gagal dimuat</h3><p className="mut">{err}</p>
          <p className="mut">Pastikan akun ini sudah diangkat jadi admin (lihat <b>supabase/admin.sql</b>).</p>
          <button className="btn" onClick={load}>Coba lagi</button></div>
      </div>
    );
  }
  if (!d) return <div className="admwrap">{bar}<div className="panel"><p className="mut">Memuat data semua siswa...</p></div></div>;

  // ---------------- tampilan detail ----------------
  if (siswa) {
    const c = idx.cnt[siswa.id];
    const total = sA.reduce((n, a) => n + mins(a), 0);
    return (
      <div className="admwrap">{bar}
        <button type="button" className="btn ghost sm admback" onClick={() => setSel(null)}>← Kembali ke daftar</button>
        <div className="panel admhead">
          <span className="bigav">{initials(siswa.nama)}</span>
          <div>
            <h2>{siswa.nama}</h2>
            <p className="mut">NIS {siswa.nis || '-'} · {siswa.kelas || 'Kelas belum diisi'}</p>
            <p className="mut">{siswa.tempat || 'Tempat prakerin belum diisi'}{siswa.pemb ? ` · Pembimbing: ${siswa.pemb}` : ''}</p>
            {(siswa.mulai || siswa.selesai) && <p className="mut">Masa prakerin: {siswa.mulai ? ftab(siswa.mulai) : '?'} s/d {siswa.selesai ? ftab(siswa.selesai) : '?'}</p>}
          </div>
        </div>
        <div className="admkpi">
          <div className="glass"><b>{c.hadir}</b><span>Hari hadir</span></div>
          <div className="glass"><b>{c.libur}</b><span>Libur</span></div>
          <div className="glass"><b>{c.jurnal}</b><span>Jurnal</span></div>
          <div className="glass"><b>{jamKerja(total)}</b><span>Total jam kerja</span></div>
        </div>
        <div className="panel">
          <div className="head">
            <div className="chips">
              <button className={'btn ghost sm' + (dtab === 'absen' ? ' on' : '')} onClick={() => setDtab('absen')}>Riwayat absensi ({sA.length})</button>
              <button className={'btn ghost sm' + (dtab === 'jurnal' ? ' on' : '')} onClick={() => setDtab('jurnal')}>Riwayat jurnal ({sJ.length})</button>
            </div>
            {dtab === 'absen'
              ? <button className="btn ghost sm" disabled={!sA.length} onClick={() => downloadCSV(`absensi-${siswa.nama}.csv`, ['Tanggal', 'Status', 'Datang', 'Pulang'], sA.map((a) => [a.date, a.libur ? 'Libur' : 'Hadir', a.in, a.out]))}>Ekspor CSV</button>
              : <button className="btn ghost sm" disabled={!sJ.length} onClick={() => downloadCSV(`jurnal-${siswa.nama}.csv`, ['Tanggal', 'Datang', 'Pulang', 'Kegiatan'], sJ.map((j) => [j.date, j.in, j.out, j.act]))}>Ekspor CSV</button>}
          </div>
          {dtab === 'absen' ? (
            sA.length ? (
              <div className="tw"><table>
                <thead><tr><th>Tanggal</th><th>Status</th><th>Datang</th><th>Pulang</th><th>Lama</th></tr></thead>
                <tbody>{sA.map((a) => (
                  <tr key={a.id} className={a.libur ? 'rlibur' : undefined}>
                    <td data-l="Tanggal">{ftab(a.date)}</td>
                    <td data-l="Status">{a.libur ? <span className="bd lb">Libur</span> : <span className="bd ok">Hadir</span>}</td>
                    <td data-l="Datang"><span className="tcell">{thumb(ph.a[a.inPath])}{a.in || '-'}</span></td>
                    <td data-l="Pulang"><span className="tcell">{thumb(ph.a[a.outPath])}{a.out || '-'}</span></td>
                    <td data-l="Lama">{mins(a) > 0 ? jamKerja(mins(a)) : '-'}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            ) : <div className="empty">Belum ada riwayat absensi.</div>
          ) : (
            sJ.length ? (
              <div className="tw"><table>
                <thead><tr><th>Tanggal</th><th>Datang</th><th>Pulang</th><th>Kegiatan</th><th>Foto</th></tr></thead>
                <tbody>{sJ.map((j) => (
                  <tr key={j.id}>
                    <td data-l="Tanggal">{ftab(j.date)}</td>
                    <td data-l="Datang">{j.in || '-'}</td>
                    <td data-l="Pulang">{j.out || '-'}</td>
                    <td className="kg" data-l="Kegiatan">{j.act}</td>
                    <td data-l="Foto">{thumb(ph.j[j.photoPath]) || '-'}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            ) : <div className="empty">Belum ada jurnal.</div>
          )}
        </div>
        {zoom && <div className="modal" onClick={() => setZoom('')}><img className="zoomimg" src={zoom} alt="Foto diperbesar" /></div>}
      </div>
    );
  }

  // ---------------- tampilan utama ----------------
  return (
    <div className="admwrap">{bar}
      <div className="admkpi">
        <div className="glass"><b>{stat.total}</b><span>Total siswa</span></div>
        <div className="glass"><b>{stat.hadir}</b><span>Hadir {date === todayWIB() ? 'hari ini' : ''}</span></div>
        <div className="glass"><b>{stat.pulang}</b><span>Sudah pulang</span></div>
        <div className="glass"><b>{stat.libur}</b><span>Libur</span></div>
        <div className="glass"><b>{stat.belum}</b><span>Belum absen</span></div>
        <div className="glass"><b>{stat.jurnal}</b><span>Jurnal terisi</span></div>
      </div>

      <div className="panel">
        <div className="head">
          <div className="chips">
            <button className={'btn ghost sm' + (tab === 'hari' ? ' on' : '')} onClick={() => setTab('hari')}>Rekap per tanggal</button>
            <button className={'btn ghost sm' + (tab === 'siswa' ? ' on' : '')} onClick={() => setTab('siswa')}>Semua siswa</button>
          </div>
          <button className="btn ghost sm" onClick={tab === 'hari' ? exportHari : exportSiswa}>Ekspor CSV</button>
        </div>

        <div className="admtools">
          <input type="search" placeholder="Cari nama, NIS, kelas, tempat" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={kelas} onChange={(e) => setKelas(e.target.value)} aria-label="Filter kelas">
            <option value="">Semua kelas</option>
            {kelasList.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
          {tab === 'hari' && (
            <>
              <input type="date" value={date} max={todayWIB()} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Tanggal" />
              <select value={st} onChange={(e) => setSt(e.target.value)} aria-label="Filter status">
                <option value="all">Semua status</option>
                <option value="hadir">Hadir</option>
                <option value="belum">Belum absen</option>
                <option value="libur">Libur</option>
              </select>
            </>
          )}
        </div>

        {tab === 'hari' ? (
          rowsHari.length ? (
            <div className="tw"><table>
              <thead><tr><th>Nama</th><th>Kelas</th><th>Status</th><th>Datang</th><th>Pulang</th><th>Jurnal</th><th>Aksi</th></tr></thead>
              <tbody>{rowsHari.map(({ s, a, j, status }) => (
                <tr key={s.id} className={status === 'libur' ? 'rlibur' : undefined}>
                  <td data-l="Nama"><b>{s.nama}</b></td>
                  <td data-l="Kelas">{s.kelas || '-'}</td>
                  <td data-l="Status"><span className={'bd ' + STATUS[status][0]}>{STATUS[status][1]}</span></td>
                  <td data-l="Datang">{a && a.in ? a.in : '-'}</td>
                  <td data-l="Pulang">{a && a.out ? a.out : '-'}</td>
                  <td data-l="Jurnal">{j ? <span className="bd ok">Sudah</span> : status === 'libur' ? '-' : <span className="bd no">Belum</span>}</td>
                  <td data-l="Aksi"><button className="btn ghost sm" onClick={() => buka(s.id)}>Lihat riwayat</button></td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <div className="empty">{d.S.length ? 'Tidak ada siswa yang cocok.' : 'Belum ada siswa yang mendaftar.'}</div>
        ) : (
          rowsSiswa.length ? (
            <div className="tw"><table>
              <thead><tr><th>Nama</th><th>Kelas</th><th>Tempat prakerin</th><th>Hadir</th><th>Libur</th><th>Jurnal</th><th>Aktivitas terakhir</th><th>Aksi</th></tr></thead>
              <tbody>{rowsSiswa.map((s) => { const c = idx.cnt[s.id]; return (
                <tr key={s.id}>
                  <td data-l="Nama"><b>{s.nama}</b><small className="sub2">NIS {s.nis || '-'}</small></td>
                  <td data-l="Kelas">{s.kelas || '-'}</td>
                  <td data-l="Tempat">{s.tempat || '-'}</td>
                  <td data-l="Hadir">{c.hadir}</td>
                  <td data-l="Libur">{c.libur}</td>
                  <td data-l="Jurnal">{c.jurnal}</td>
                  <td data-l="Terakhir">{c.last ? ftab(c.last.slice(0, 10)) : '-'}</td>
                  <td data-l="Aksi"><button className="btn ghost sm" onClick={() => buka(s.id)}>Lihat riwayat</button></td>
                </tr>
              ); })}</tbody>
            </table></div>
          ) : <div className="empty">Tidak ada siswa yang cocok.</div>
        )}
        <div className="tf">Menampilkan {tab === 'hari' ? rowsHari.length : rowsSiswa.length} dari {d.S.length} siswa{tab === 'hari' ? ` · ${fmt(date)}` : ''}</div>
      </div>
    </div>
  );
}
