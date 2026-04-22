import dotenv from 'dotenv';

dotenv.config();

export const config = {
  tushareToken: process.env.TUSHARE_TOKEN || '',
  defaultMinYoy: 40,
  defaultLimit: 30
};

export function assertConfig(requireToken = true) {
  if (requireToken && !config.tushareToken) {
    throw new Error('缺少 TUSHARE_TOKEN，请先在 .env 中配置。');
  }
}
