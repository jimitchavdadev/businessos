import { computeCashSummary } from '../src/ops.service';

describe('BusinessOS Cash Summary', () => {
  it('computes net cash position from sales, purchases, and expenses', () => {
    const res = computeCashSummary(
      [
        { orderType: 'SALES', totalAmount: 2500 },
        { orderType: 'PURCHASE', totalAmount: 900 },
      ],
      [{ amount: 350 }],
    );
    expect(res.salesTotal).toBe(2500);
    expect(res.purchaseTotal).toBe(900);
    expect(res.expenseTotal).toBe(350);
    expect(res.netCashPosition).toBe(1250);
  });
});
