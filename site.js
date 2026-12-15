const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  nav.classList.toggle('open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open menu');
    menu.focus();
  }
});
document.querySelectorAll('[data-resource-search]').forEach(input => {
  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    const resources = [...document.querySelectorAll('.resource')];
    let visible = 0;
    resources.forEach(resource => {
      const match = resource.textContent.toLowerCase().includes(query);
      resource.hidden = !match;
      visible += Number(match);
    });
    const count = document.querySelector('.resource-count');
    if (count) count.textContent = `${visible} of ${resources.length} ${input.dataset.resourceUnit || 'topics'}`;
    document.querySelector('.no-results').hidden = visible > 0;
  });
});
document.querySelectorAll('[data-disclosure]').forEach(button => {
  button.addEventListener('click', () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(expanded));
    panel.hidden = !expanded;
  });
});

