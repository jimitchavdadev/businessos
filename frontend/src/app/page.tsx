'use client';

import { useEffect, useState } from 'react';

const API_URL = 'http://127.0.0.1:14401';

interface Overview {
  cash: {
    salesTotal: number;
    purchaseTotal: number;
    expenseTotal: number;
    netCashPosition: number;
  };
  items: Array<{ id: number; sku: string; name: string; stockQty: number; unitPrice: number }>;
  partners: Array<{ id: number; name: string; kind: string; email: string }>;
  orders: Array<{ id: number; orderType: string; quantity: number; totalAmount: number; item: { name: string }; partner: { name: string } }>;
  expenses: Array<{ id: number; category: string; description: string; amount: number }>;
  staff: Array<{ id: number; name: string; role: string; email: string; active: boolean }>;
}

export default function BusinessOSPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [orderType, setOrderType] = useState<'SALES' | 'PURCHASE'>('SALES');
  const [itemId, setItemId] = useState(1);
  const [partnerId, setPartnerId] = useState(1);
  const [quantity, setQuantity] = useState(2);

  async function refresh() {
    const res = await fetch(`${API_URL}/api/ops/overview`);
    setData(await res.json());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/ops/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderType, itemId: Number(itemId), partnerId: Number(partnerId), quantity: Number(quantity) }),
    });
    if (res.ok) {
      setStatusMsg(`${orderType} order posted and inventory updated.`);
      await refresh();
    } else {
      const err = await res.json();
      setStatusMsg(err.message || 'Order rejected');
    }
  }

  return (
    <main style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#38bdf8', fontSize: 28 }}>BusinessOS</h1>
        <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>Sales, Purchasing, Inventory, Staff &amp; Cash Operations</p>
      </header>

      {statusMsg && <div style={{ padding: 12, background: '#1e293b', borderLeft: '4px solid #38bdf8', borderRadius: 6, marginBottom: 16 }}>{statusMsg}</div>}

      {data && (
        <>
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Sales Revenue</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#34d399' }}>${data.cash.salesTotal}</div>
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Purchases</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#fbbf24' }}>${data.cash.purchaseTotal}</div>
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Operating Expenses</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#f87171' }}>${data.cash.expenseTotal}</div>
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Net Cash Position</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#38bdf8' }}>${data.cash.netCashPosition}</div>
            </div>
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: 20, marginBottom: 24 }}>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Inventory &amp; Stock Levels</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: '#94a3b8', borderBottom: '1px solid #1f2937' }}>
                    <th style={{ padding: 8 }}>SKU</th>
                    <th style={{ padding: 8 }}>Item</th>
                    <th style={{ padding: 8 }}>Stock</th>
                    <th style={{ padding: 8 }}>Unit Price</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #1e293b' }}>
                      <td style={{ padding: 8 }}>{item.sku}</td>
                      <td style={{ padding: 8, fontWeight: 600 }}>{item.name}</td>
                      <td style={{ padding: 8 }}>{item.stockQty}</td>
                      <td style={{ padding: 8 }}>${item.unitPrice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Post Sales / Purchase Order</h2>
              <form onSubmit={submitOrder} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <select value={orderType} onChange={(e) => setOrderType(e.target.value as 'SALES' | 'PURCHASE')} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }}>
                  <option value="SALES">SALES</option>
                  <option value="PURCHASE">PURCHASE</option>
                </select>
                <select value={itemId} onChange={(e) => setItemId(Number(e.target.value))} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }}>
                  {data.items.map((i) => (
                    <option key={i.id} value={i.id}>{i.name}</option>
                  ))}
                </select>
                <select value={partnerId} onChange={(e) => setPartnerId(Number(e.target.value))} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }}>
                  {data.partners.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.kind})</option>
                  ))}
                </select>
                <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} style={{ padding: 8, borderRadius: 6, background: '#1e293b', color: 'white', border: '1px solid #334155' }} />
                <button type="submit" style={{ padding: 10, borderRadius: 8, border: 'none', background: '#10b981', color: '#052e16', fontWeight: 700, cursor: 'pointer' }}>
                  Post Order
                </button>
              </form>
            </div>
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Recent Orders</h2>
              {data.orders.slice(0, 6).map((o) => (
                <div key={o.id} style={{ padding: '6px 0', borderBottom: '1px solid #1e293b', fontSize: 13 }}>
                  <strong>[{o.orderType}]</strong> {o.quantity}x {o.item?.name} — ${o.totalAmount} ({o.partner?.name})
                </div>
              ))}
            </div>
            <div style={{ background: '#111827', padding: 16, borderRadius: 12, border: '1px solid #1f2937' }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>Staff Access &amp; Roles</h2>
              {data.staff.map((s) => (
                <div key={s.id} style={{ padding: '6px 0', borderBottom: '1px solid #1e293b', fontSize: 13 }}>
                  <strong>{s.name}</strong> ({s.role}) — {s.email}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
