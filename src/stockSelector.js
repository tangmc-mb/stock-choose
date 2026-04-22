import dayjs from 'dayjs';

const QUARTER_END_DATES = ['0331', '0630', '0930', '1231'];

export function resolveLatestQuarterEnd(date = dayjs()) {
  const year = date.year();

  for (let i = QUARTER_END_DATES.length - 1; i >= 0; i -= 1) {
    const quarterEnd = `${year}${QUARTER_END_DATES[i]}`;
    const quarterDate = dayjs(quarterEnd, 'YYYYMMDD');

    if (date.isAfter(quarterDate) || date.isSame(quarterDate, 'day')) {
      return quarterEnd;
    }
  }

  return `${year - 1}1231`;
}

export function selectStocksByProfitGrowth(stocks, indicators, minYoy = 40, limit = 30) {
  const indicatorMap = new Map();

  for (const item of indicators) {
    const yoy = Number(item.q_dtprofit_yoy);
    if (!Number.isFinite(yoy)) continue;

    const exists = indicatorMap.get(item.ts_code);
    if (!exists || Number(item.end_date) > Number(exists.end_date)) {
      indicatorMap.set(item.ts_code, item);
    }
  }

  const merged = stocks
    .map((stock) => {
      const ind = indicatorMap.get(stock.ts_code);
      if (!ind) return null;

      const qDtprofitYoy = Number(ind.q_dtprofit_yoy);
      if (!Number.isFinite(qDtprofitYoy) || qDtprofitYoy < minYoy) {
        return null;
      }

      return {
        tsCode: stock.ts_code,
        name: stock.name,
        industry: stock.industry || '-',
        listDate: stock.list_date,
        endDate: ind.end_date,
        annDate: ind.ann_date,
        qDtprofitYoy,
        roeDt: Number(ind.roe_dt),
        dtEps: Number(ind.dt_eps)
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.qDtprofitYoy - a.qDtprofitYoy)
    .slice(0, limit);

  return merged;
}
