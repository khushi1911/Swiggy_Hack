import { useState } from 'react';
import { useStore, set, byId } from '../store';
import { HISTORY, SLOTS, CLASSMATES } from '../data';
import { Num, Switch } from '../ui';

/* Single-series horizontal bars: one hue, value at the end, hover for detail. */
function Bars({ rows, fmt = (v) => v }) {
  const max = Math.max(...rows.map((r) => r.v), 1);
  return (
    <ul className="bars">
      {rows.map((r, i) => (
        <li key={r.k} tabIndex={0} data-tip={r.tip}>
          <span>{r.k}</span>
          <div><i style={{ width: `${(r.v / max) * 82}%`, animationDelay: `${i * 60}ms` }} /><b>{fmt(r.v)}</b></div>
        </li>
      ))}
    </ul>
  );
}

function AreaChart({ data }) {
  const [hover, setHover] = useState(null);
  const W = 640, H = 220, L = 34, B = 26, T = 16;
  const max = 200;
  const x = (i) => L + (i * (W - L - 12)) / (data.length - 1);
  const y = (v) => T + (H - T - B) * (1 - v / max);
  const line = data.map(([, v], i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('');
  return (
    <div className="chartbox">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Orders by hour, peaking at 1 PM and 8 PM" onMouseLeave={() => setHover(null)}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - L) / (W - L - 12)) * (data.length - 1))))); }}>
        {[0, 50, 100, 150, 200].map((v) => <g key={v}><line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} className="gridline" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
        <path d={`${line}L${x(data.length - 1)} ${y(0)}L${L} ${y(0)}Z`} className="area" />
        <path d={line} className="aline" pathLength="1" />
        {data.map(([h], i) => <text key={h} x={x(i)} y={H - 6} textAnchor="middle">{h}</text>)}
        {hover !== null && <g><line x1={x(hover)} x2={x(hover)} y1={T} y2={y(0)} className="cross" /><circle cx={x(hover)} cy={y(data[hover][1])} r="5" className="dot" /></g>}
      </svg>
      {hover !== null && <div className="tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(data[hover][1]) / H) * 100}%` }}><b>{data[hover][1]} orders</b>{data[hover][0]}</div>}
    </div>
  );
}

export function Admin() {
  const s = useStore();
  const [tab, setTab] = useState('Dashboard');
  const [metric, setMetric] = useState('orders');
  const qty = { ...HISTORY.dishes };
  const perf = s.restaurants.map((r) => ({ r, orders: HISTORY.restaurants[r.id][0], revenue: HISTORY.restaurants[r.id][1] }));
  s.orders.forEach((o) => {
    const p = perf.find((x) => x.r.id === o.rid);
    p.orders += 1;
    o.items.forEach(([i, q]) => { qty[i] = (qty[i] || 0) + q; p.revenue += byId(s.menu, i).price * q; });
  });
  const dishes = Object.entries(qty).map(([i, v]) => ({ k: byId(s.menu, i).name, v, tip: `${v} plates from ${byId(s.restaurants, byId(s.menu, i).rid).name}` })).sort((a, b) => b.v - a.v).slice(0, 7);
  const ranked = [...perf].sort((a, b) => b[metric] - a[metric]).map((p) => ({ k: p.r.name, v: p[metric], tip: `${p.orders} orders, ₹${p.revenue.toLocaleString('en-IN')} revenue, rated ${p.r.rating}` }));
  const totalOrders = perf.reduce((a, p) => a + p.orders, 0);
  const users = [
    { name: 'Demo Student', role: 'Student', email: 'student@campus.edu' },
    ...CLASSMATES.slice(0, 6).map((n) => ({ name: n, role: 'Student', email: `${n.toLowerCase()}@campus.edu` })),
    { name: 'Dosa Junction', role: 'Restaurant', email: 'kitchen@campus.edu' },
    { name: 'Ravi Kumar', role: 'Delivery partner', email: 'rider@campus.edu' },
    { name: 'Campus Admin', role: 'Admin', email: 'admin@campus.edu' },
  ];
  return (
    <div className="page">
      <header className="dashhead"><div><h1>Campus control room</h1><p className="muted">Sample history plus everything ordered in this demo</p></div>
        <div className="filters">{['Dashboard', 'Analytics', 'Restaurants', 'Users'].map((t) => <button key={t} className={`chip ${tab === t ? 'on' : ''}`} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>
      </header>
      {tab === 'Dashboard' && (
        <>
          <div className="stats">
            <div><span>Total orders</span><b><Num value={totalOrders} /></b></div>
            <div><span>Active orders</span><b><Num value={s.orders.filter((o) => o.status !== 'delivered').length} /></b></div>
            <div><span>Revenue</span><b><Num value={perf.reduce((a, p) => a + p.revenue, 0)} prefix="₹" /></b></div>
            <div><span>Kitchens open</span><b><Num value={s.restaurants.filter((r) => r.open).length} /></b></div>
          </div>
          <section className="panel"><h2>Orders by hour</h2><AreaChart data={HISTORY.hours} /></section>
          <section className="panel"><h2>Busiest delivery slots</h2><Bars rows={SLOTS.map((t) => ({ k: `${t.name}, ${t.time}`, v: HISTORY.slots[t.id] + s.orders.filter((o) => o.slot === t.id).length, tip: t.time }))} /></section>
        </>
      )}
      {tab === 'Analytics' && (
        <div className="twoup">
          <section className="panel"><h2>Popular dishes, plates sold</h2><Bars rows={dishes} /></section>
          <section className="panel"><div className="listhead"><h2>Restaurant performance</h2><div className="filters">{['orders', 'revenue'].map((m) => <button key={m} className={`chip ${metric === m ? 'on' : ''}`} aria-pressed={metric === m} onClick={() => setMetric(m)}>{m === 'orders' ? 'Orders' : 'Revenue'}</button>)}</div></div><Bars key={metric} rows={ranked} fmt={(v) => (metric === 'revenue' ? `₹${(v / 1000).toFixed(1)}k` : v)} /></section>
        </div>
      )}
      {tab === 'Restaurants' && (
        <div className="tablewrap"><table><thead><tr><th>Kitchen</th><th>Cuisine</th><th>Orders</th><th>Revenue</th><th>Listed as open</th></tr></thead><tbody>
          {perf.map((p) => <tr key={p.r.id}><td>{p.r.name}</td><td>{p.r.cuisine}</td><td>{p.orders}</td><td>₹{p.revenue.toLocaleString('en-IN')}</td><td><Switch on={p.r.open} label={p.r.open ? 'Open' : 'Closed'} onChange={(open) => set({ restaurants: s.restaurants.map((x) => (x.id === p.r.id ? { ...x, open } : x)) })} /></td></tr>)}
        </tbody></table></div>
      )}
      {tab === 'Users' && (
        <div className="tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>{users.map((u) => <tr key={u.email}><td>{u.name}</td><td>{u.email}</td><td><span className="pill">{u.role}</span></td></tr>)}</tbody></table></div>
      )}
    </div>
  );
}
