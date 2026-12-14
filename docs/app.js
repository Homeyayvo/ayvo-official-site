const direct = document.querySelector('#direct');
const device = navigator.userAgent;
const platform = /iPhone|iPad|iPod/.test(device) ? 'iPhone'
  : /Windows/.test(device) ? 'Windows'
  : /Macintosh/.test(device) && navigator.maxTouchPoints === 0 ? 'Mac' : null;
if (platform) {
  const link = document.querySelector('[data-platform="' + platform + '"]');
  direct.href = link.href;
  direct.dataset.downloadEvent = link.dataset.downloadEvent;
  direct.querySelector('img').src = link.querySelector('img').src;
  direct.querySelector('span').textContent = platform === 'iPhone' ? 'Ouvrir TestFlight' : 'Télécharger pour ' + platform;
} else {
  const button = document.createElement('button');
  button.textContent = 'Télécharger AYVO';
  button.className = 'primary';
  button.setAttribute('popovertarget', 'plateformes');
  direct.parentElement.replaceWith(button);
}

// Deux faisceaux de courbes pour prolonger les ondes audio derrière l’application.
const lines = document.querySelector('.sound g');
for (let i = 0; i < 64; i++) {
  const t = i / 63;
  const path = document.createElementNS(lines.namespaceURI, 'path');
  path.setAttribute('d', [
    'M -40 ' + (155 + 270*t),
    'C 85 ' + (-80 + t*570) + ' 180 ' + (560 - t*435) + ' 410 ' + (302 + t*65),
    'S 780 328 1020 318',
    'C 1260 ' + (300 + 110*t) + ' 1340 ' + (-165 + 720*t) + ' 1540 ' + (225 + 95*t)
  ].join(' '));
  path.setAttribute('opacity', .11 + .28 * Math.sin(t * Math.PI));
  lines.append(path);
}

document.querySelectorAll('[data-swap]').forEach(button => {
  button.addEventListener('click', () => {
    button.closest('[popover]').hidePopover();
    const next = document.getElementById(button.dataset.swap);
    next.showPopover();
    next.querySelector('.close').focus({preventScroll:true});
  });
});
if(location.hash==='#plateformes') document.getElementById('plateformes')?.showPopover();
