# stock-query-tencent - 腾讯财经股票查询技能

## 功能
查询 A股/港股 实时股票行情，使用腾讯财经 API 接口。

## 支持
- ✅ A股（6位代码，自动识别沪市/深市/创业板/科创板）
- ✅ 港股（5位代码）
- ✅ 返回完整行情数据：名称、价格、涨跌、涨跌幅、开盘、最高、最低、成交量
- ✅ 使用腾讯财经 API，更稳定

## 使用方法
```bash
node /root/.openclaw/workspace/skills/stock-query/bin/stock.js <股票代码>
```

**示例：**
```bash
# A股指数
node bin/stock.js 000001  # 上证指数
node bin/stock.js 399001  # 深证成指

# A股个股
node bin/stock.js 600519  # 贵州茅台（沪市）
node bin/stock.js 000858  # 五粮液（深市）

# 港股
node bin/stock.js 00700  # 腾讯控股
node bin/stock.js 00941  # 中国移动
```

## API 数据源
- 腾讯财经：`https://qt.gtimg.cn/q=<code>`
- 接口稳定，无需Key，免费使用

## 腾讯财经API回包数据格式

### 接口返回格式
```
v_<code>="<字段用~分隔>"
```

### 字段索引对照表
```
fields[1]  - 股票名称
fields[2]  - 股票代码
fields[3]  - 当前价格
fields[4]  - 昨日收盘价
fields[5]  - 今日开盘价
fields[6]  - 成交量（手）
fields[9]  - 成交额（注意：该字段在不同市场含义不一致）
fields[31] - 涨跌额
fields[32] - 涨跌幅(%)
fields[33] - 最高价
fields[34] - 最低价
```

### 代码转换规则
- **A股沪市**: 6开头或000001特殊处理 → `sh<code>`
- **A股深市**: 0/3开头 → `sz<code>`
- **港股**: 5位数字 → `hk<code>`

## 更新记录

### v1.0.1 (2026-03-18)
- ✅ 修复港股开盘价字段索引错误（从 fields[2] 改为 fields[5]）
- ✅ 统一A股和港股解析逻辑，使用相同的字段索引
- ✅ 涨跌额和涨跌幅直接使用API提供的值（fields[31], fields[32]）
- ✅ 增加成交额字段提取（fields[9]）

## 作者
OpenClaw custom build
