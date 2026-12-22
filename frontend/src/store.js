import { useSyncExternalStore } from 'react';
import { RESTAURANTS, MENU, CLASSMATES, feeFor, MIN_ORDERS, STATUSES } from './data';

const KEY = 'campuscrave-demo-v1';
const rand = (n) => Array.from({ length: n }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

const mkOrder = (id, student, rid, items, extra = {}) => ({ id, student, rid, items, status: 'placed', zone: 3, slot: 2, batch: 41, at: Date.now(), ...extra });

const initial = () => ({
  user: null,
  restaurants: RESTAURANTS,
  menu: MENU,
  cart: {},            // itemId -> qty
  zone: 3, slot: 2,
  batches: [{ id: 41, zone: 3, slot: 2, count: 6, status: 'open', code: null, partner: false }],
  nextBatch: 42,
  orders: [
    mkOrder(1201, 'Aarav', 1, [[101, 2], [105, 2]]),
    mkOrder(1202, 'Diya', 1, [[103, 1]], { status: 'accepted' }),
    mkOrder(1203, 'Kabir', 2, [[106, 1]], { status: 'preparing' }),
    mkOrder(1204, 'Meera', 3, [[113, 2]], { status: 'preparing' }),
    mkOrder(1205, 'Rohan', 6, [[121, 3]], { status: 'ready' }),
    mkOrder(1206, 'Sana', 1, [[104, 1]]),
  ],
  nextOrder: 1207,
  group: null,         // { name, code, host, members:[{name, items:{}}], locked }
  groupMode: false,
  online: false,
  delivered: 0,
});

let state;
try { state = { ...initial(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { state = initial(); }
const subs = new Set();
export function set(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: keep in memory */ }
  subs.forEach((f) => f());
}
export const get = () => state;
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, get);

export const byId = (list, id) => list.find((x) => x.id === Number(id));
export const linesOf = (cart, menu) => Object.entries(cart).map(([id, qty]) => ({ item: byId(menu, id), qty })).filter((l) => l.item && l.qty > 0);
export const sum = (lines) => lines.reduce((a, l) => a + l.item.price * l.qty, 0);
export const batchFor = (s, zone = s.zone, slot = s.slot) =>
  [...s.batches].reverse().find((b) => b.zone === zone && b.slot === slot && b.status === 'open') || { id: null, zone, slot, count: 0, status: 'open' };

const bump = (bag, id, d) => { const n = { ...bag, [id]: Math.max(0, Math.min(20, (bag[id] || 0) + d)) }; if (!n[id]) delete n[id]; return n; };

/* One cart holds one restaurant, matching the backend's OrderCreate shape. */
export function addToCart(itemId, d = 1) {
  const s = get();
  const item = byId(s.menu, itemId);
  if (s.groupMode && s.group && !s.group.locked) {
    set({ group: { ...s.group, members: s.group.members.map((m) => (m.name === 'You' ? { ...m, items: bump(m.items, itemId, d) } : m)) } });
    return { group: true };
  }
  const other = linesOf(s.cart, s.menu).some((l) => l.item.rid !== item.rid);
  set({ cart: bump(other && d > 0 ? {} : s.cart, itemId, d) });
  return { replaced: other && d > 0 };
}

function joinBatch(s, zone, slot) {
  let batches = [...s.batches];
  let nextBatch = s.nextBatch;
  let b = batchFor(s, zone, slot);
  if (!b.id) { b = { id: nextBatch++, zone, slot, count: 0, status: 'open', code: null, partner: false }; batches.push(b); }
  const count = b.count + 1;
  const updated = { ...b, count, status: count >= MIN_ORDERS ? 'closed' : 'open' };
  return { batches: batches.map((x) => (x.id === b.id ? updated : x)), nextBatch, batch: updated };
}

/* One order per restaurant in the cart; all ride the same batch. */
export function placeOrder(lines) {
  let s = get();
  const rids = [...new Set(lines.map((l) => l.item.rid))];
  const ids = [];
  for (const rid of rids) {
    const j = joinBatch(s, s.zone, s.slot);
    const order = mkOrder(s.nextOrder, 'You', rid, lines.filter((l) => l.item.rid === rid).map((l) => [l.item.id, l.qty]), { zone: s.zone, slot: s.slot, batch: j.batch.id });
    ids.push(order.id);
    s = { ...s, batches: j.batches, nextBatch: j.nextBatch, orders: [...s.orders, order], nextOrder: s.nextOrder + 1 };
  }
  set({ batches: s.batches, nextBatch: s.nextBatch, orders: s.orders, nextOrder: s.nextOrder });
  return ids;
}

/* A classmate joins the batch: this is what makes Drop-Zone feel live. */
export function classmateJoins(force = false) {
  const s = get();
  const b = batchFor(s);
  const mine = s.orders.some((o) => o.student === 'You' && o.batch === b.id);
  if (!b.id || (!force && !mine && b.count >= 8)) return null;
  const who = CLASSMATES[b.count % CLASSMATES.length];
  const open = s.restaurants.filter((r) => r.open);
  if (!open.length) return null;
  const r = open[b.count % open.length];
  const dish = s.menu.find((m) => m.rid === r.id);
  const j = joinBatch(s, s.zone, s.slot);
  set({ batches: j.batches, nextBatch: j.nextBatch, orders: [...s.orders, mkOrder(s.nextOrder, who, r.id, [[dish.id, 1]], { zone: s.zone, slot: s.slot, batch: b.id })], nextOrder: s.nextOrder + 1 });
  return { who, full: j.batch.status === 'closed' };
}
export function fillBatch() { let guard = 12; while (guard-- && batchFor(get()).id && classmateJoins(true)) { /* until full */ } }

export function advance(orderId) {
  set((s) => ({ orders: s.orders.map((o) => (o.id === orderId && STATUSES.indexOf(o.status) < 3 ? { ...o, status: STATUSES[STATUSES.indexOf(o.status) + 1] } : o)) }));
}
export const rushKitchen = (batchId) => set((s) => ({ orders: s.orders.map((o) => (o.batch === batchId && ['placed', 'accepted', 'preparing'].includes(o.status) ? { ...o, status: 'ready' } : o)) }));

export function claimBatch() {
  const s = get();
  const b = s.batches.find((x) => x.status === 'closed' && !x.partner);
  if (!b) return null;
  set({ batches: s.batches.map((x) => (x.id === b.id ? { ...x, status: 'dispatched', partner: true, code: rand(6) } : x)) });
  return b.id;
}
export function verifyPickup(batchId, code) {
  const s = get();
  const b = byId(s.batches, batchId);
  if (code.trim().toUpperCase() !== b.code) return 'That code does not match. Check the pickup slip and try again.';
  if (s.orders.some((o) => o.batch === batchId && o.status !== 'ready')) return 'Some orders are still in the kitchen.';
  set({ orders: s.orders.map((o) => (o.batch === batchId ? { ...o, status: 'picked_up' } : o)) });
  return null;
}
export function completeBatch(batchId) {
  set((s) => ({
    orders: s.orders.map((o) => (o.batch === batchId ? { ...o, status: 'delivered' } : o)),
    batches: s.batches.map((b) => (b.id === batchId ? { ...b, status: 'completed' } : b)),
    online: false, delivered: s.delivered + 1,
  }));
}

/* Groups */
export function createGroup(name) {
  set({ group: { name, code: rand(8), host: 'You', locked: false, members: [{ name: 'You', items: {} }] }, groupMode: true });
}
export function joinGroup(code) {
  const c = code.trim().toUpperCase();
  if (get().group?.code === c) return null;
  if (c !== 'BLOCKC24') return 'No open group has that code. Try the sample code BLOCKC24.';
  set({ group: { name: 'Block C Movie Night', code: c, host: 'Meera', locked: false, members: [{ name: 'Meera', items: { 115: 1, 117: 1 } }, { name: 'Kabir', items: { 116: 1 } }, { name: 'You', items: {} }] }, groupMode: true });
  return null;
}
export function friendAdds() {
  const s = get();
  const g = s.group;
  if (!g || g.locked) return null;
  const pool = ['Diya', 'Rohan', 'Sana', 'Ananya'];
  const friends = g.members.filter((m) => m.name !== 'You');
  const newName = pool.find((n) => !g.members.some((m) => m.name === n));
  const target = friends.length < 3 && newName ? newName : friends[Math.floor(Math.random() * friends.length)]?.name;
  if (!target) return null;
  const rid = linesOf(Object.assign({}, ...g.members.map((m) => m.items)), s.menu)[0]?.item.rid || 4;
  const options = s.menu.filter((m) => m.rid === rid && m.available);
  const dish = options[Math.floor(Math.random() * options.length)];
  if (!dish) return null;
  const exists = g.members.some((m) => m.name === target);
  const members = exists ? g.members : [...g.members, { name: target, items: {} }];
  set({ group: { ...g, members: members.map((m) => (m.name === target ? { ...m, items: bump(m.items, dish.id, 1) } : m)) } });
  return { who: target, dish: dish.name, joined: !exists };
}
export const groupLines = (s) => {
  const total = {};
  s.group?.members.forEach((m) => Object.entries(m.items).forEach(([id, q]) => { total[id] = (total[id] || 0) + q; }));
  return linesOf(total, s.menu);
};

export function reset() { const user = get().user; set({ ...initial(), user }); }
export { feeFor };
