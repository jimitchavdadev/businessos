'use client';

import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Boxes, ClipboardList, LogOut, Receipt } from 'lucide-react';
import { CashDashboard } from '@/components/CashDashboard';
import { InventoryPanel } from '@/components/InventoryPanel';
import { LedgerPanel } from '@/components/LedgerPanel';
import { LoginPanel } from '@/components/LoginPanel';
import { OrdersPanel } from '@/components/OrdersPanel';
import { apiRequest, getToken, setToken } from '@/lib/api';
import { CashSummary, Expense, Item, Party, PurchaseOrder, SalesOrder, User } from '@/lib/types';

type Tab = 'dashboard' | 'orders' | 'inventory' | 'ledger';

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [booting, setBooting] = useState(true);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [summary, setSummary] = useState<CashSummary | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);

  const loadWorkspace = useCallback(async (activeUser: User) => {
    setWorkspaceError(null);
    try {
      const [sum, inv, pts, so, po, exp] = await Promise.all([
        apiRequest<CashSummary>('/reports/cash-summary'),
        apiRequest<Item[]>('/inventory/items'),
        apiRequest<Party[]>('/parties'),
        apiRequest<SalesOrder[]>('/sales-orders'),
        apiRequest<PurchaseOrder[]>('/purchase-orders'),
        apiRequest<Expense[]>('/expenses'),
      ]);
      setSummary(sum);
      setItems(inv);
      setParties(pts);
      setSalesOrders(so);
      setPurchaseOrders(po);
      setExpenses(exp);

      if (activeUser.role === 'OWNER' || activeUser.role === 'MANAGER') {
        const staff = await apiRequest<User[]>('/users').catch(() => []);
        setEmployees(staff);
      } else {
        setEmployees([]);
      }
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Failed to load workspace data');
    }
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setBooting(false);
      return;
    }
    apiRequest<User>('/auth/me')
      .then((me) => {
        setUser(me);
        return loadWorkspace(me);
      })
      .catch(() => setToken(null))
      .finally(() => setBooting(false));
  }, [loadWorkspace]);

  if (booting) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-600">Loading BusinessOS...</div>;
  }

  if (!user) {
    return (
      <LoginPanel
        onSuccess={(loggedIn) => {
          setUser(loggedIn);
          loadWorkspace(loggedIn);
        }}
      />
    );
  }

  const navItems: { id: Tab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'dashboard', label: 'Cash & Reports', icon: BarChart3 },
    { id: 'orders', label: 'Sales & POs', icon: ClipboardList },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'ledger', label: 'Expenses & Directory', icon: Receipt },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border-subtle)] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-lg bg-teal-700 text-white font-mono text-sm flex items-center justify-center font-semibold">BO</span>
            <div>
              <h1 className="text-base font-semibold text-slate-900">BusinessOS</h1>
              <p className="text-xs text-slate-500">{user.name} · {user.role}</p>
            </div>
          </div>

          <nav aria-label="Primary" className="flex flex-wrap gap-1">
            {navItems.map((n) => {
              const Icon = n.icon;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setTab(n.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium ${tab === n.id ? 'bg-teal-700 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {n.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setToken(null);
              setUser(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" /> Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {workspaceError && (
          <div role="alert" className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center justify-between">
            <span>{workspaceError}</span>
            <button type="button" onClick={() => loadWorkspace(user)} className="underline font-medium">Retry</button>
          </div>
        )}
        {tab === 'dashboard' && <CashDashboard summary={summary} onRefresh={() => loadWorkspace(user)} />}
        {tab === 'orders' && (
          <OrdersPanel salesOrders={salesOrders} purchaseOrders={purchaseOrders} parties={parties} items={items} onRefresh={() => loadWorkspace(user)} />
        )}
        {tab === 'inventory' && <InventoryPanel items={items} onRefresh={() => loadWorkspace(user)} />}
        {tab === 'ledger' && (
          <LedgerPanel parties={parties} expenses={expenses} employees={employees} currentUser={user} onRefresh={() => loadWorkspace(user)} />
        )}
      </main>
    </div>
  );
}
