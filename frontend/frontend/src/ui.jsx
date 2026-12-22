import { useEffect, useRef, useState } from 'react';

const ICONS = {
  home: 'M3 11l9-8 9 8M5 9v11h5v-6h4v6h5V9', users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 010 7M18 15c3 .5 4 3 4 6',
  zone: 'M12 22s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z', bag: 'M5 8h14l-1 13H6L5 8zM9 8V6a3 3 0 016 0v2',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4', star: 'M12 3l2.7 5.8 6.3.7-4.700 4.300 1.300 6.200-5.600-3.200-5.600 3.200 1.300-6.200L3 9.500l6.300-.7z',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', check: 'M5 12l5 5 9-10', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', back: 'M15 5l-7 7 7 7',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', bike: 'M6 19a3 3 0 100-6 3 3 0 000 6zM18 19a3 3 0 100-6 3 3 0 000 6zM6 16l4-7h5l3 7M10 9H8M15 9l-1-3h3',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6', chart: 'M4 20V4M4 20h16M8 16v-5M13 16V8M18 16v-3', store: 'M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0z', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',
};
export const Icon = ({ n, s = 18 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n]} /></svg>;

export const Logo = () => (
  <span className="logo">
    <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="var(--orange)" /><path d="M9 22h22a11 11 0 01-22 0z" fill="#fff" /><path d="M16 17q-3-4 0-8M24 17q-3-4 0-8" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
    CampusCrave
  </span>
);

export const VegMark = ({ veg }) => <span className={`vegmark ${veg ? '' : 'non'}`} role="img" aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}><i /></span>;

export function Stepper({ qty, onAdd, onSub, label }) {
  if (!qty) return <button className="add" onClick={onAdd} aria-label={`Add ${label}`}>ADD</button>;
  return (
    <div className="stepper">
      <button onClick={onSub} aria-label={`Remove one ${label}`}><Icon n="minus" s={14} /></button>
      <b key={qty} className="pop">{qty}</b>
      <button onClick={onAdd} aria-label={`Add one ${label}`}><Icon n="plus" s={14} /></button>
    </div>
  );
}

export function Switch({ on, onChange, label }) {
  return <button role="switch" aria-checked={on} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}><i /><span>{label}</span></button>;
}

export function Num({ value, prefix = '' }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current, t0 = performance.now();
    let raf;
    const tick = (t) => { const p = Math.min(1, (t - t0) / 600); const v = Math.round(start + (value - start) * (1 - (1 - p) ** 3)); from.current = v; setShown(v); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const settle = setTimeout(() => { from.current = value; setShown(value); }, 700);
    return () => { cancelAnimationFrame(raf); clearTimeout(settle); };
  }, [value]);
  return <span className="num">{prefix}{shown.toLocaleString('en-IN')}</span>;
}

export function Confetti({ run }) {
  if (!run) return null;
  return <div className="confetti" key={run} aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 29) % 100}%`, background: ['#F9741F', '#1F8A63', '#F6B93B', '#3B6FD4'][i % 4], animationDelay: `${(i % 9) * 0.06}s` }} />)}</div>;
}

export const Empty = ({ art, title, children }) => <div className="empty">{art}<h3>{title}</h3>{children}</div>;

/* A small dot that arcs from the tapped button to the cart. */
export function flyToCart(from) {
  const to = document.querySelector('[data-cart]');
  if (!to || !from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const dot = document.createElement('i');
  dot.className = 'flydot';
  dot.style.left = `${a.left + a.width / 2}px`; dot.style.top = `${a.top}px`;
  document.body.appendChild(dot);
  const dx = b.left - a.left, dy = b.top - a.top;
  dot.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 90}px) scale(1.3)` }, { transform: `translate(${dx}px,${dy}px) scale(.4)` }], { duration: 650, easing: 'cubic-bezier(.4,.1,.6,1)' }).onfinish = () => dot.remove();
}
