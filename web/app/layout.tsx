import './globals.css';
import React from 'react';

export const metadata = {
  title: 'AI Day Trader',
  description: 'Wyckoff phase detection and automated trades',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-7xl p-6">
          <header className="flex items-center justify-between py-4">
            <h1 className="text-2xl font-bold text-brand-500">AI Day Trader</h1>
            <nav className="space-x-4">
              <a className="hover:text-brand-500" href="/">Trade</a>
              <a className="hover:text-brand-500" href="/dashboard">Dashboard</a>
              <a className="hover:text-brand-500" href="/auth">Login</a>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
