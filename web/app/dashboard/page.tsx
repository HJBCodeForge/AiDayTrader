"use client";
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api' });
const COLORS = ['#6366f1', '#22c55e', '#ef4444', '#f59e0b', '#06b6d4'];

export default function DashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const t = localStorage.getItem('token');
    if (t) setToken(t);
  }, []);

  async function load() {
    const res = await api.get('/dashboard', { headers: { Authorization: `Bearer ${token}` } });
    setData(res.data);
  }

  if (!token) return (
    <main className="card"><div>Please login on the Trade page.</div></main>
  );

  return (
    <main className="space-y-6">
      <section className="card space-y-2">
        <div className="text-sm text-slate-300">Account Balance</div>
        <div className="text-3xl font-bold">{data?.account?.balance?.toFixed(2)} {data?.account?.currency}</div>
        <button className="btn" onClick={load}>Refresh</button>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="mb-2 text-lg font-semibold">Trades by Asset</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={data?.breakdown || []} dataKey="pct" nameKey="symbol" innerRadius={60} outerRadius={90}>
                  {(data?.breakdown || []).map((_:any, i:number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <h3 className="mb-2 text-lg font-semibold">Equity Curve</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={data?.equity || []}>
                <XAxis dataKey="t" tickFormatter={(v)=> new Date(v).toLocaleDateString()} hide />
                <YAxis hide />
                <Tooltip formatter={(v:any)=>[v,'Equity']} labelFormatter={(l:any)=> new Date(l).toLocaleString()} />
                <Line type="monotone" dataKey="equity" stroke="#6366f1" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </main>
  );
}
