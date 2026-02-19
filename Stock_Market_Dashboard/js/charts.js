import { fetchTimeSeries } from './api.js';

let chartInstance = null;

function lineConfig(labels, datasets){
  return {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { position: 'bottom' }, tooltip: { mode: 'nearest' } },
      scales: { x: { type: 'category' }, y: { beginAtZero: false }
      }
    }
  };
}

function candlestickConfig(data){
  return {
    type: 'candlestick',
    data: { datasets: [{ label: 'Price', data }] },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}} }
  };
}

export async function renderPriceChart({canvasId='mp-price-chart', symbol, timeframe='1M', compare=null, mode='line'}){
  const ctx = document.getElementById(canvasId).getContext('2d');
  const baseSeries = await fetchTimeSeries(symbol, timeframe);
  const labels = baseSeries.map(p => p.date.toISOString());

  const datasets = [{ label: symbol, data: baseSeries.map(p => p.close), borderColor: '#29d08a', backgroundColor: 'rgba(41,208,138,0.06)', tension: 0.15 }];

  if(compare){
    const cmp = await fetchTimeSeries(compare, timeframe);
    datasets.push({ label: compare, data: cmp.map(p=>p.close), borderColor: '#5aa0ff', backgroundColor:'rgba(90,160,255,0.05)', tension:0.15 });
  }

  if(chartInstance) chartInstance.destroy();
  if(mode === 'line') chartInstance = new Chart(ctx, lineConfig(labels, datasets));
  else {
    const candles = baseSeries.map(p => ({x:p.date.toISOString(), o:p.open, h:p.high, l:p.low, c:p.close}));
    chartInstance = new Chart(ctx, candlestickConfig(candles));
  }
  return chartInstance;
}

export function destroyChart(){ if(chartInstance) chartInstance.destroy(); chartInstance = null; }

window.MP_CHARTS = { renderPriceChart, destroyChart };
