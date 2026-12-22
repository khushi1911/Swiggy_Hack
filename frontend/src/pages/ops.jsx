import { useState } from 'react';
import { useStore, set, byId, advance, claimBatch, verifyPickup, completeBatch, rushKitchen, fillBatch } from '../store';
import { ZONES, SLOTS, STATUS_LABEL } from '../data';
import { Dish } from '../art';
import { Switch, Num, Empty, Icon, VegMark } from '../ui';

const value = (s, o) => o.items.reduce((a, [i, q]) => a + byId(s.menu, i).price * q, 0);

export function Restaurant({ toast }) {
  const s = useStore();
  const [rid, setRid] = useState(() => s.orders.filter((o) => o.student === 'You').at(-1)?.rid || 1);
  const [tab, setTab] = useState('orders');
  const r = byId(s.restaurants, rid);
  const mine = s.orders.filter((o) => o.rid === r.id);
  const cols = [['placed', 'New', 'Accept order'], ['accepted', 'Accepted', 'Start cooking'], ['preparing', 'Cooking', 'Mark ready'], ['ready', 'Ready for pickup', null]];
  return (
    <div className="page">
      <header className="dashhead">
        <div><h1>{r.name}</h1><label className="select">Kitchen <select value={rid} onChange={(e) => setRid(Number(e.target.value))}>{s.restaurants.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label></div>
        <Switch on={r.open} label={r.open ? 'Accepting orders' : 'Closed'} onChange={(open) => set({ restaurants: s.restaurants.map((x) => (x.id === r.id ? { ...x, open } : x)) })} />
      </header>
      <div className="stats">
        <div><span>New orders</span><b><Num value={mine.filter((o) => o.status === 'placed').length} /></b></div>
        <div><span>In the kitchen</span><b><Num value={mine.filter((o) => ['accepted', 'preparing'].includes(o.status)).length} /></b></div>
        <div><span>Ready</span><b><Num value={mine.filter((o) => o.status === 'ready').length} /></b></div>
        <div><span>Food value today</span><b><Num value={mine.reduce((a, o) => a + value(s, o), 0)} prefix="₹" /></b></div>
      </div>
      <div className="filters">{[['orders', 'Incoming orders'], ['menu', 'Menu availability']].map(([k, l]) => <button key={k} className={`chip ${tab === k ? 'on' : ''}`} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'orders' ? (
        <div className="board">
          {cols.map(([st, label, action]) => {
            const list = mine.filter((o) => o.status === st);
            return (
              <section key={st} className={`col ${st}`}>
                <h2>{label} <span>{list.length}</span></h2>
                {!list.length && <p className="muted">Nothing here</p>}
                {list.map((o) => (
                  <article key={o.id} className="ticket">
                    <header><b>#{o.id}</b><span>{o.student}, batch #{o.batch}</span></header>
                    <ul>{o.items.map(([i, q]) => <li key={i}>{q} × {byId(s.menu, i).name}</li>)}</ul>
                    <footer><span>₹{value(s, o)}</span>{action && <button className="btn small" onClick={() => { advance(o.id); toast(`Order #${o.id} updated`); }}>{action}</button>}</footer>
                  </article>
                ))}
              </section>
            );
          })}
        </div>
      ) : (
        <ul className="lines">{s.menu.filter((m) => m.rid === r.id).map((m) => <li key={m.id}><Dish kind={m.art} size={56} /><div><b>{m.name}</b><span><VegMark veg={m.veg} /> ₹{m.price}</span></div><Switch on={m.available} label={m.available ? 'In stock' : 'Sold out'} onChange={(available) => set({ menu: s.menu.map((x) => (x.id === m.id ? { ...x, available } : x)) })} /></li>)}</ul>
      )}
    </div>
  );
}

export function Delivery({ toast, celebrate }) {
  const s = useStore();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const b = s.batches.find((x) => x.status === 'dispatched' && x.partner);
  const orders = b ? s.orders.filter((o) => o.batch === b.id) : [];
  const picked = orders.length > 0 && orders.every((o) => o.status === 'picked_up');
  const ready = orders.filter((o) => ['ready', 'picked_up'].includes(o.status)).length;
  const waiting = s.batches.filter((x) => x.status === 'closed' && !x.partner);
  return (
    <div className="page narrow">
      <header className="dashhead"><div><h1>Rider desk</h1><p className="muted">{s.delivered} batches delivered this session</p></div>
        <Switch on={s.online || !!b} label={s.online || b ? 'Online' : 'Offline'} onChange={(online) => (b ? toast('Complete your active delivery first') : set({ online }))} />
      </header>
      {!b && !s.online && <Empty art={<Icon n="bike" s={56} />} title="You are offline"><p>Go online to pick up a full batch.</p><button className="btn" onClick={() => set({ online: true })}>Go online</button></Empty>}
      {!b && s.online && (
        <section className="panel">
          {waiting.length ? (
            <><h2>Batch #{waiting[0].id} is full</h2><p>{waiting[0].count} orders to {ZONES[waiting[0].zone - 1].name}, {SLOTS[waiting[0].slot - 1].time}.</p><button className="btn" onClick={() => { claimBatch(); setCode(''); setErr(''); }}>Claim this batch</button></>
          ) : (
            <><div className="radar"><i /><i /><Icon n="bike" s={28} /></div><h2>Waiting for a full batch</h2><p>A batch can be claimed once it reaches 10 orders.</p><button className="btn ghost" onClick={fillBatch}>Demo: fill the current batch</button></>
          )}
        </section>
      )}
      {b && (
        <>
          <section className="panel">
            <h2>Batch #{b.id} to {ZONES[b.zone - 1].name}</h2>
            <p className="muted">{ZONES[b.zone - 1].hint}, {SLOTS[b.slot - 1].time}</p>
            <div className="meter"><i style={{ width: `${orders.length ? (ready / orders.length) * 100 : 0}%` }} /></div>
            <p>{picked ? 'All orders are on board.' : `${ready} of ${orders.length} orders are ready.`}</p>
            {!picked && (
              <>
                <div className="slip"><span>Pickup slip code</span><b>{b.code}</b></div>
                <form className="verify" onSubmit={(e) => { e.preventDefault(); const msg = verifyPickup(b.id, code); setErr(msg || ''); if (!msg) toast('Pickup verified'); }}>
                  <label htmlFor="pc">Enter the code to verify pickup</label>
                  <div className="row"><input id="pc" className="codein" value={code} maxLength={6} onChange={(e) => setCode(e.target.value.toUpperCase())} autoComplete="off" /><button className="btn">Verify pickup</button></div>
                </form>
                {err && <p className="error" role="alert">{err}</p>}
                {ready < orders.length && <button className="btn ghost" onClick={() => { rushKitchen(b.id); setErr(''); }}>Demo: finish all cooking</button>}
              </>
            )}
            {picked && <button className="btn wide" onClick={() => { completeBatch(b.id); celebrate(); toast('Batch delivered'); }}>Mark batch delivered</button>}
          </section>
          <ul className="lines">{orders.map((o) => <li key={o.id}><Dish kind={byId(s.restaurants, o.rid).art} size={48} /><div><b>{byId(s.restaurants, o.rid).name}</b><span>#{o.id} for {o.student}</span></div><span className={`pill ${o.status}`}>{STATUS_LABEL[o.status]}</span></li>)}</ul>
        </>
      )}
    </div>
  );
}
