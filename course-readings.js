'use strict';

(() => {
  const readings = [...document.querySelectorAll('[data-responsive-readings]')];
  if (!readings.length) return;
  const mobile = window.matchMedia('(max-width: 700px)');
  const update = () => readings.forEach(details => {details.open = !mobile.matches;});
  update();
  mobile.addEventListener('change', update);
})();
