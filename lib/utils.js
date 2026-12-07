export const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// Tanggal hari ini menurut WIB, sama dengan yang dipakai fungsi absen di database.
export const todayWIB = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d);
export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

const L = (s, o) => new Date(s + 'T00:00').toLocaleDateString('id-ID', o);
export const fmt = (s) => L(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const ftab = (s) => L(s, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export const initials = (n) =>
  n.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

// Perkecil gambar supaya muat di penyimpanan browser.
export function shrink(file, max, quality) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const im = new Image();
      im.onerror = reject;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = im.width * k;
        c.height = im.height * k;
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

// Unduh baris data sebagai file CSV (bisa dibuka di Excel / Google Sheets).
export function downloadCSV(name, head, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\uFEFF' + [head, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Jumlah hari berturut-turut (Senin-Jumat) sudah absen. Libur tidak memutus rangkaian.
export function streak(A, today) {
  const by = Object.fromEntries(A.map((a) => [a.date, a]));
  const d = new Date(today + 'T00:00:00Z');
  if (!by[today]) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  for (let i = 0; i < 400; i++, d.setUTCDate(d.getUTCDate() - 1)) {
    const wd = d.getUTCDay();
    if (wd === 0 || wd === 6) continue;
    const a = by[d.toISOString().slice(0, 10)];
    if (!a) break;
    if (a.in) n++;
  }
  return n;
}
