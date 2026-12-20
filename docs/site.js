function refreshStart() {
  let resume=false;
  try {
    const draft=JSON.parse(sessionStorage.getItem('ayvo.setup.v1'));
    resume=draft?.expires>Date.now() && (draft.step!=='firstName'||!!draft.answers?.firstName);
  } catch {}
  document.querySelectorAll('.start span').forEach(el => {el.textContent=resume?'Reprendre':'C’est parti';});
}
refreshStart();
window.addEventListener('pageshow',refreshStart);
if (location.hash==='#plateformes'||new URLSearchParams(location.search).has('billing')) location.replace('/app/');

const tariffs = document.querySelector('#tarifs');
const stockLabel = tariffs?.querySelector('[data-lifetime]');
if (stockLabel) {
  let timer, loading = false;
  async function refreshLifetime() {
    if (loading || document.hidden || !tariffs.matches(':popover-open')) return;
    loading = true;
    try {
      const response = await fetch('https://fmowmheudvczipexpyws.supabase.co/functions/v1/lifetime',
        {cache:'no-store', signal:AbortSignal.timeout(9000)});
      if (!response.ok) throw Error();
      const {remaining,available} = await response.json();
      if (!Number.isInteger(remaining) || remaining < 0 || remaining > 50) throw Error();
      stockLabel.textContent = remaining === 0 ? 'Offre épuisée · 0 place sur 50'
        : available === 0 ? 'Dernières places en cours de paiement.'
        : 'Il reste '+remaining+' place'+(remaining===1?'':'s')+' sur 50.';
    } catch {
      stockLabel.textContent = 'Nombre de places indisponible pour le moment.';
    } finally { loading = false; }
  }
  tariffs.addEventListener('toggle', e => {
    clearInterval(timer);
    if (e.newState === 'open') {
      refreshLifetime();
      timer = setInterval(refreshLifetime, 30000);
    }
  });
  document.addEventListener('visibilitychange',refreshLifetime);
}
