// Watchlist: LocalStorage backed, small API with DOM rendering helpers
const KEY = 'mp_watchlist_v2';

export function getWatchlist(){ try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch(e){ return []; } }
export function saveWatchlist(list){ localStorage.setItem(KEY, JSON.stringify(list)); }

export function addToWatchlist(symbol){
  const s = (symbol||'').toUpperCase(); if(!s) return getWatchlist();
  const list = getWatchlist(); if(list.includes(s)) return list;
  list.unshift(s); saveWatchlist(list.slice(0,100)); return list;
}

export function removeFromWatchlist(symbol){
  const s = (symbol||'').toUpperCase(); const list = getWatchlist().filter(x=>x!==s); saveWatchlist(list); return list;
}

export function clearWatchlist(){ saveWatchlist([]); }

export function renderWatchlist(el){
  const list = getWatchlist(); el.innerHTML = '';
  list.forEach(sym=>{
    const li = document.createElement('li');
    li.className = 'mp-watch-item';
    li.innerHTML = `<button class="mp-watch-symbol" data-s="${sym}">${sym}</button><button class="mp-watch-remove" data-s="${sym}">✕</button>`;
    el.appendChild(li);
  });
}

window.MP_WATCH = { getWatchlist, addToWatchlist, removeFromWatchlist, clearWatchlist, renderWatchlist };
