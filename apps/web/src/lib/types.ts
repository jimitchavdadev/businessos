export type Role = 'OWNER' | 'MANAGER' | 'ACCOUNTANT' | 'STAFF';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  department: string;
  active?: boolean;
}

export interface Party {
  id: string;
  type: 'CUSTOMER' | 'VENDOR';
  name: string;
  email?: string;
  phone?: string;
  paymentTerms: number;
  active: boolean;
}

export interface Item {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  unitCost: string | number;
  salePrice: string | number;
  stockQty: number;
  reorderPoint: number;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  status: 'DRAFT' | 'CONFIRMED' | 'FULFILLED' | 'CANCELLED';
  totalAmount: string | number;
  createdAt: string;
  customer: { id: string; name: string };
  lines: { id: string; quantity: number; unitPrice: string | number; lineTotal: string | number; item: { sku: string; name: string } }[];
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  status: 'DRAFT' | 'ORDERED' | 'RECEIVED' | 'CANCELLED';
  totalAmount: string | number;
  createdAt: string;
  vendor: { id: string; name: string };
  lines: { id: string; quantity: number; unitCost: string | number; lineTotal: string | number; item: { sku: string; name: string } }[];
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: string | number;
  paymentMethod: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  incurredAt: string;
  vendor?: { id: string; name: string } | null;
  recordedBy: { id: string; name: string };
}

export interface CashSummary {
  revenue: number;
  purchases: number;
  expenses: number;
  netCashFlow: number;
  inventoryValuation: number;
  salesOrderCount: number;
  purchaseOrderCount: number;
  approvedExpenseCount: number;
  lowStockCount: number;
  lowStockItems: { id: string; sku: string; name: string; stockQty: number; reorderPoint: number }[];
  recentAudit: { id: string; action: string; entityType: string; createdAt: string; actor?: { name: string; role: Role } | null }[];
  generatedAt: string;
}
