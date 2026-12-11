'use client';
import { useEffect, useState } from 'react';
import Landing from '@/components/Landing';
import Auth from '@/components/Auth';
import AppShell from '@/components/AppShell';
import { supabase, supabaseReady } from '@/lib/supabase';

export default function Home() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState(null);
  const [view, setView] = useState('landing'); // landing | login | daftar
  const [leaving, setLeaving] = useState(false);

  // Pindah halaman dengan animasi keluar dulu, baru tampilkan halaman berikutnya.
  // Dari landing ke login/daftar: setetes air jatuh di titik tombol, riaknya memenuhi layar.
  function go(next) {
    if (leaving || next === view) return;
    const fx = view === 'landing' && next !== 'landing'
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const b = document.body.classList;
    setLeaving(true);
    let splash = null;
    if (fx) {
      const [x, y] = window.__tap || [window.innerWidth / 2, window.innerHeight / 2];
      splash = document.createElement('div');
      splash.className = 'splash';
      splash.style.cssText = `--x:${x}px;--y:${y}px`;
      splash.innerHTML = '<svg class="sp-drop" viewBox="0 0 24 34"><defs><linearGradient id="spg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#b6e3ff"/><stop offset="1" stop-color="#5db6f0"/></linearGradient></defs><path d="M12 1C12 1 2 15 2 23a10 10 0 0 0 20 0C22 15 12 1 12 1z" fill="url(#spg)"/><ellipse cx="8.5" cy="21" rx="2" ry="4" fill="#fff" opacity=".7"/></svg><i class="sp-ring"></i><i class="sp-ring r2"></i><i class="sp-ring r3"></i><i class="sp-water"></i>';
      document.body.appendChild(splash);
      b.add('enter');
    }
    setTimeout(() => {
      setView(next);
      setLeaving(false);
      if (fx) b.remove('enter');
    }, fx ? 1400 : 420);
    if (fx) setTimeout(() => splash.remove(), 2300);
  }

  // Efek riak saat tombol ditekan.
  useEffect(() => {
    const onDown = (e) => {
      window.__tap = [e.clientX, e.clientY];
      const b = e.target.closest && e.target.closest('.btn, .pill');
      if (!b || b.disabled) return;
      const r = b.getBoundingClientRect();
      const d = Math.max(r.width, r.height) * 2;
      const s = document.createElement('span');
      s.className = 'ripple';
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.appendChild(s);
      setTimeout(() => s.remove(), 650);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  // Pulihkan sesi login dan ikuti perubahannya (login, logout, token diperbarui).
  useEffect(() => {
    if (!supabaseReady) { setReady(true); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) { setSession(data.session); setReady(true); }
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      if (alive) setSession(s);
    });
    return () => { alive = false; data.subscription.unsubscribe(); };
  }, []);

  if (!ready) return null;

  if (!supabaseReady) {
    return (
      <div className="setup">
        <h2>Supabase belum diatur</h2>
        <p>Isi <b>NEXT_PUBLIC_SUPABASE_URL</b> dan <b>NEXT_PUBLIC_SUPABASE_ANON_KEY</b> di file <b>.env.local</b>, lalu jalankan ulang <b>npm run dev</b>.</p>
      </div>
    );
  }

  if (session) {
    return (
      <AppShell
        key={session.user.id}
        user={session.user}
        onLogout={async () => { await supabase.auth.signOut(); setView('landing'); setLeaving(false); }}
      />
    );
  }
  if (view === 'landing') return <Landing go={go} leaving={leaving} />;
  return <Auth key={view} mode={view} go={go} leaving={leaving} />;
}
