'use client';

import { useState } from 'react';
import { apiRequest } from '@/lib/api';
import { Item, Party, PurchaseOrder, SalesOrder } from '@/lib/types';

interface Props {
  salesOrders: SalesOrder[];
  purchaseOrders: PurchaseOrder[];
  parties: Party[];
  items: Item[];
  onRefresh: () => void;
}

export function OrdersPanel({ salesOrders, purchaseOrders, parties, items, onRefresh }: Props) {
  const [mode, setMode] = useState<'SALES' | 'PURCHASE'>('SALES');
  const [partyId, setPartyId] = useState('');
  const [itemId, setItemId] = useState('');
  const [quantity, setQuantity] = useState('2');
  const [error, setError] = useState<string | null>(null);

  const customers = parties.filter((p) => p.type === 'CUSTOMER');
  const vendors = parties.filter((p) => p.type === 'VENDOR');
  const activeParties = mode === 'SALES' ? customers : vendors;

  async function createOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const chosenParty = partyId || activeParties[0]?.id;
    const chosenItem = itemId || items[0]?.id;
    if (!chosenParty || !chosenItem) {
      setError('Select both a party and an inventory item');
      return;
    }
    try {
      if (mode === 'SALES') {
        await apiRequest('/sales-orders', {
          method: 'POST',
          body: JSON.stringify({ customerId: chosenParty, lines: [{ itemId: chosenItem, quantity: Number(quantity) }] }),
        });
      } else {
        await apiRequest('/purchase-orders', {
          method: 'POST',
          body: JSON.stringify({ vendorId: chosenParty, lines: [{ itemId: chosenItem, quantity: Number(quantity) }] }),
        });
      }
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order creation failed');
    }
  }

  async function transitionOrder(path: string) {
    setError(null);
    try {
      await apiRequest(path, { method: 'POST' });
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Sales & Purchase Orders</h2>
          <p className="text-sm text-slate-600">Create orders and fulfill or receive shipments with atomic stock updates.</p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-300 bg-white p-1">
          {(['SALES', 'PURCHASE'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setPartyId('');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${mode === tab ? 'bg-teal-700 text-white' : 'text-slate-700'}`}
            >
              {tab === 'SALES' ? 'Sales Orders' : 'Purchase Orders'}
            </button>
          ))}
        </div>
      </div>

      {error && <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={createOrder} className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4">
        <select value={partyId || activeParties[0]?.id || ''} onChange={(e) => setPartyId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          {activeParties.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select value={itemId || items[0]?.id || ''} onChange={(e) => setItemId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          {items.map((i) => (
            <option key={i.id} value={i.id}>{i.sku} — {i.name} ({i.stockQty} avail)</option>
          ))}
        </select>
        <input type="number" min={1} required value={quantity} onChange={(e) => setQuantity(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800">
          Create {mode === 'SALES' ? 'Sales Order' : 'Purchase Order'}
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">{mode === 'SALES' ? 'Customer' : 'Vendor'}</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Workflow</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {mode === 'SALES'
              ? salesOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono text-xs">{o.orderNumber}</td>
                    <td className="px-4 py-3 font-medium">{o.customer.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{o.lines.map((l) => `${l.item.sku}×${l.quantity}`).join(', ')}</td>
                    <td className="px-4 py-3 font-mono">${Number(o.totalAmount).toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono text-xs">{o.status}</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {o.status === 'CONFIRMED' && (
                        <>
                          <button type="button" onClick={() => transitionOrder(`/sales-orders/${o.id}/fulfill`)} className="rounded bg-teal-700 px-2.5 py-1 text-xs text-white hover:bg-teal-800">
                            Fulfill
                          </button>
                          <button type="button" onClick={() => transitionOrder(`/sales-orders/${o.id}/cancel`)} className="rounded border border-slate-300 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50">
                            Cancel
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              : purchaseOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono text-xs">{o.poNumber}</td>
                    <td className="px-4 py-3 font-medium">{o.vendor.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{o.lines.map((l) => `${l.item.sku}×${l.quantity}`).join(', ')}</td>
                    <td className="px-4 py-3 font-mono">${Number(o.totalAmount).toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono text-xs">{o.status}</td>
                    <td className="px-4 py-3 text-right">
                      {o.status === 'ORDERED' && (
                        <button type="button" onClick={() => transitionOrder(`/purchase-orders/${o.id}/receive`)} className="rounded bg-teal-700 px-2.5 py-1 text-xs text-white hover:bg-teal-800">
                          Receive Stock
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
