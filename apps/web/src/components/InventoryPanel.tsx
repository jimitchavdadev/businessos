'use client';

import { useState } from 'react';
import { apiRequest } from '@/lib/api';
import { Item } from '@/lib/types';

interface Props {
  items: Item[];
  onRefresh: () => void;
}

export function InventoryPanel({ items, onRefresh }: Props) {
  const [lowOnly, setLowOnly] = useState(false);
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Hardware');
  const [unitCost, setUnitCost] = useState('25');
  const [salePrice, setSalePrice] = useState('55');
  const [stockQty, setStockQty] = useState('10');
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/inventory/items', {
        method: 'POST',
        body: JSON.stringify({
          sku,
          name,
          category,
          unitCost: Number(unitCost),
          salePrice: Number(salePrice),
          stockQty: Number(stockQty),
        }),
      });
      setSku('');
      setName('');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create item');
    }
  }

  async function adjust(id: string, delta: number) {
    setError(null);
    try {
      await apiRequest(`/inventory/items/${id}/adjust`, {
        method: 'POST',
        body: JSON.stringify({ quantityDelta: delta, notes: 'Quick warehouse adjustment' }),
      });
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Adjustment failed');
    }
  }

  const visible = lowOnly ? items.filter((i) => i.stockQty <= i.reorderPoint) : items;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Inventory & Stock Control</h2>
          <p className="text-sm text-slate-600">Track SKUs, reorder thresholds, unit margins, and warehouse adjustments.</p>
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>

      {error && <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-6 gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4">
        <input required placeholder="SKU (e.g. BOS-3001)" value={sku} onChange={(e) => setSku(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input required placeholder="Item Name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-2" />
        <input required type="number" step="0.01" placeholder="Cost" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input required type="number" step="0.01" placeholder="Price" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <input required type="number" placeholder="Qty" value={stockQty} onChange={(e) => setStockQty(e.target.value)} className="w-20 rounded-lg border border-slate-300 px-2 py-2 text-sm" />
          <button type="submit" className="flex-1 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800">Add SKU</button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Cost / Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3 text-right">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-mono text-xs">{item.sku}</td>
                <td className="px-4 py-3 font-medium">{item.name}</td>
                <td className="px-4 py-3 text-slate-600">{item.category}</td>
                <td className="px-4 py-3 font-mono text-xs">${Number(item.unitCost).toFixed(2)} / ${Number(item.salePrice).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`font-mono text-xs px-2 py-0.5 rounded ${item.stockQty <= item.reorderPoint ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {item.stockQty} {item.unit}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button type="button" onClick={() => adjust(item.id, 5)} className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50">+5</button>
                  <button type="button" onClick={() => adjust(item.id, -1)} className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50">-1</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
