#!/usr/bin/env node

/**
 * stock-query-tencent
 * 查询A股、港股实时行情 - 使用腾讯财经 API
 * 避开新浪接口封禁问题
 */

const https = require('https');

function fetchStockData(symbol) {
  return new Promise((resolve, reject) => {
    let code = symbol;
    
    // A股: 6开头上海，000001-000002 特殊上证指数，0/3开头深圳
    if (/^\d{6}$/.test(symbol)) {
      if (symbol === '000001' || symbol.startsWith('6')) {
        code = `sh${symbol}`;
      } else {
        code = `sz${symbol}`;
      }
    } else if (/^\d{5}$/.test(symbol)) {
      // 港股
      code = `hk${symbol}`;
    } else {
      reject(new Error('只支持 A股(6位数字) / 港股(5位数字)'));
      return;
    }

    const url = `https://qt.gtimg.cn/q=${code}`;
    const timeout = setTimeout(() => reject(new Error('请求超时')), 10000);
    
    const req = https.get(url, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        clearTimeout(timeout);
        try {
          // 腾讯API返回GBK编码，用TextDecoder转换为UTF-8
          const buffer = Buffer.concat(chunks);
          const decoder = new TextDecoder('gbk');
          const data = decoder.decode(buffer);
          const result = parseStockData(data, symbol, code);
          resolve(result);
        } catch (e) {
          reject(e);
        }
      });
    });
    
    req.on('error', (e) => {
      clearTimeout(timeout);
      reject(e);
    });
  });
}

function parseStockData(data, symbol, code) {
  // 格式: v_code="1~name~code~price~prev_close~open~volume~~~~..."
  const match = data.match(/v_.*="(.*)"/);
  if (!match) {
    throw new Error('解析数据失败');
  }
  
  const fields = match[1].split('~');
  
  // 腾讯财经API字段统一格式（A股和港股相同）
  const name = fields[1] || '';
  const price = parseFloat(fields[3]) || 0;
  const prevClose = parseFloat(fields[4]) || 0;
  const open = parseFloat(fields[5]) || 0;
  const volume = parseFloat(fields[6]) || 0;
  const amount = parseFloat(fields[9]) || 0;
  const change = parseFloat(fields[31]) || 0;
  const changePercent = parseFloat(fields[32]) || 0;
  const high = parseFloat(fields[33]) || 0;
  const low = parseFloat(fields[34]) || 0;
  
  // 判断市场
  let market = 'A股';
  if (code.startsWith('hk')) {
    market = '港股';
  } else if (code.startsWith('sh')) {
    market = '上海';
  } else if (code.startsWith('sz')) {
    market = '深圳';
  }
  
  return {
    symbol,
    name,
    price,
    change,
    changePercent,
    open,
    high,
    low,
    prevClose,
    volume,
    amount,
    market
  };
}

function formatOutput(stock) {
  const sign = stock.change >= 0 ? '+' : '';
  
  let vol = stock.volume;
  let volStr = '';
  if (vol >= 100000000) {
    volStr = (vol / 100000000).toFixed(2) + ' 亿';
  } else if (vol >= 10000) {
    volStr = (vol / 10000).toFixed(2) + ' 万';
  } else {
    volStr = vol.toFixed(0) + ' 手';
  }
  
  let color = stock.change >= 0 ? '\x1b[31m' : '\x1b[32m';
  let reset = '\x1b[0m';
  
  console.log("📊 " + stock.name + " (" + stock.symbol + ") [" + stock.market + "]");
  console.log('=' .repeat(45));
  console.log(" 当前价格: " + color + stock.price.toFixed(2) + reset);
  console.log(" 涨跌额: " + color + sign + stock.change.toFixed(2) + reset);
  console.log(" 涨跌幅: " + color + sign + stock.changePercent.toFixed(2) + "%" + reset);
  console.log(" 昨日收盘: " + stock.prevClose.toFixed(2));
  console.log(" 今日开盘: " + stock.open.toFixed(2));
  console.log(" 今日最高: " + stock.high.toFixed(2));
  console.log(" 今日最低: " + stock.low.toFixed(2));
  console.log(" 成交量: " + volStr);
  if (stock.amount) {
    let amount = stock.amount;
    let amountStr = '';
    if (amount >= 100000000) {
      amountStr = (amount / 100000000).toFixed(2) + ' 亿';
    } else if (amount >= 10000) {
      amountStr = (amount / 10000).toFixed(2) + ' 万';
    }
    console.log(" 成交额: " + amountStr);
  }
  console.log('=' .repeat(45));
}

function main() {
  const symbol = process.argv[2];
  if (!symbol) {
    console.log('用法: node bin/stock.js <股票代码>');
    console.log('示例:');
    console.log('  node bin/stock.js 000001  # 上证指数');
    console.log('  node bin/stock.js 00700   # 腾讯控股(港股)');
    process.exit(1);
  }
  
  fetchStockData(symbol)
    .then(result => {
      formatOutput(result);
    })
    .catch(err => {
      console.error('❌ 错误:', err.message);
      process.exit(1);
    });
}

if (require.main === module) {
  main();
}

module.exports = { fetchStockData, parseStockData };
