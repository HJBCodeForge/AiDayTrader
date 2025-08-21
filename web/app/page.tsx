"use client";
import React from 'react';
import { useState } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api' });

export default function TradePage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('demopass');
  const [symbol, setSymbol] = useState('EURUSD');
  const [assetClass, setAssetClass] = useState<'forex' | 'stock' | 'crypto'>('forex');
  const [phase, setPhase] = useState<string | null>(null);
  const [signal, setSignal] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function login() {
    setLoading(true);
    try {
      // auto register if needed
      try {
        await api.post('/auth/register', { email, username: email.split('@')[0], password });
      } catch {}
      const res = await api.post('/auth/login', { email, password });
  setToken(res.data.token);
  localStorage.setItem('token', res.data.token);
      setMsg('Logged in');
    } catch (e:any) {
      setMsg(e?.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  }

  async function analyze() {
    setLoading(true); setMsg(null);
    try {
      const res = await api.post('/trading/analyze', { symbol, assetClass }, { headers: { Authorization: `Bearer ${token}` } });
      setPhase(res.data.phase);
      setSignal(res.data.signal || null);
      setMsg(res.data.suitable ? 'Setup found' : 'No valid setup');
    } catch (e:any) { setMsg(e?.response?.data?.error || 'Analyze failed'); }
    finally { setLoading(false); }
  }

  async function execute() {
    if (!signal) return;
    setLoading(true); setMsg(null);
    try {
      const res = await api.post('/trading/execute', { symbol, assetClass }, { headers: { Authorization: `Bearer ${token}` } });
      setMsg('Order placed');
    } catch (e:any) { setMsg(e?.response?.data?.error || 'Execute failed'); }
    finally { setLoading(false); }
  }

  return (
    <main className="space-y-6">
      <section className="card space-y-4">
        <h2 className="text-xl font-semibold">Authenticate</h2>
        <div className="flex gap-3">
          <input className="input" placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input className="input" placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="btn" onClick={login} disabled={loading}>{token ? 'Re-login' : 'Login'}</button>
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="text-xl font-semibold">Select Asset</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input className="input" placeholder="Symbol (e.g., EURUSD, AAPL, BTCUSD)" value={symbol} onChange={e=>setSymbol(e.target.value)} />
          <select className="select" value={assetClass} onChange={e=>setAssetClass(e.target.value as any)}>
            <option value="forex">Forex</option>
            <option value="stock">Stock</option>
            <option value="crypto">Crypto</option>
          </select>
          <button className="btn" onClick={analyze} disabled={!token || loading}>Analyze</button>
          <button className="btn" onClick={execute} disabled={!token || !signal || loading}>Execute Trade</button>
        </div>
        {phase && (
          <div className="text-sm text-slate-300">Phase: <b className="text-brand-500">{phase}</b></div>
        )}
        {signal && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            <div>Side: <b>{signal.side}</b></div>
            <div>Entry: <b>{signal.entry.toFixed(4)}</b></div>
            <div>Stop: <b>{signal.stop.toFixed(4)}</b></div>
            <div>TP: <b>{signal.takeProfit.toFixed(4)}</b></div>
          </div>
        )}
        {msg && <div className="text-brand-500">{msg}</div>}
      </section>
    </main>
  );
}
