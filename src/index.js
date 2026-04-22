import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';

import { assertConfig, config } from './config.js';
import { mockIndicators, mockStocks } from './mockData.js';
import { resolveLatestQuarterEnd, selectStocksByProfitGrowth } from './stockSelector.js';
import { TushareClient } from './tushareClient.js';

const program = new Command();

program
  .name('a-share-auto-selector')
  .description('A股自动选股：核心条件为扣非净利润增速不低于40%')
  .option('--min-yoy <number>', '扣非净利润同比增速下限(%)', `${config.defaultMinYoy}`)
  .option('--end-date <yyyymmdd>', '财报截止日，如 20251231；默认自动推导最新季度')
  .option('--limit <number>', '最多输出条数', `${config.defaultLimit}`)
  .option('--mock', '使用内置样例数据（无需Token）', false)
  .parse(process.argv);

const options = program.opts();

async function run() {
  const minYoy = Number(options.minYoy);
  const limit = Number(options.limit);

  if (!Number.isFinite(minYoy)) throw new Error('--min-yoy 必须是数字');
  if (!Number.isInteger(limit) || limit <= 0) throw new Error('--limit 必须是正整数');

  const endDate = options.endDate || resolveLatestQuarterEnd();

  let stocks;
  let indicators;

  if (options.mock) {
    stocks = mockStocks;
    indicators = mockIndicators;
  } else {
    assertConfig(true);
    const client = new TushareClient(config.tushareToken);

    console.log(chalk.cyan(`正在拉取A股列表与财务指标，目标报告期: ${endDate}...`));

    [stocks, indicators] = await Promise.all([
      client.getActiveStocks(),
      client.getFinancialIndicators(endDate)
    ]);
  }

  const selected = selectStocksByProfitGrowth(stocks, indicators, minYoy, limit);

  if (selected.length === 0) {
    console.log(chalk.yellow('未筛选出符合条件的股票。可尝试降低 --min-yoy 或调整 --end-date。'));
    return;
  }

  const table = new Table({
    head: ['ts_code', '名称', '行业', '报告期', '公告日', '扣非净利润增速(%)', '扣非ROE(%)', '扣非EPS'],
    colWidths: [14, 12, 14, 10, 10, 20, 14, 12],
    wordWrap: true
  });

  for (const item of selected) {
    table.push([
      item.tsCode,
      item.name,
      item.industry,
      item.endDate,
      item.annDate,
      item.qDtprofitYoy.toFixed(2),
      Number.isFinite(item.roeDt) ? item.roeDt.toFixed(2) : '-',
      Number.isFinite(item.dtEps) ? item.dtEps.toFixed(2) : '-'
    ]);
  }

  console.log(chalk.green(`\n符合条件股票数: ${selected.length}（扣非净利润增速 >= ${minYoy}%）`));
  console.log(table.toString());
}

run().catch((error) => {
  console.error(chalk.red(`执行失败: ${error.message}`));
  process.exitCode = 1;
});
