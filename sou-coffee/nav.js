const menu = document.querySelector('.menu');
const nav = document.getElementById('navigation');
function setMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? 'Fechar menu' : 'Abrir menu');
}
menu.addEventListener('click',() => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click',() => setMenu(false));
document.addEventListener('keydown',e => { if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus();} });

