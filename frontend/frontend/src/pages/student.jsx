import { useState } from 'react';
import { useStore, set, byId, linesOf, sum, addToCart, batchFor, placeOrder, advance, createGroup, joinGroup, friendAdds, groupLines } from '../store';
import { CUISINES, ZONES, SLOTS, STATUSES, STATUS_LABEL, feeFor, MIN_ORDERS } from '../data';
import { Dish } from '../art';
import { Icon, VegMark, Stepper, Switch, Num, Empty, flyToCart } from '../ui';
import { Route, ZonePicker, batchNames } from './dropzone';

export function Home({ go }) {
  const s = useStore();
  const [q, setQ] = useState('');
  const [cuisine, setCuisine] = useState(null);
  const [veg, setVeg] = useState(false);
  const [sort, setSort] = useState('rating');
  const b = batchFor(s);
  const needle = q.trim().toLowerCase();
  const list = s.restaurants
    .filter((r) => (!cuisine || r.cuisine === cuisine) && (!veg || r.veg))
    .filter((r) => !needle || (r.name + r.cuisine + s.menu.filter((m) => m.rid === r.id && (!veg || m.veg)).map((m) => m.name).join(' ')).toLowerCase().includes(needle))
    .sort((a, z) => (sort === 'rating' ? z.rating - a.rating : sort === 'fast' ? a.mins - z.mins : a.forTwo - z.forTwo));
  return (
    <div className="page">
      <section className="hero">
        <div className="herotext">
          <h1>Share the ride.<br />Skip the delivery fee.</h1>
          <p>{b.count ? `${b.count} people are ordering to ${ZONES[s.zone - 1].name} right now.` : `Start a batch to ${ZONES[s.zone - 1].name}.`} At 10 orders, delivery is free for all of you.</p>
          <div className="row"><button className="btn" onClick={() => go('dropzone')}>View live batch</button><button className="btn ghost" onClick={() => go('group')}>Order with friends</button></div>
        </div>
        <div className="herolive">
          <div className="batchmini"><span>{SLOTS[s.slot - 1].name}, {SLOTS[s.slot - 1].time}</span><b>Fee now <Num value={feeFor(b.count)} prefix="₹" /></b></div>
          <Route count={b.count} names={batchNames(s, b)} />
        </div>
      </section>

      <label className="search"><Icon n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for dosa, momos or a kitchen" aria-label="Search restaurants and dishes" /></label>

      <section>
        <h2>What are you craving?</h2>
        <div className="cuisines">
          {CUISINES.map((c) => <button key={c.name} className={cuisine === c.name ? 'on' : ''} aria-pressed={cuisine === c.name} onClick={() => setCuisine(cuisine === c.name ? null : c.name)}><Dish kind={c.art} size={88} /><span>{c.name}</span></button>)}
        </div>
      </section>

      <section>
        <div className="listhead">
          <h2>{list.length} {list.length === 1 ? 'kitchen' : 'kitchens'} near campus</h2>
          <div className="filters">
            <Switch on={veg} onChange={setVeg} label="Pure veg" />
            {[['rating', 'Top rated'], ['fast', 'Fastest'], ['cheap', 'Budget']].map(([k, l]) => <button key={k} className={`chip ${sort === k ? 'on' : ''}`} aria-pressed={sort === k} onClick={() => setSort(k)}>{l}</button>)}
          </div>
        </div>
        {!list.length && <Empty title="No kitchen matches that"><button className="btn ghost" onClick={() => { setQ(''); setCuisine(null); setVeg(false); }}>Clear filters</button></Empty>}
        <div className="grid">
          {list.map((r) => (
            <button key={r.id} className={`rcard ${r.open ? '' : 'closed'}`} onClick={() => r.open && go(`menu-${r.id}`)} disabled={!r.open}>
              <div className="banner" style={{ background: r.tone }}>
                <Dish kind={r.art} size={150} steam={['dosa', 'biryani', 'chai', 'noodles'].includes(r.art)} />
                {!r.open && <em>Closed right now</em>}
                {r.veg && <em className="vegtag">Pure veg</em>}
              </div>
              <div className="rbody">
                <h3>{r.name}</h3>
                <p className="meta"><span className="rating"><Icon n="star" s={12} />{r.rating}</span><span><Icon n="clock" s={13} />{r.mins} min</span><span>₹{r.forTwo} for two</span></p>
                <p>{r.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Menu({ rid, go, toast }) {
  const s = useStore();
  const r = byId(s.restaurants, rid);
  const [veg, setVeg] = useState(false);
  const [cat, setCat] = useState('All');
  if (!r) return <Empty title="That kitchen is not listed"><button className="btn" onClick={() => go('home')}>See all kitchens</button></Empty>;
  const inGroup = s.groupMode && s.group && !s.group.locked;
  const bag = inGroup ? s.group.members.find((m) => m.name === 'You').items : s.cart;
  const items = s.menu.filter((m) => m.rid === r.id);
  const cats = ['All', ...new Set(items.map((m) => m.category))];
  const shown = items.filter((m) => (!veg || m.veg) && (cat === 'All' || m.category === cat));
  const add = (m, e) => {
    const btn = e.currentTarget;
    const res = addToCart(m.id, 1);
    flyToCart(btn);
    if (res.replaced) toast('Started a new cart. A cart holds one kitchen at a time.');
  };
  return (
    <div className="page">
      <button className="back" onClick={() => go('home')}><Icon n="back" />All kitchens</button>
      <header className="menuhead" style={{ background: r.tone }}>
        <div><h1>{r.name}</h1><p>{r.desc}</p><p className="meta"><span className="rating"><Icon n="star" s={12} />{r.rating}</span><span><Icon n="clock" s={13} />{r.mins} min</span></p></div>
        <Dish kind={r.art} size={150} steam />
      </header>
      {inGroup && <div className="banner-note"><Icon n="users" />Adding to the group cart “{s.group.name}”. <button className="link" onClick={() => set({ groupMode: false })}>Order just for me instead</button></div>}
      <div className="listhead">
        <div className="filters">{cats.map((c) => <button key={c} className={`chip ${cat === c ? 'on' : ''}`} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}</div>
        <Switch on={veg} onChange={setVeg} label="Veg only" />
      </div>
      <div className="foods">
        {!shown.length && <Empty title="No vegetarian dishes in this category" />}
        {shown.map((m) => (
          <article key={m.id} className={`food-card ${m.available ? '' : 'closed'}`}>
            <div className="finfo"><VegMark veg={m.veg} />{m.best && <span className="best">Bestseller</span>}<h3>{m.name}</h3><b>₹{m.price}</b><p>{m.desc}</p></div>
            <div className="fart"><Dish kind={m.art} size={112} />{m.available ? <Stepper label={m.name} qty={bag[m.id]} onAdd={(e) => add(m, e)} onSub={() => addToCart(m.id, -1)} /> : <span className="soldout">Sold out</span>}</div>
          </article>
        ))}
      </div>
      {!!Object.keys(bag).length && (
        <button className="stickybar" onClick={() => go(inGroup ? 'group' : 'cart')}>
          <span>{Object.values(bag).reduce((a, n) => a + n, 0)} items, ₹{sum(linesOf(bag, s.menu))}</span><b>{inGroup ? 'Open group cart' : 'View cart'}</b>
        </button>
      )}
    </div>
  );
}

function Bill({ subtotal, fee }) {
  return (
    <dl className="bill">
      <div><dt>Items</dt><dd>₹{subtotal}</dd></div>
      <div><dt>Delivery, shared</dt><dd>{fee < 25 && <s>₹25</s>} {fee ? `₹${fee}` : 'Free'}</dd></div>
      <div className="total"><dt>To pay</dt><dd><Num value={subtotal + fee} prefix="₹" /></dd></div>
    </dl>
  );
}

export function Cart({ go }) {
  const s = useStore();
  const lines = linesOf(s.cart, s.menu);
  if (!lines.length) return <div className="page"><Empty art={<Dish kind="thali" size={120} />} title="Your cart is empty"><button className="btn" onClick={() => go('home')}>Find food</button></Empty></div>;
  const b = batchFor(s);
  return (
    <div className="page split">
      <div>
        <h1>Cart</h1>
        <p className="muted">From {byId(s.restaurants, lines[0].item.rid).name}</p>
        <ul className="lines">
          {lines.map(({ item, qty }) => <li key={item.id}><Dish kind={item.art} size={60} /><div><b>{item.name}</b><span><VegMark veg={item.veg} /> ₹{item.price}</span></div><Stepper label={item.name} qty={qty} onAdd={() => addToCart(item.id, 1)} onSub={() => addToCart(item.id, -1)} /></li>)}
        </ul>
      </div>
      <aside className="panel">
        <h2>Bill</h2>
        <Bill subtotal={sum(lines)} fee={feeFor(b.count + 1)} />
        <p className="hint">You would be order {b.count + 1} of {MIN_ORDERS} in the {ZONES[s.zone - 1].name} batch.</p>
        <button className="btn wide" onClick={() => go('checkout')}>Go to checkout</button>
      </aside>
    </div>
  );
}

export function Checkout({ go, celebrate, forGroup }) {
  const s = useStore();
  const [pay, setPay] = useState('UPI');
  const [busy, setBusy] = useState(false);
  const lines = forGroup ? groupLines(s) : linesOf(s.cart, s.menu);
  if (!lines.length) return <div className="page"><Empty title="Nothing to check out"><button className="btn" onClick={() => go('home')}>Find food</button></Empty></div>;
  const kitchens = new Set(lines.map((l) => l.item.rid)).size;
  const fee = feeFor(batchFor(s).count + kitchens);
  const pending = () => {
    setBusy(true);
    setTimeout(() => {
      const [id] = placeOrder(lines);
      set(forGroup ? { group: null, groupMode: false } : { cart: {} });
      celebrate();
      go(`track-${id}`);
    }, 1100);
  };
  return (
    <div className="page split">
      <div>
        <h1>{forGroup ? 'Group checkout' : 'Checkout'}</h1>
        <ZonePicker />
        <fieldset className="pay"><legend>Payment (simulated)</legend>
          {['UPI', 'Card', 'Campus wallet'].map((p) => <button key={p} className={`chip ${pay === p ? 'on' : ''}`} aria-pressed={pay === p} onClick={() => setPay(p)}>{p}</button>)}
        </fieldset>
      </div>
      <aside className="panel">
        <h2>{lines.reduce((a, l) => a + l.qty, 0)} items</h2>
        <ul className="mini">{lines.map((l) => <li key={l.item.id}><span>{l.qty} × {l.item.name}</span><span>₹{l.qty * l.item.price}</span></li>)}</ul>
        <Bill subtotal={sum(lines)} fee={fee * kitchens} />
        <button className="btn wide" disabled={busy} onClick={pending}>{busy ? <span className="spinner" /> : `Pay ₹${sum(lines) + fee * kitchens} with ${pay}`}</button>
      </aside>
    </div>
  );
}

export function Orders({ go }) {
  const s = useStore();
  const mine = s.orders.filter((o) => o.student === 'You').reverse();
  if (!mine.length) return <div className="page"><Empty art={<Dish kind="chai" size={120} />} title="No orders yet"><button className="btn" onClick={() => go('home')}>Place your first order</button></Empty></div>;
  return (
    <div className="page"><h1>My orders</h1>
      <ul className="lines">{mine.map((o) => { const r = byId(s.restaurants, o.rid); return <li key={o.id}><Dish kind={r.art} size={60} /><div><b>{r.name}</b><span>#{o.id}, batch #{o.batch}</span></div><span className={`pill ${o.status}`}>{STATUS_LABEL[o.status]}</span><button className="btn ghost" onClick={() => go(`track-${o.id}`)}>Track order</button></li>; })}</ul>
    </div>
  );
}

export function Track({ id, go }) {
  const s = useStore();
  const o = byId(s.orders, id);
  if (!o) return <Empty title="Order not found"><button className="btn" onClick={() => go('orders')}>My orders</button></Empty>;
  const step = STATUSES.indexOf(o.status);
  const b = byId(s.batches, o.batch);
  const r = byId(s.restaurants, o.rid);
  const lines = o.items.map(([i, qty]) => ({ item: byId(s.menu, i), qty }));
  const next = ['Waiting for the kitchen to accept', 'Cooking starts shortly', 'Your food is on the stove', b.status === 'open' ? 'Waiting for the batch to fill' : 'Waiting for the rider to collect', 'Head to the pickup spot soon', 'Collect it and enjoy'][step];
  return (
    <div className="page split">
      <div>
        <button className="back" onClick={() => go('orders')}><Icon n="back" />My orders</button>
        <h1>{STATUS_LABEL[o.status]}</h1>
        <p className="muted">{next}. Drop at {ZONES[o.zone - 1].name}, {SLOTS[o.slot - 1].time}.</p>
        <ol className="timeline">
          {STATUSES.map((st, i) => <li key={st} className={i < step || step === 5 ? 'done' : i === step ? 'now' : ''}><i>{(i < step || step === 5) && <Icon n="check" s={14} />}</i><span>{STATUS_LABEL[st]}</span></li>)}
        </ol>
        {step < 3 && <button className="btn ghost" onClick={() => advance(o.id)}>Demo: move to next step</button>}
        {step >= 3 && step < 5 && <p className="hint">The rider moves this step. Switch to the Delivery role at the top to finish the trip.</p>}
      </div>
      <aside className="panel">
        <h2>{r.name}, order #{o.id}</h2>
        <ul className="mini">{lines.map((l) => <li key={l.item.id}><span>{l.qty} × {l.item.name}</span><span>₹{l.qty * l.item.price}</span></li>)}</ul>
        <Bill subtotal={sum(lines)} fee={feeFor(b.count)} />
        <h3>Batch #{b.id}</h3>
        <Route count={b.count} names={batchNames(s, b)} />
      </aside>
    </div>
  );
}

export function Group({ go, toast }) {
  const s = useStore();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const g = s.group;
  if (!g) {
    return (
      <div className="page"><header className="pagehead"><h1>Order together</h1><p>One cart, one code. Everyone adds their own food and sees their own share.</p></header>
        <div className="twoup">
          <form className="panel" onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 2) return setErr('Give the group a name of at least 2 letters.'); createGroup(name.trim()); setErr(''); }}>
            <h2>Start a group</h2><label htmlFor="gname">Group name</label><input id="gname" value={name} onChange={(e) => setName(e.target.value)} placeholder="Exam week snacks" />
            <button className="btn">Create group</button>
          </form>
          <form className="panel" onSubmit={(e) => { e.preventDefault(); setErr(joinGroup(code) || ''); }}>
            <h2>Join a group</h2><label htmlFor="gcode">Invite code</label><input id="gcode" className="codein" value={code} maxLength={10} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="BLOCKC24" />
            <button className="btn">Join group</button>
          </form>
        </div>
        {err && <p className="error" role="alert">{err}</p>}
      </div>
    );
  }
  const lines = groupLines(s);
  const total = sum(lines);
  const kitchens = new Set(lines.map((l) => l.item.rid)).size || 1;
  const fees = feeFor(batchFor(s).count + kitchens) * kitchens;
  const people = g.members.filter((m) => Object.keys(m.items).length).length || 1;
  const copy = () => { const done = () => toast(`Copied ${g.code}`); navigator.clipboard?.writeText(g.code).then(done, () => toast(`Code: ${g.code}`)) ?? toast(`Code: ${g.code}`); };
  return (
    <div className="page split">
      <div>
        <h1>{g.name}</h1>
        <div className="invite">
          <span>Invite code</span>
          <div className="tiles">{g.code.split('').map((c, i) => <b key={i} style={{ animationDelay: `${i * 50}ms` }}>{c}</b>)}</div>
          <button className="btn ghost" onClick={copy}><Icon n="copy" />Copy code</button>
        </div>
        <div className="row">
          {!g.locked && <button className="btn" onClick={() => { set({ groupMode: true }); go('home'); }}>Add my food</button>}
          {!g.locked && <button className="btn ghost" onClick={() => { const r = friendAdds(); if (r) toast(`${r.who} ${r.joined ? 'joined and ' : ''}added ${r.dish}`); }}>Demo: a friend adds food</button>}
          <button className="link" onClick={() => set({ group: null, groupMode: false })}>Leave group</button>
        </div>
        <ul className="members">
          {g.members.map((m) => {
            const ml = linesOf(m.items, s.menu);
            return (
              <li key={m.name}>
                <span className="avatar">{m.name === 'You' ? 'Y' : m.name[0]}</span>
                <div><b>{m.name}{m.name === g.host && <small>Host</small>}</b>
                  {ml.length ? ml.map((l) => <span key={l.item.id} className="itemline">{l.qty} × {l.item.name}</span>) : <span className="muted">Nothing added yet</span>}
                </div>
                <em>₹{sum(ml)}</em>
              </li>
            );
          })}
        </ul>
      </div>
      <aside className="panel">
        <h2>Shared summary</h2>
        {!lines.length ? <p className="muted">Add food to see the split.</p> : (
          <>
            <Bill subtotal={total} fee={fees} />
            <h3>Each person pays</h3>
            <ul className="mini">{g.members.filter((m) => Object.keys(m.items).length).map((m, i) => <li key={m.name}><span>{m.name}</span><span>₹{sum(linesOf(m.items, s.menu)) + Math.floor(fees / people) + (i < fees % people ? 1 : 0)}</span></li>)}</ul>
            {g.host === 'You' ? (
              g.locked
                ? <><button className="btn wide" onClick={() => go('gcheckout')}>Check out for everyone</button><button className="link" onClick={() => set({ group: { ...g, locked: false } })}>Reopen the group</button></>
                : <button className="btn wide" onClick={() => set({ group: { ...g, locked: true }, groupMode: false })}><Icon n="lock" />Lock the cart</button>
            ) : <><p className="hint">{g.host} is the host and places the order.</p><button className="btn wide ghost" onClick={() => set({ group: { ...g, host: 'You' } })}>Demo: make me host</button></>}
          </>
        )}
      </aside>
    </div>
  );
}
