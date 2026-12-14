(() => {
  const agent = navigator.userAgent;
  const phone = /iPhone|iPod|Windows Phone/i.test(agent)
    || (/Android/i.test(agent) && /Mobile/i.test(agent) && !/Tablet/i.test(agent));
  const entry = document.currentScript.dataset.entry;
  if (entry) {
    if (!phone) {
      location.replace('../');
      return;
    }
    const script = document.createElement('script');
    script.src = entry;
    document.body.append(script);
    return;
  }
  const links = document.getElementById('phone-account');
  if (phone && links) links.replaceWith(links.content);
})();
