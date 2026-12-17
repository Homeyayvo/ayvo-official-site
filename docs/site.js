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
