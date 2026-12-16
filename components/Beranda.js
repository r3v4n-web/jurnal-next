'use client';
import { IconClock, IconPen, IconList, IconUser, IconCal, IconDownload, IconFlame, IconIn } from './Icons';
import { downloadCSV, fmt, streak, todayWIB } from '@/lib/utils';

const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export default function Beranda({ A, J, go, openForm }) {
  const today = todayWIB();
  const ta = A.find((a) => a.date === today);
  const tj = J.find((j) => j.date === today);
  const beruntun = streak(A, today);

  // Kalender bulan ini
  const [y, m] = today.split('-').map(Number);
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const key = (d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const bulan = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  const todo = [];
  if (!ta) todo.push(['Kamu belum absen hari ini', 'Absen sekarang', () => go('absen')]);
  else if (ta.in && !ta.out && !ta.libur) todo.push(['Jangan lupa absen pulang, lalu tulis jurnal', 'Buka absensi', () => go('absen')]);
  if (!tj && ta && ta.out && !ta.libur) todo.push(['Sudah absen pulang. Tulis jurnal hari ini sebelum hari berganti', 'Tulis jurnal', () => openForm()]);
  if (!todo.length) todo.push(['Semua tugas hari ini beres. Mantap!', '', null]);

  const TILES = [
    ['Absensi', 'Datang, pulang, libur', IconClock, () => go('absen')],
    ['Tambah jurnal', 'Catat kegiatan hari ini', IconPen, () => openForm()],
    ['Riwayat jurnal', `${J.length} jurnal tersimpan`, IconList, () => go('jurnal')],
    ['Profil', 'Data diri & kata sandi', IconUser, () => go('profil')],
    ['Ekspor absensi', 'Unduh file CSV', IconDownload, () => downloadCSV('absensi.csv', ['Tanggal', 'Datang', 'Pulang', 'Status'],
      [...A].sort((a, b) => a.date.localeCompare(b.date)).map((a) => [a.date, a.in, a.out, a.libur ? 'Libur' : 'Hadir']))],
    ['Ekspor jurnal', 'Unduh file CSV', IconDownload, () => downloadCSV('jurnal.csv', ['Tanggal', 'Datang', 'Pulang', 'Kegiatan'],
      [...J].sort((a, b) => a.date.localeCompare(b.date)).map((j) => [j.date, j.in, j.out, j.act]))],
  ];

  return (
    <div className="ber">
      <div className="glass todo">
        {todo.map(([t, b, fn]) => (
          <div className="todo-i" key={t}>
            <span>{t}</span>
            {fn && <button className="btn sm" onClick={fn}>{b}</button>}
          </div>
        ))}
      </div>

      <div className="tiles">
        {TILES.map(([t, s, Icon, fn]) => (
          <button key={t} className="tile glass" onClick={fn}>
            <Icon /><b>{t}</b><small>{s}</small>
          </button>
        ))}
      </div>

      <div className="ber2">
        <div className="glass cal">
          <div className="cal-h"><IconCal /><b>{bulan}</b></div>
          <div className="cal-g">
            {HARI.map((h) => <i key={h} className="cal-w">{h}</i>)}
            {cells.map((d, i) => {
              if (!d) return <i key={'e' + i} />;
              const a = A.find((x) => x.date === key(d));
              const j = J.some((x) => x.date === key(d));
              const cls = 'cal-d' + (key(d) === today ? ' now' : '') + (a && a.libur ? ' lb' : a ? ' ok' : '');
              return <span key={d} className={cls}>{d}{j && <u />}</span>;
            })}
          </div>
          <div className="cal-k"><span className="k ok" />Hadir <span className="k lb" />Libur <span className="k jr" />Ada jurnal</div>
        </div>

        <div className="glass streak">
          <IconFlame />
          <b>{beruntun}</b>
          <span>hari berturut-turut hadir</span>
          <small>{beruntun ? 'Pertahankan, jangan sampai putus!' : 'Absen hari ini untuk memulai rangkaian.'}</small>
        </div>

        <div className="glass recent">
          <div className="cal-h"><IconIn /><b>Jurnal terbaru</b></div>
          {J.length ? [...J].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((j) => (
            <button key={j.id} className="rc" onClick={() => openForm(j.id)}>
              <small>{fmt(j.date)}</small><span>{j.act}</span>
            </button>
          )) : <p className="mut">Belum ada jurnal. Mulai dari menu Tambah jurnal.</p>}
        </div>
      </div>
    </div>
  );
}
