'use client';

import { useState } from 'react';
import { AlertTriangle, Download, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { CashSummary } from '@/lib/types';

interface Props {
  summary: CashSummary | null;
  onRefresh: () => void;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

export function CashDashboard({ summary, onRefresh }: Props) {
  const [jobState, setJobState] = useState<string | null>(null);
  const [reportSnapshot, setReportSnapshot] = useState<string | null>(null);

  async function runReportJob() {
    setJobState('Queueing operational report...');
    try {
      const queued = await apiRequest<{ jobId: string }>('/reports/jobs', { method: 'POST' });
      for (let i = 0; i < 12; i += 1) {
        await new Promise((r) => setTimeout(r, 350));
        const status = await apiRequest<{ state: string; result: unknown }>(`/reports/jobs/${queued.jobId}`);
        if (status.state === 'completed') {
          setJobState(`Report Job #${queued.jobId} completed via BullMQ`);
          setReportSnapshot(JSON.stringify(status.result, null, 2));
          return;
        }
      }
      setJobState(`Job #${queued.jobId} queued (check worker logs)`);
    } catch (err) {
      setJobState(err instanceof Error ? err.message : 'Report generation failed');
    }
  }

  async function downloadCsv() {
    try {
      const csv = await apiRequest<string>('/reports/export.csv');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'businessos-summary.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setJobState(err instanceof Error ? err.message : 'CSV export failed');
    }
  }

  if (!summary) {
    return <div className="rounded-xl bg-white p-6 border border-[var(--border-subtle)] text-sm text-slate-600">Loading cash summary...</div>;
  }

  const cards = [
    { label: 'Sales Revenue', value: fmt(summary.revenue), sub: `${summary.salesOrderCount} active/fulfilled orders`, tone: 'text-teal-700' },
    { label: 'Purchase Commitments', value: fmt(summary.purchases), sub: `${summary.purchaseOrderCount} purchase orders`, tone: 'text-slate-900' },
    { label: 'Approved Expenses', value: fmt(summary.expenses), sub: `${summary.approvedExpenseCount} approved entries`, tone: 'text-amber-700' },
    { label: 'Net Cash Position', value: fmt(summary.netCashFlow), sub: `Inventory value ${fmt(summary.inventoryValuation)}`, tone: summary.netCashFlow >= 0 ? 'text-emerald-700' : 'text-red-700' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Cash Summary & Operational Reports</h2>
          <p className="text-sm text-slate-600">Real-time ledger rollup across sales, purchasing, inventory, and expenses.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onRefresh} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-50">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button type="button" onClick={runReportJob} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800">
            <FileSpreadsheet className="w-4 h-4" /> Run Async Report
          </button>
          <button type="button" onClick={downloadCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-50">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {jobState && <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-teal-900">{jobState}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-[var(--border-subtle)] bg-white p-5">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500">{c.label}</p>
            <p className={`mt-2 text-2xl font-semibold ${c.tone}`}>{c.value}</p>
            <p className="mt-1 text-xs text-slate-500">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-white p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h3 className="font-semibold text-slate-900">Low Stock Alerts ({summary.lowStockCount})</h3>
          </div>
          {summary.lowStockItems.length === 0 ? (
            <p className="text-sm text-slate-500">All SKUs are above reorder thresholds.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {summary.lowStockItems.map((i) => (
                <li key={i.id} className="py-2 flex justify-between">
                  <span><span className="font-mono text-xs text-slate-500">{i.sku}</span> {i.name}</span>
                  <span className="font-mono text-amber-700">{i.stockQty} / min {i.reorderPoint}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-white p-5">
          <h3 className="font-semibold text-slate-900 mb-3">Recent Audit Trail</h3>
          <ul className="divide-y divide-slate-100 text-sm max-h-60 overflow-y-auto">
            {summary.recentAudit.map((a) => (
              <li key={a.id} className="py-2 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-teal-800">{a.action}</span>
                  <span className="ml-2 text-slate-600">{a.actor?.name || 'System'}</span>
                </div>
                <span className="text-xs text-slate-600">{new Date(a.createdAt).toLocaleTimeString()}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {reportSnapshot && (
        <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs overflow-x-auto max-h-72">{reportSnapshot}</pre>
      )}
    </div>
  );
}
