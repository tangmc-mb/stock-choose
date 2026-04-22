import test from 'node:test';
import assert from 'node:assert/strict';

import { selectStocksByProfitGrowth } from '../src/stockSelector.js';

test('selectStocksByProfitGrowth should keep stocks with q_dtprofit_yoy >= threshold', () => {
  const stocks = [
    { ts_code: '000001.SZ', name: 'A公司', industry: '行业A', list_date: '20100101' },
    { ts_code: '000002.SZ', name: 'B公司', industry: '行业B', list_date: '20110101' }
  ];

  const indicators = [
    { ts_code: '000001.SZ', end_date: '20251231', q_dtprofit_yoy: 45.5, roe_dt: 10, dt_eps: 1.2, ann_date: '20260330' },
    { ts_code: '000002.SZ', end_date: '20251231', q_dtprofit_yoy: 20.0, roe_dt: 8, dt_eps: 0.9, ann_date: '20260330' }
  ];

  const selected = selectStocksByProfitGrowth(stocks, indicators, 40, 20);

  assert.equal(selected.length, 1);
  assert.equal(selected[0].tsCode, '000001.SZ');
});
