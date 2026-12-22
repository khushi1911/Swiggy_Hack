import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { useStore, set, classmateJoins, linesOf, reset } from './store';
import { ZONES } from './data';
import { Icon, Logo, Confetti } from './ui';
import { Auth, ROLES } from './pages/auth';
import { Home, Menu, Cart, Checkout, Orders, Track, Group } from './pages/student';
import { DropZonePage } from './pages/dropzone';
import { Restaurant, Delivery } from './pages/ops';
import { Admin } from './pages/admin';

const readHash = () => window.location.hash.slice(1) || 'home';

function App() {
  const s = useStore();
  const [route, setRoute] = useState(readHash);
  const [note, setNote] = useState(null);
  const [party, setParty] = useState(0);
  const timer = useRef();
  const go = useCallback((r) => { setRoute(r); try { window.location.hash = r; } catch { /* sandboxed */ } window.scrollTo(0, 0); }, []);
  const toast = useCallback((m) => { clearTimeout(timer.current); setNote({ m, k: Date.now() }); timer.current = setTimeout(() => setNote(null), 2600); }, []);
  const celebrate = useCallback(() => { setParty(Date.now()); setTimeout(() => setParty(0), 2600); }, []);

  useEffect(() => { const h = () => setRoute(readHash()); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);

  const role = s.user?.role;
  useEffect(() => {
    if (role !== 'student') return undefined;
    const t = setInterval(() => { const r = classmateJoins(); if (r) { toast(r.full ? 'Batch full. Delivery is now free.' : `${r.who} joined your Drop-Zone batch`); if (r.full) celebrate(); } }, 9000);
    return () => clearInterval(t);
  }, [role, toast, celebrate]);

  if (!s.user) return <Auth go={go} />;

  const [page, arg] = route.split('-');
  const count = linesOf(s.cart, s.menu).reduce((a, l) => a + l.qty, 0);
  const nav = [['home', 'Home', 'home'], ['dropzone', 'Drop-Zone', 'zone'], ['group', 'Group', 'users'], ['orders', 'Orders', 'receipt']];
  const switchRole = (k) => { set({ user: { ...s.user, role: k } }); go(ROLES.find((r) => r[0] === k)[2]); };

  const student = () => {
    switch (page) {
      case 'menu': return <Menu key={arg} rid={arg} go={go} toast={toast} />;
      case 'cart': return <Cart go={go} />;
      case 'checkout': return <Checkout go={go} celebrate={celebrate} />;
      case 'gcheckout': return <Checkout go={go} celebrate={celebrate} forGroup />;
      case 'orders': return <Orders go={go} />;
      case 'track': return <Track id={arg} go={go} />;
      case 'group': return <Group go={go} toast={toast} />;
      case 'dropzone': return <DropZonePage go={go} />;
      default: return <Home go={go} />;
    }
  };

  return (
    <>
      <div className="demobar">
        <span>Demo view</span>
        {ROLES.map(([k, l]) => <button key={k} className={role === k ? 'on' : ''} aria-pressed={role === k} onClick={() => switchRole(k)}>{l}</button>)}
        <button className="reset" onClick={() => { reset(); toast('Demo data reset'); }}>Reset data</button>
      </div>
      <header className="top">
        <div className="wrap">
          <Logo />
          {role === 'student' && (
            <>
              <button className="where" onClick={() => go('dropzone')}><Icon n="zone" /><span>{ZONES[s.zone - 1].name}</span></button>
              <nav aria-label="Main">{nav.map(([k, l, i]) => <button key={k} className={page === k ? 'on' : ''} onClick={() => go(k)}><Icon n={i} /><span>{l}</span></button>)}</nav>
              <button className="cartbtn" data-cart onClick={() => go('cart')} aria-label={`Cart, ${count} items`}><Icon n="bag" />{count > 0 && <b key={count}>{count}</b>}</button>
            </>
          )}
          <button className="link logout" onClick={() => { set({ user: null }); go('home'); }}>Log out</button>
        </div>
      </header>
      <main className="wrap" key={role + page + (arg || '')}>
        {role === 'student' && student()}
        {role === 'restaurant' && <Restaurant toast={toast} />}
        {role === 'delivery' && <Delivery toast={toast} celebrate={celebrate} />}
        {role === 'admin' && <Admin />}
      </main>
      <footer className="foot wrap">CampusCrave is a hackathon prototype with sample data. Payments are simulated.</footer>
      {note && <div className="toast" key={note.k} role="status">{note.m}</div>}
      <Confetti run={party} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
