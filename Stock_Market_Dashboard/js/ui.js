import { fetchGlobalQuote, fetchBatchQuotes } from './api.js';
import { getWatchlist, renderWatchlist, removeFromWatchlist, addToWatchlist } from './watchlist.js';
import { renderPriceChart } from './charts.js';

const $ = s => document.querySelector(s);

export function showSpinner(){ document.getElementById('mp-spinner').classList.remove('mp-hidden'); }
export function hideSpinner(){ document.getElementById('mp-spinner').classList.add('mp-hidden'); }

export function showToast(msg, timeout=3000){ const t = document.getElementById('mp-toast'); t.textContent = msg; t.classList.remove('mp-hidden'); setTimeout(()=>t.classList.add('mp-hidden'), timeout); }

export async function renderStockOverview(symbol, options={compare:null}){
  try{
    showSpinner();
    const q = await fetchGlobalQuote(symbol);
    $('#mp-symbol').textContent = q.symbol || symbol;
    $('#mp-name').textContent = q.symbol ? `${q.symbol} · Live` : '—';
    $('#mp-price').textContent = q.price ? q.price.toFixed(2) : '—';
    const ch = $('#mp-change');
    ch.textContent = q.change ? `${q.change.toFixed(2)} (${q.changePercent||''})` : '—';
    ch.className = `mp-change ${q.change<0 ? 'negative' : 'positive'}`;

    $('#mp-open').textContent = q.open ? q.open.toFixed(2) : '—';
    $('#mp-high').textContent = q.high ? q.high.toFixed(2) : '—';
    $('#mp-low').textContent = q.low ? q.low.toFixed(2) : '—';
    $('#mp-prev').textContent = q.prevClose ? q.prevClose.toFixed(2) : '—';
    $('#mp-volume').textContent = q.volume ? q.volume.toLocaleString() : '—';
    $('#mp-mcap').textContent = '—';

    await renderPriceChart({ symbol, timeframe: getActiveTF(), compare: options.compare, mode: options.mode || 'line' });
  }catch(err){ showToast(String(err)); throw err; } finally{ hideSpinner(); }
}

export function initWatchlistUI(){
  const el = document.getElementById('mp-watchlist'); renderWatchlist(el);
  el.addEventListener('click', (e)=>{
    const sbtn = e.target.closest('.mp-watch-symbol');
    const rbtn = e.target.closest('.mp-watch-remove');
    if(sbtn){ const s = sbtn.dataset.s; document.getElementById('mp-search').value = s; document.getElementById('mp-search').dispatchEvent(new Event('change')); }
    if(rbtn){ const s = rbtn.dataset.s; removeFromWatchlist(s); renderWatchlist(el); }
  });
}

export function renderMarketOverview(list){
  const g = document.getElementById('mp-gainers'); const l = document.getElementById('mp-losers'); const i = document.getElementById('mp-indices');
  g.innerHTML=''; l.innerHTML=''; i.innerHTML='';
  list.slice(0,6).forEach(it=>{ const li=document.createElement('li'); li.innerHTML=`<span>${it.symbol}</span><strong class="${it.change>=0?'positive':'negative'}">${it.change?.toFixed(2)||'—'}</strong>`; (it.change>=0?g:l).appendChild(li); });
  // indices small list
  ['NIFTY','SENSEX','NASDAQ'].forEach(idx=>{ const li=document.createElement('li'); li.textContent=idx; i.appendChild(li); });
}

function getActiveTF(){ const b = document.querySelector('.mp-tf-btn.active'); return b ? b.dataset.tf : '1M'; }

window.MP_UI = { showSpinner, hideSpinner, showToast, renderStockOverview, initWatchlistUI, renderMarketOverview, addToWatchlist };
