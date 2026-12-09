const plans = [
  {size:'5 kg', price:'600', cups:'600'},
  {size:'10 kg', price:'1.150', cups:'1.200', support:true},
  {size:'15 kg', price:'1.650', cups:'1.800'},
  {size:'Sob medida'}
];
const get = id => document.getElementById(id);
const planButtons = [...document.querySelectorAll('[data-plan]')];
function selectPlan(index) {
  const plan = plans[index];
  const custom = !plan.price;
  planButtons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
  get('detail-label').textContent = custom ? 'Plano personalizado' : 'Plano mensal · ' + plan.size;
  const price = get('detail-price');
  price.textContent = custom ? 'Sob consulta' : 'R$ ' + plan.price + ' ';
  if (!custom) {
    const period = document.createElement('small');
    period.textContent = '/ mês';
    price.append(period);
  }
  get('yield').textContent = custom ? 'Um volume definido para o seu negócio.' : 'Cerca de ' + plan.cups + ' xícaras por entrega.';
  const items = custom ? ['Volume personalizado','Blend exclusivo e opção de marca própria'] : ['Entrega mensal em grãos ou moído','Nota fiscal e condições de atacado'];
  if (plan.support) items.push('Suporte dedicado');
  get('conditions').replaceChildren(...items.map(text => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  }));
  const quote = get('quote');
  quote.textContent = custom ? 'Pedir proposta sob medida' : 'Pedir orçamento de ' + plan.size;
  const message = custom ? 'Olá! Gostaria de uma proposta de café sob medida para a minha empresa.' : 'Olá! Gostaria de um orçamento do Sou Empresas para o plano mensal de ' + plan.size + '.';
  quote.href = 'https://wa.me/5535999933399?text=' + encodeURIComponent(message);
}
planButtons.forEach((button,i) => button.addEventListener('click',() => selectPlan(i)));
selectPlan(0);

const film = get('inicio'), screenEl = film.querySelector('.film-screen'), canvas = get('brew');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = [...document.querySelectorAll('[data-step]')];
const scenes = [
  {at:0,title:'Café para<br><em>sua empresa.</em>',copy:'Microlotes de 84 pontos ou mais, com entrega programada para escritórios, cafeterias e restaurantes.',word:'Moagem'},
  {at:.69,title:'O tempo<br><em>da extração.</em>',copy:'A água percorre o café recém-moído. Aos poucos, o aroma toma conta da sala.',word:'Extração'},
  {at:.99,title:'A pausa<br><em>está servida.</em>',copy:'Uma xícara quente para receber clientes, reunir a equipe ou começar o dia.',word:'Xícara'}
];
let stopped = reduced.matches, visible = true, selected = -1, frame = 0, elapsed = 0, previous = 0;
let progress = 0, manual = 0, needsMeasure = true;
function paint(now) {
  frame = 0;
  if (!visible || document.hidden) { previous = 0; return; }
  if (needsMeasure) {
    needsMeasure = false;
    const range = film.offsetHeight - screenEl.offsetHeight;
    progress = range > 2 ? Math.min(1,Math.max(0,-film.getBoundingClientRect().top/range)) : manual;
  }
  const index = progress < .56 ? 0 : progress < .84 ? 1 : 2;
  if (index !== selected) {
    selected = index; film.dataset.scene = index;
    get('film-title').innerHTML = scenes[index].title;
    get('film-copy').textContent = scenes[index].copy;
    get('back-word').textContent = scenes[index].word;
    chapters.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
  }
  if (!stopped && previous) elapsed += Math.min(100,now - previous)/1000;
  previous = now;
  window.drawRitual(canvas,progress,elapsed);
  if (!stopped) schedule();
}
function schedule() {if (visible && !document.hidden && !frame) frame = requestAnimationFrame(paint);}
function refresh() {needsMeasure = true; schedule();}
function setMotion() {
  film.classList.toggle('paused',stopped);
  get('motion').setAttribute('aria-label',stopped ? 'Ativar movimento' : 'Pausar movimento');
  get('motion').setAttribute('aria-pressed',String(stopped));
  previous = 0; refresh();
}
get('motion').addEventListener('click',() => {stopped = !stopped;setMotion();});
chapters.forEach((button,i) => button.addEventListener('click',() => {
  manual = scenes[i].at;
  const range = film.offsetHeight - screenEl.offsetHeight;
  if (range > 2) window.scrollTo({top:scrollY + film.getBoundingClientRect().top + manual * range,behavior:reduced.matches ? 'instant' : 'smooth'});
  refresh();
}));
new IntersectionObserver(([entry]) => {visible = entry.isIntersecting;previous = 0;refresh();}).observe(film);
addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh);
document.addEventListener('visibilitychange',() => {previous = 0;refresh();});
reduced.addEventListener('change',() => {stopped = reduced.matches;setMotion();});
setMotion();
