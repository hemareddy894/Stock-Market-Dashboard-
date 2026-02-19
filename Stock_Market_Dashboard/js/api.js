// API module — Alpha Vantage wrapper with robust error handling and lightweight caching.
// IMPORTANT: Add your API key to localStorage as 'MP_AV_KEY' or set API_KEY constant below.
const API_KEY = localStorage.getItem('MP_AV_KEY') || 'YOUR_ALPHA_VANTAGE_KEY';
const BASE = 'https://www.alphavantage.co/query';
const CACHE_TTL = 1000 * 60 * 1; // 1 minute cache for rapid UI interactions

const USE_MOCK = !API_KEY || API_KEY === 'YOUR_ALPHA_VANTAGE_KEY';

function mockNumber(min, max){ return +(Math.random()*(max-min)+min).toFixed(2); }
function mockSeries(days=60, start=100){
  const series = [];
  let price = start;
  for(let i=days-1;i>=0;i--){
    const date = new Date(); date.setDate(date.getDate()-i);
    const change = (Math.random()-0.48) * 2; // small drift
    const open = +(price + change).toFixed(2);
    const close = +(open + (Math.random()-0.5)*2).toFixed(2);
    const high = Math.max(open, close) + +(Math.random()*2).toFixed(2);
    const low = Math.min(open, close) - +(Math.random()*2).toFixed(2);
    const volume = Math.floor(100000 + Math.random()*900000);
    series.push({ date, open, high, low, close, volume });
    price = close;
  }
  return series;
}


const _cache = new Map();
const delay = ms => new Promise(r=>setTimeout(r,ms));

async function fetchJSON(url){
  const key = `fetch:${url}`;
  const now = Date.now();
  if(_cache.has(key)){
    const {ts,value} = _cache.get(key);
    if(now - ts < CACHE_TTL) return value;
  }
  const res = await fetch(url);
  if(!res.ok) throw new Error(`Network ${res.status}`);
  const json = await res.json();
  if(json['Error Message']) throw new Error(json['Error Message']);
  if(json['Note']) throw new Error(json['Note']);
  _cache.set(key,{ts:now,value:json});
  return json;
}

function safeNum(v){ return v == null || v === '' ? null : Number(v); }

export async function fetchGlobalQuote(symbol){
  if(USE_MOCK){
    const series = mockSeries(30, mockNumber(20,400));
    const latest = series[series.length-1];
    const prev = series[series.length-2] || latest;
    const change = +(latest.close - prev.close).toFixed(2);
    const changePct = prev.close ? ((change / prev.close) * 100).toFixed(2) + '%' : null;
    return { symbol: symbol.toUpperCase(), open: latest.open, high: latest.high, low: latest.low, price: latest.close, volume: latest.volume, prevClose: prev.close, change, changePercent: changePct };
  }
  const url = `${BASE}?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${API_KEY}`;
  const data = await fetchJSON(url);
  const q = data['Global Quote'] || {};
  return {
    symbol: q['01. symbol'] || symbol,
    open: safeNum(q['02. open']),
    high: safeNum(q['03. high']),
    low: safeNum(q['04. low']),
    price: safeNum(q['05. price']),
    volume: safeNum(q['06. volume']),
    prevClose: safeNum(q['08. previous close']),
    change: safeNum(q['09. change']),
    changePercent: q['10. change percent'] || null
  };
}

export async function fetchTimeSeries(symbol, timeframe='1M'){
  // timeframes: 1D -> intraday (60min), others use DAILY_ADJUSTED
  if(USE_MOCK){
    if(timeframe === '1D') return mockSeries(1, mockNumber(20,400));
    if(timeframe === '1W') return mockSeries(7, mockNumber(20,400));
    if(timeframe === '1M') return mockSeries(30, mockNumber(20,400));
    if(timeframe === '1Y') return mockSeries(365, mockNumber(20,400));
    return mockSeries(30, mockNumber(20,400));
  }
  if(timeframe === '1D'){
    const url = `${BASE}?function=TIME_SERIES_INTRADAY&symbol=${encodeURIComponent(symbol)}&interval=60min&outputsize=compact&apikey=${API_KEY}`;
    const data = await fetchJSON(url);
    const series = data['Time Series (60min)'] || {};
    return parseSeries(series,'intraday');
  }
  const url = `${BASE}?function=TIME_SERIES_DAILY_ADJUSTED&symbol=${encodeURIComponent(symbol)}&outputsize=compact&apikey=${API_KEY}`;
  const data = await fetchJSON(url);
  const series = data['Time Series (Daily)'] || {};
  return parseSeries(series,'daily');
}

function parseSeries(obj, mode='daily'){
  const points = Object.keys(obj).map(k=>{
    const p = obj[k];
    return { date: new Date(k), open: safeNum(p['1. open']), high: safeNum(p['2. high']), low: safeNum(p['3. low']), close: safeNum(p['4. close']), volume: safeNum(p['6. volume'] || p['5. volume']) };
  }).sort((a,b)=>a.date - b.date);
  return points;
}

// Batch fetch with respectful throttling (Alpha Vantage free tier limit)
export async function fetchBatchQuotes(symbols=[]){
  if(USE_MOCK){
    return symbols.map(s=>({ symbol: s, ...(() => {
      const series = mockSeries(5, mockNumber(20,400)); const latest = series[series.length-1]; const prev = series[series.length-2] || latest; const change = +(latest.close - prev.close).toFixed(2); return { price: latest.close, change, volume: latest.volume };
    })() }));
  }
  const out = [];
  for(let i=0;i<symbols.length;i++){
    try{ out.push(await fetchGlobalQuote(symbols[i])); }
    catch(err){ out.push({ symbol: symbols[i], error: String(err) }); }
    if(i < symbols.length - 1) await delay(12000);
  }
  return out;
}

export function setApiKey(key){ localStorage.setItem('MP_AV_KEY', key); }

window.MP_API = { fetchGlobalQuote, fetchTimeSeries, fetchBatchQuotes, setApiKey, isMock: USE_MOCK };
