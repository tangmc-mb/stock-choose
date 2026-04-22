import axios from 'axios';

const TUSHARE_PRO_URL = 'https://api.tushare.pro';

export class TushareClient {
  constructor(token) {
    this.token = token;
  }

  async callApi(apiName, fields, params = {}) {
    const payload = {
      api_name: apiName,
      token: this.token,
      params,
      fields
    };

    const { data } = await axios.post(TUSHARE_PRO_URL, payload, {
      timeout: 20_000
    });

    if (data.code !== 0) {
      throw new Error(`TuShare API 调用失败: ${data.msg || 'unknown error'}`);
    }

    const { fields: resultFields, items } = data.data || {};
    if (!resultFields || !items) return [];

    return items.map((row) => {
      const rowObj = {};
      resultFields.forEach((field, index) => {
        rowObj[field] = row[index];
      });
      return rowObj;
    });
  }

  async getActiveStocks() {
    return this.callApi('stock_basic', 'ts_code,name,industry,list_date', {
      exchange: '',
      list_status: 'L',
      fields: 'ts_code,name,industry,list_date'
    });
  }

  async getFinancialIndicators(endDate) {
    return this.callApi(
      'fina_indicator',
      'ts_code,end_date,q_dtprofit_yoy,roe_dt,dt_eps,ann_date',
      {
        end_date: endDate,
        fields: 'ts_code,end_date,q_dtprofit_yoy,roe_dt,dt_eps,ann_date'
      }
    );
  }
}
