'use client';

import { useState } from 'react';
import { Lock, Mail } from 'lucide-react';
import { apiRequest, setToken } from '@/lib/api';
import { User } from '@/lib/types';

interface Props {
  onSuccess: (user: User) => void;
}

export function LoginPanel({ onSuccess }: Props) {
  const [email, setEmail] = useState('owner@businessos.local');
  const [password, setPassword] = useState('Admin123!');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ accessToken: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.accessToken);
      onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-white p-8 shadow-sm">
        <div className="mb-6">
          <p className="text-xs font-mono uppercase tracking-widest text-teal-700">BusinessOS</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Operations Control Center</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in to manage sales, purchasing, inventory, expenses, and cash flow.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Work Email
            </label>
            <div className="relative mt-1">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-600 space-y-1">
          <p className="font-medium text-slate-700">Seeded Demo Accounts (Password: Admin123!)</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {['owner@businessos.local', 'manager@businessos.local', 'accountant@businessos.local'].map((addr) => (
              <button
                key={addr}
                type="button"
                onClick={() => {
                  setEmail(addr);
                  setPassword('Admin123!');
                }}
                className="rounded border border-slate-300 px-2 py-1 hover:bg-slate-50 font-mono"
              >
                {addr.split('@')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
