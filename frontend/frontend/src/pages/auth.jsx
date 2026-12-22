import { useState } from 'react';
import { set } from '../store';
import { Dish } from '../art';
import { Logo } from '../ui';

export const ROLES = [['student', 'Student', 'home'], ['restaurant', 'Restaurant', 'kitchen'], ['delivery', 'Delivery', 'rider'], ['admin', 'Admin', 'admin']];

export function Auth({ go }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('student');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const enter = (r, name) => { set({ user: { name, role: r } }); go(ROLES.find((x) => x[0] === r)[2]); };
  const submit = (e) => {
    e.preventDefault();
    if (mode === 'register' && f.name.trim().length < 2) return setErr('Enter your full name.');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter an email like you@campus.edu.');
    if (f.password.length < 8) return setErr('Use a password of at least 8 characters.');
    enter(role, f.name.trim() || f.email.split('@')[0]);
  };
  const field = (k, label, type, ph) => <><label htmlFor={k}>{label}</label><input id={k} type={type} placeholder={ph} value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setErr(''); }} /></>;
  return (
    <div className="auth">
      <section className="authart">
        <Logo />
        <h1>Campus cravings, delivered together.</h1>
        <div className="orbit" aria-hidden="true">
          <Dish kind="biryani" size={200} steam />
          {['dosa', 'momos', 'chai', 'pizza', 'burger', 'salad'].map((k, i) => <span key={k} style={{ '--a': `${i * 60}deg` }}><Dish kind={k} size={74} /></span>)}
        </div>
      </section>
      <section className="authform">
        <form onSubmit={submit} noValidate>
          <div className="tabs">{[['login', 'Log in'], ['register', 'Register']].map(([k, l]) => <button type="button" key={k} className={mode === k ? 'on' : ''} onClick={() => { setMode(k); setErr(''); }}>{l}</button>)}</div>
          {mode === 'register' && field('name', 'Full name', 'text', 'Priya Sharma')}
          {field('email', 'Campus email', 'email', 'you@campus.edu')}
          {field('password', 'Password', 'password', 'At least 8 characters')}
          <fieldset><legend>I am a</legend>{ROLES.filter((r) => mode === 'login' || r[0] !== 'admin').map(([k, l]) => <button type="button" key={k} className={`chip ${role === k ? 'on' : ''}`} aria-pressed={role === k} onClick={() => setRole(k)}>{l}</button>)}</fieldset>
          {err && <p className="error" role="alert">{err}</p>}
          <button className="btn wide">{mode === 'login' ? 'Log in' : 'Create account'}</button>
          <p className="hint">Prototype: nothing is sent anywhere, so use a made-up password.</p>
          <div className="demo"><span>Or skip straight in as</span><div className="row">{ROLES.map(([k, l]) => <button type="button" key={k} className="btn ghost small" onClick={() => enter(k, `Demo ${l}`)}>{l}</button>)}</div></div>
        </form>
      </section>
    </div>
  );
}
