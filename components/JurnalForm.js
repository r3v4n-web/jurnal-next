'use client';
import { useRef, useState } from 'react';
import { fmt, shrink, todayWIB } from '@/lib/utils';

// Jam datang/pulang tidak diketik: diambil dari riwayat absen pada tanggal yang dipilih.
export default function JurnalForm({ journals, absen = [], editing, onSave, onCancel, onGoAbsen }) {
  const j = editing || { date: todayWIB(), in: '', out: '', act: '', photo: '' };
  const [f, setF] = useState({
    date: j.date,
    act: j.act.startsWith('(belum') ? '' : j.act,
    photo: j.photo || '',
  });
  const [err, setErr] = useState('');
  const [perr, setPerr] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const camRef = useRef(null);
  const up = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  // ---- jam otomatis dari absen ----
  const ab = absen.find((a) => a.date === f.date);
  const legacy = editing && editing.date === f.date && !ab ? editing : null; // jurnal lama tanpa data absen
  const status = !f.date ? 'noabsen'
    : ab && ab.libur ? 'libur'
    : legacy ? 'ok'
    : !ab ? 'noabsen'
    : !ab.out ? 'nopulang'
    : 'ok';
  const jamIn = ab && !ab.libur ? ab.in || '' : legacy ? legacy.in || '' : '';
  const jamOut = ab && !ab.libur ? ab.out || '' : legacy ? legacy.out || '' : '';
  const hariIni = f.date === todayWIB();

  let dur = '';
  if (jamIn && jamOut) {
    const m = +jamOut.slice(0, 2) * 60 + +jamOut.slice(3, 5) - (+jamIn.slice(0, 2) * 60 + +jamIn.slice(3, 5));
    if (m > 0) dur = `Lama kerja: ${Math.floor(m / 60)} jam${m % 60 ? ' ' + (m % 60) + ' menit' : ''}`;
  }

  const NOTE = {
    ok: ['ok', hariIni ? 'Jam terisi otomatis dari absenmu hari ini. Simpan jurnal sebelum hari berganti.' : 'Jam terisi otomatis dari riwayat absenmu pada tanggal ini.'],
    noabsen: ['warn', 'Belum ada absen pada tanggal ini. Absen datang dan pulang dulu, baru tulis jurnal.'],
    nopulang: ['warn', 'Kamu belum absen pulang pada tanggal ini. Tulis jurnal setelah absen pulang dan sebelum hari berganti.'],
    libur: ['warn', 'Tanggal ini ditandai libur, jadi tidak perlu jurnal.'],
  }[status];

  // ---- foto ----
  async function take(file) {
    if (!file) return;
    setPerr('');
    const gambar = /^image\//.test(file.type) || /\.(jpe?g|png|webp|gif)$/i.test(file.name);
    if (!gambar) return setPerr('File harus berupa gambar (JPG atau PNG).');
    if (file.size > 15 * 1024 * 1024) return setPerr('Ukuran foto terlalu besar (maksimal 15 MB).');
    try {
      const data = await shrink(file, 800, 0.72);
      setF((p) => ({ ...p, photo: data }));
    } catch {
      setPerr('Foto tidak bisa dibaca. Coba foto lain berformat JPG atau PNG.');
    }
  }
  const pick = (e) => { take(e.target.files[0]); e.target.value = ''; };
  const openFile = () => fileRef.current && fileRef.current.click();
  const onDrop = (e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files[0]); };

  function removePhoto() {
    setPerr('');
    setF((p) => ({ ...p, photo: '' }));
  }

  async function submit(e) {
    e.preventDefault();
    if (status !== 'ok') return setErr(NOTE[1]);
    if (journals.some((x) => x.date === f.date && x.id !== (editing && editing.id))) {
      return setErr('Jurnal untuk tanggal ini sudah ada. Edit saja yang lama.');
    }
    setBusy(true);
    setErr('');
    const msg = await onSave({ ...f, in: jamIn, out: jamOut, act: f.act.trim() }, editing);
    if (msg) { setErr(msg); setBusy(false); }
  }

  return (
    <div id="pForm" className="panel">
      <form id="fJ" onSubmit={submit}>
        <div className="jhead">
          <div>
            <h3 id="mTitle">{editing ? 'Edit jurnal' : 'Tambah jurnal'}</h3>
            <p>Isi setelah absen pulang dan sebelum hari berganti. Jam kerja terisi otomatis dari absenmu.</p>
          </div>
          <span className="jday" id="jDay">{f.date ? fmt(f.date) : ''}</span>
        </div>
        <div className="jgrid">
          <div className="jl">
            <div className="fsec">
              <h4>Waktu</h4>
              <div className="t3">
                <div className={'tbox' + (f.date ? '' : ' kosong')} data-ph="Pilih tanggal"><span>Tanggal</span><input type="date" id="jDate" required value={f.date} onChange={up('date')} /></div>
                <div className="tbox tlock"><span>Jam datang</span><div className="tval" id="jIn">{jamIn || '--:--'}</div></div>
                <div className="tbox tlock"><span>Jam pulang</span><div className="tval" id="jOut">{jamOut || '--:--'}</div></div>
              </div>
              <div className={'jnote ' + NOTE[0]} role="status">
                <span>{NOTE[1]}</span>
                {(status === 'noabsen' || status === 'nopulang') && onGoAbsen && (
                  <button type="button" className="btn sm" onClick={onGoAbsen}>Buka absensi</button>
                )}
              </div>
              <div className="dur" id="jDur">{dur}</div>
            </div>
            <div className="fsec">
              <h4>Kegiatan</h4>
              <textarea id="jAct" required value={f.act} onChange={up('act')}
                placeholder="Contoh: Memasang kabel jaringan di ruang server dan mengecek koneksi tiap komputer." />
              <div className="dur">Tulis apa yang dikerjakan, alat atau aplikasi yang dipakai, dan hasilnya.</div>
            </div>
          </div>
          <div className="fsec jr">
            <h4 className="h4row">Foto kegiatan
              {f.photo && <button type="button" className="btn ghost sm" id="rmPhoto" onClick={removePhoto}>Hapus foto</button>}
            </h4>
            <div className={'dz' + (drag ? ' drag' : '')} role="button" tabIndex={0} aria-label="Pilih foto kegiatan"
              onClick={openFile}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFile(); } }}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={onDrop}>
              <span className="plus">+</span><b>Pilih foto</b><small>JPG atau PNG, ukuran dikecilkan otomatis</small>
              {f.photo && <img id="prev" src={f.photo} alt="Pratinjau foto" />}
            </div>
            <div className="photobtns">
              <button type="button" className="btn ghost sm" onClick={openFile}>Pilih dari galeri</button>
              <button type="button" className="btn ghost sm camonly" onClick={() => camRef.current && camRef.current.click()}>Foto dari kamera</button>
            </div>
            <input type="file" id="jFile" ref={fileRef} accept="image/*" className="hide" onChange={pick} />
            <input type="file" id="jCam" ref={camRef} accept="image/*" capture="environment" className="hide" onChange={pick} />
            <div className="err perr" role="alert">{perr}</div>
          </div>
        </div>
        <div className="jfoot">
          <div className="err" id="jErr">{err}</div>
          <div className="jbtns">
            <button type="button" className="btn ghost" id="cancel" onClick={onCancel}>Batal</button>
            <button className="btn fsave" type="submit" disabled={busy || status !== 'ok'}>{busy ? 'Menyimpan...' : 'Simpan jurnal'}</button>
          </div>
        </div>
      </form>
    </div>
  );
}
