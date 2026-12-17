(() => {
  // Count page loads and link clicks, not unique people or completed installations.
  if (!['ayvobeatmaker.com', 'www.ayvobeatmaker.com'].includes(location.hostname) || window.__ayvoMetricsLoaded) return;
  window.__ayvoMetricsLoaded = true;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const endpoint = 'https://fmowmheudvczipexpyws.supabase.co/functions/v1/site-metrics';
  const allowed = new Set(['download_mac', 'download_windows', 'download_ios', 'download_android']);
  function send(event) {
    const body = JSON.stringify({event});
    try {
      if (navigator.sendBeacon?.(endpoint, new Blob([body], {type: 'text/plain'}))) return;
      fetch(endpoint, {method: 'POST', body, headers: {'Content-Type': 'text/plain'}, credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true}).catch(() => {});
    } catch { /* Metrics never interrupt the website or downloads. */ }
  }
  let viewed = false;
  function view() { if (!viewed && document.visibilityState === 'visible') { viewed = true; send('page_view'); document.removeEventListener('visibilitychange', view); } }
  if(!location.pathname.startsWith('/app/')){document.addEventListener('visibilitychange', view); view();}
  const lastClick = new Map();
  document.addEventListener('click', event => {
    const link = event.target?.closest?.('a[data-download-event]');
    const name = link?.dataset.downloadEvent;
    if (!event.isTrusted || !allowed.has(name)) return;
    const now = Date.now(); if (now - (lastClick.get(name) || 0) < 2000) return;
    lastClick.set(name, now); send(name);
  }, {capture: true});
})();
