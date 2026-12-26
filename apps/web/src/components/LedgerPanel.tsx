'use client';

import { useState } from 'react';
import { apiRequest } from '@/lib/api';
import { Expense, Party, User } from '@/lib/types';

interface Props {
  parties: Party[];
  expenses: Expense[];
  employees: User[];
  currentUser: User;
  onRefresh: () => void;
}

export function LedgerPanel({ parties, expenses, employees, currentUser, onRefresh }: Props) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('SUPPLIES');
  const [amount, setAmount] = useState('120');
  const [partyName, setPartyName] = useState('');
  const [partyType, setPartyType] = useState<'CUSTOMER' | 'VENDOR'>('CUSTOMER');
  const [error, setError] = useState<string | null>(null);

  async function addExpense(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/expenses', {
        method: 'POST',
        body: JSON.stringify({ title, category, amount: Number(amount) }),
      });
      setTitle('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Expense failed');
    }
  }

  async function reviewExpense(id: string, status: 'APPROVED' | 'REJECTED') {
    setError(null);
    try {
      await apiRequest(`/expenses/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Review failed');
    }
  }

  async function addParty(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/parties', {
        method: 'POST',
        body: JSON.stringify({ name: partyName, type: partyType }),
      });
      setPartyName('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Party creation failed');
    }
  }

  const canApprove = ['OWNER', 'MANAGER', 'ACCOUNTANT'].includes(currentUser.role);

  return (
    <div className="space-y-8">
      {error && <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Expenses & Approvals</h2>
        <form onSubmit={addExpense} className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4">
          <input required placeholder="Expense description" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-2" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            {['PAYROLL', 'RENT', 'UTILITIES', 'LOGISTICS', 'SUPPLIES', 'MARKETING', 'OTHER'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <input required type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="flex-1 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800">Record</button>
          </div>
        </form>

        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.map((exp) => (
                <tr key={exp.id}>
                  <td className="px-4 py-3 font-medium">{exp.title}</td>
                  <td className="px-4 py-3 font-mono text-xs">{exp.category}</td>
                  <td className="px-4 py-3 font-mono">${Number(exp.amount).toFixed(2)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{exp.status}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {exp.status === 'PENDING' && canApprove && (
                      <>
                        <button type="button" onClick={() => reviewExpense(exp.id, 'APPROVED')} className="rounded bg-emerald-700 px-2 py-1 text-xs text-white">Approve</button>
                        <button type="button" onClick={() => reviewExpense(exp.id, 'REJECTED')} className="rounded bg-red-700 px-2 py-1 text-xs text-white">Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 space-y-3">
          <h3 className="font-semibold text-slate-900">Customers & Vendors</h3>
          <form onSubmit={addParty} className="flex flex-wrap gap-2">
            <input required placeholder="Company name" value={partyName} onChange={(e) => setPartyName(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <select value={partyType} onChange={(e) => setPartyType(e.target.value as 'CUSTOMER' | 'VENDOR')} className="rounded-lg border border-slate-300 px-2 py-2 text-sm">
              <option value="CUSTOMER">Customer</option>
              <option value="VENDOR">Vendor</option>
            </select>
            <button type="submit" className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white">Add</button>
          </form>
          <ul className="divide-y divide-slate-100 text-sm max-h-56 overflow-y-auto">
            {parties.map((p) => (
              <li key={p.id} className="py-2 flex justify-between">
                <span>{p.name}</span>
                <span className="font-mono text-xs text-slate-500">{p.type} · Net {p.paymentTerms}d</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 space-y-3">
          <h3 className="font-semibold text-slate-900">Employee Access Directory</h3>
          {employees.length === 0 ? (
            <p className="text-sm text-slate-500">Employee directory visible to Owner and Manager roles.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {employees.map((emp) => (
                <li key={emp.id} className="py-2 flex justify-between">
                  <div>
                    <p className="font-medium">{emp.name}</p>
                    <p className="text-xs text-slate-500">{emp.email}</p>
                  </div>
                  <span className="font-mono text-xs px-2 py-1 rounded bg-slate-100 self-center">{emp.role}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
