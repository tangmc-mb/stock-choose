# A股自动选股（Node.js）

基于 **TuShare Pro** 的 A 股选股脚本，核心筛选条件：

- **扣非净利润增速（`q_dtprofit_yoy`）不低于 40%**

> 适用于你本地 Windows 环境（例如 `C:\\work\\stock\\anslyse`）。

---

## 1. 功能说明

- 拉取当前 A 股上市公司列表（`stock_basic`）
- 拉取指定报告期财务指标（`fina_indicator`）
- 按扣非净利润同比增速筛选
- 命令行表格输出结果，可配置阈值和输出数量

---

## 2. 项目结构

```text
a-share-auto-selector/
├─ src/
│  ├─ config.js            # 环境变量与默认配置
│  ├─ tushareClient.js     # TuShare API 调用封装
│  ├─ stockSelector.js     # 核心选股逻辑
│  ├─ mockData.js          # 本地演示数据
│  └─ index.js             # CLI 入口
├─ test/
│  └─ stockSelector.test.js
├─ .env.example
├─ .gitignore
├─ package.json
└─ README.md
```

---

## 3. 本地环境安装步骤（Windows）

### 3.1 进入项目目录

```bash
cd C:\work\stock\anslyse
```

### 3.2 初始化依赖

```bash
npm install
```

### 3.3 配置 TuShare Token

1. 在 <https://tushare.pro> 注册并获取 Token。
2. 复制环境变量模板：

```bash
copy .env.example .env
```

3. 编辑 `.env`：

```env
TUSHARE_TOKEN=你的真实Token
```

---

## 4. 使用方法

### 4.1 快速试运行（无需 Token）

```bash
npm run screen -- --mock
```

### 4.2 正式运行（使用 TuShare 实时数据）

```bash
npm run screen
```

默认参数：

- `--min-yoy 40`：扣非净利润增速下限 40%
- `--limit 30`：最多输出 30 条
- `--end-date` 自动推导为最新季报截止日（例如 `20251231`）

### 4.3 常见参数示例

```bash
# 阈值提高到 60%
npm run screen -- --min-yoy 60

# 指定报告期并只输出前 50 条
npm run screen -- --end-date 20251231 --limit 50
```

---

## 5. 原理说明（核心条件）

本项目使用 TuShare `fina_indicator` 接口字段：

- `q_dtprofit_yoy`：扣非净利润同比增长率（%）

筛选逻辑：

```text
保留 q_dtprofit_yoy >= minYoy 的股票
默认 minYoy = 40
```

最终结果按 `q_dtprofit_yoy` 从高到低排序。

---

## 6. 注意事项

- TuShare 的接口权限与频率限制与账号积分相关。
- 若某些股票在所选报告期无可用数据，会被自动过滤。
- 本工具为量化筛选示例，不构成投资建议。

