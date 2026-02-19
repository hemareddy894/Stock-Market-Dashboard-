# MarketPulse Pro — Reimagined

Professional stock market dashboard built with HTML, CSS, and vanilla JavaScript.

Features
- Search symbols with autosuggest
- Live quote (via Alpha Vantage)
- Interactive charts: line and candlestick (Chart.js + financial plugin)
- Watchlist stored in `localStorage`
- Multiple timeframes (1D, 1W, 1M, 1Y)
- Dark / Light theme toggle

Quick start
1. Obtain an Alpha Vantage API key: https://www.alphavantage.co/
2. Open the dev console and run:

```js
localStorage.setItem('MP_AV_KEY', 'YOUR_KEY_HERE')
```

3. Open `index.html` in a browser (or use Live Server).

Notes
- Alpha Vantage free tier is rate-limited; for production host a server-side proxy.
- To switch to another data provider, update `js/api.js`.
