import { fetchBatchQuotes } from './api.js';
import { addToWatchlist, getWatchlist, renderWatchlist } from './watchlist.js';
import { renderStockOverview, initWatchlistUI, renderMarketOverview, showToast } from './ui.js';

const $ = s => document.querySelector(s);

const COMMON = ['AAPL','MSFT','GOOGL','AMZN','TSLA','NVDA','META','NFLX','BABA','INFY','TCS','RELIANCE'];

function setupSearch(){
  const input = document.getElementById('mp-search');
  const sugg = document.getElementById('mp-suggestions');
  let timer;
  input.addEventListener('input', ()=>{
    clearTimeout(timer); timer = setTimeout(()=>{
      const q = input.value.trim().toUpperCase(); if(!q){ sugg.classList.remove('show'); return; }
      const hits = COMMON.filter(s=>s.includes(q)).slice(0,10);
      sugg.innerHTML = hits.map(h=>`<div class="mp-sugg" data-s="${h}">${h}</div>`).join('');
      sugg.classList.add('show');
    },120);
  });
  sugg.addEventListener('click', (e)=>{ const s = e.target.closest('.mp-sugg'); if(!s) return; input.value = s.dataset.s; sugg.classList.remove('show'); doSearch(s.dataset.s); });
  input.addEventListener('keydown',(e)=>{ if(e.key==='Enter') doSearch(input.value.trim()); });
}

async function doSearch(symbol){
  if(!symbol) return showToast('Enter a symbol');
  try{ await renderStockOverview(symbol); }
  catch(err){ console.error(err); }
}

function setupInteractions(){
  document.querySelectorAll('.mp-tf-btn').forEach(btn=>btn.addEventListener('click', ()=>{ document.querySelectorAll('.mp-tf-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); const s=document.getElementById('mp-symbol').textContent; if(s && s!=='—') doSearch(s); }));

  document.getElementById('mp-add-watch').addEventListener('click', ()=>{
    const s = document.getElementById('mp-symbol').textContent; if(!s || s==='—') return showToast('No symbol selected'); addToWatchlist(s); renderWatchlist(document.getElementById('mp-watchlist')); showToast(`${s} added to watchlist`);
  });

  document.getElementById('mp-theme-toggle').addEventListener('click', ()=>{ document.body.classList.toggle('mp-dark'); document.body.classList.toggle('mp-light'); });
}

async function initMarketSnapshot(){
  const snapshot = ['AAPL','MSFT','TSLA','NVDA','GOOGL','AMZN','INFY'];
  try{
    const res = await fetchBatchQuotes(snapshot);
    const list = res.map(r => ({ symbol: r.symbol, change: r.change || 0, price: r.price || 0 }));
    list.sort((a,b)=> (b.change||0)-(a.change||0));
    renderMarketOverview(list);
  }catch(e){ console.warn('snapshot failed', e); }
}

function init(){
  setupSearch(); setupInteractions(); initWatchlistUI(); renderWatchlist(document.getElementById('mp-watchlist'));
  // warn if running in mock/demo mode
  try{ if(window.MP_API && window.MP_API.isMock) showToast('No API key found — running in demo mode'); }catch(e){}
  const wl = getWatchlist(); if(wl.length) doSearch(wl[0]); else doSearch('AAPL');
  initMarketSnapshot();
}

document.addEventListener('DOMContentLoaded', init);
