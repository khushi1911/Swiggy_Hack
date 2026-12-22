import { useStore, batchFor, set, fillBatch } from '../store';
import { ZONES, SLOTS, feeFor, MIN_ORDERS } from '../data';
import { Icon, Num } from '../ui';

/* The signature visual: kitchens -> rider -> your drop-zone, with one seat per order. */
export function Route({ count, names }) {
  const p = Math.min(1, count / MIN_ORDERS);
  const fee = feeFor(count);
  return (
    <div className="route">
      <div className="road">
        <span className="stop kitchens"><Icon n="store" s={20} /></span>
        <div className="track"><div className="fill" style={{ width: `${p * 100}%` }} />
          <div className="rider" style={{ left: `${p * 100}%` }}>
            <svg width="54" height="40" viewBox="0 0 54 40" aria-hidden="true">
              <rect x="3" y="8" width="17" height="15" rx="4" fill="#F9741F" /><path d="M7 15h9" stroke="#fff" strokeWidth="2" />
              <path d="M13 29h21l7-13h6" fill="none" stroke="#222B45" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="30" cy="8" r="5.5" fill="#222B45" /><path d="M28 14l-4 11h11l3 6" fill="none" stroke="#1F8A63" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              {[13, 43].map((x) => <g key={x} className="wheel" style={{ transformOrigin: `${x}px 32px` }}><circle cx={x} cy="32" r="6" fill="#fff" stroke="#222B45" strokeWidth="3" /><path d={`M${x - 4} 32h8`} stroke="#222B45" strokeWidth="1.5" /></g>)}
            </svg>
          </div>
        </div>
        <span className={`stop zone ${count >= MIN_ORDERS ? 'done' : ''}`}><Icon n="zone" s={20} /></span>
      </div>
      <ol className="seats" aria-label={`${count} of ${MIN_ORDERS} orders in this batch`}>
        {Array.from({ length: MIN_ORDERS }, (_, i) => (
          <li key={i} className={i < count ? `taken ${names?.[i] === 'You' ? 'me' : ''}` : ''} title={i < count ? names?.[i] || 'Classmate' : 'Open seat'}>
            {i < count ? (names?.[i] || '•').slice(0, names?.[i] === 'You' ? 3 : 1) : ''}
          </li>
        ))}
      </ol>
      <div className="tiers">
        {[[25, '1–4 orders'], [10, '5–9 orders'], [0, '10 orders']].map(([f, l]) => (
          <div key={f} className={fee === f ? 'on' : ''}><b>{f ? `₹${f}` : 'Free'}</b><span>{l}</span></div>
        ))}
      </div>
    </div>
  );
}

export function batchNames(s, b) {
  const mine = s.orders.filter((o) => o.batch === b.id);
  const earlier = Array(Math.max(0, b.count - mine.length)).fill(null);
  return [...earlier, ...mine.map((o) => o.student)];
}

export function ZonePicker() {
  const s = useStore();
  return (
    <div className="pickers">
      <fieldset><legend>Pickup spot</legend>
        {ZONES.map((z) => <button key={z.id} className={`choice ${s.zone === z.id ? 'on' : ''}`} aria-pressed={s.zone === z.id} onClick={() => set({ zone: z.id })}><b>{z.name}</b><span>{z.hint}, {z.walk} walk</span></button>)}
      </fieldset>
      <fieldset><legend>Delivery slot</legend>
        {SLOTS.map((t) => <button key={t.id} className={`choice ${s.slot === t.id ? 'on' : ''}`} aria-pressed={s.slot === t.id} onClick={() => set({ slot: t.id })}><b>{t.name}</b><span>{t.time}</span></button>)}
      </fieldset>
    </div>
  );
}

export function DropZonePage({ go }) {
  const s = useStore();
  const b = batchFor(s);
  const left = MIN_ORDERS - b.count;
  return (
    <div className="page">
      <header className="pagehead"><h1>Drop-Zone</h1><p>Everyone going to the same spot, in the same slot, shares one rider. The fee falls as more people join, for orders already placed too.</p></header>
      <ZonePicker />
      <section className="panel">
        <div className="batchhead">
          <div><h2>{ZONES[s.zone - 1].name}, {SLOTS[s.slot - 1].time}</h2><p>{b.count ? `${b.count} ordered. ${left} more and delivery is free.` : 'No orders yet. Place the first one to open this batch.'}</p></div>
          <div className="bigfee"><span>Fee per order now</span><b><Num value={feeFor(b.count)} prefix="₹" /></b></div>
        </div>
        <Route count={b.count} names={batchNames(s, b)} />
        <div className="row">
          <button className="btn" onClick={() => go('home')}>Order in this batch</button>
          {!!b.id && <button className="btn ghost" onClick={fillBatch}>Demo: fill the batch</button>}
        </div>
      </section>
      <section><h2>All batches today</h2>
        <div className="tablewrap"><table><thead><tr><th>Batch</th><th>Spot</th><th>Slot</th><th>Orders</th><th>Status</th></tr></thead><tbody>
          {[...s.batches].reverse().map((x) => <tr key={x.id}><td>#{x.id}</td><td>{ZONES[x.zone - 1].name}</td><td>{SLOTS[x.slot - 1].name}</td><td>{x.count}/{MIN_ORDERS}</td><td><span className={`pill ${x.status}`}>{{ open: 'Filling', closed: 'Full', dispatched: 'With rider', completed: 'Delivered' }[x.status]}</span></td></tr>)}
        </tbody></table></div>
      </section>
    </div>
  );
}
