'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const media = path => window.embeddedMedia?.[path] || path;
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const stages = [
  ['Um refúgio', 'entre estrelas.', 'Cinco chalés privativos na Serra da Mantiqueira.'],
  ['Lá fora, a serra.', 'Aqui, a lareira.', 'Madeira, enxoval de 400 fios e o calor da lareira a lenha na privacidade do chalé.'],
  ['Amanhecer', 'sem pressa.', 'À mesa, na cama ou no terraço. O café da manhã chega no horário que vocês escolhem.']
];
const reel = one('.reel'), screen = one('.screen'), links = all('[data-scene]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const glade = one('.glade'), interior = one('.inter'), morning = one('.morning');
const innerPhoto = interior.querySelector('img'), morningPhoto = morning.querySelector('img');
let paused = reduced.matches, progress = 0, stage = 0, frame = 0, inView = true, pointerX = 0, pointerY = 0;
function updateLabel() {
  const title = paused ? 'Ativar movimento' : 'Pausar movimento';
  one('#motion').setAttribute('aria-label', title);
  one('#motion').title = title;
  one('#motion').classList.toggle('is-paused', paused);
}
const titleBlock=one('.hero-content'), illustration=one('#illustration');
const smooth=t=>{const n=clamp(t);return n*n*(3-2*n);};
function paintStage(p) {
  const lastMix=smooth((p-.78)/.13);
  morning.style.opacity=lastMix;
  const next=lastMix>.50?2:p>.54?1:0;
  screen.classList.toggle('inside',next!==0);
  illustration.style.visibility=next===0?'visible':'hidden';
  if(next!==stage){
    stage=next;
    const [line,accent,blurb]=stages[next],em=document.createElement('em');
    em.textContent=accent;
    one('#hero-title').replaceChildren(line,document.createElement('br'),em);
    one('#hero-blurb').textContent=blurb;
    links.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===next)));
  }
  const fade=next===0?1-smooth((p-.07)/.24):next===1?smooth((p-.54)/.08)*(1-smooth((p-.79)/.055)):smooth((p-.845)/.07);
  titleBlock.style.opacity=fade;
  titleBlock.style.transform=next===0?'translateY('+(-screen.clientHeight*.28*smooth(p/.35))+'px)':'none';
}
let lastTime=0,clock=0;
const arrivalScene=createNightArrival(one('.star-flight'));
function render(t) {
  frame=0;
  if(!inView || document.hidden){lastTime=0;return;}
  const moving=!paused && !reduced.matches;
  if(moving && lastTime)clock+=Math.min(55,t-lastTime);
  lastTime=t;
  const p=progress;
  const push=smooth((p-.14)/.44);
  const reveal=smooth((p-.43)/.145);
  if(p<.59){
    arrivalScene.draw(clock,p,moving?pointerX:0,moving?pointerY:0,reduced.matches);
    const w=screen.clientWidth,h=screen.clientHeight;
    const portrait=matchMedia('(orientation: portrait)').matches;
    const ratio=portrait?1086/1448:1672/941;
    const drawnWidth=Math.max(w,h*ratio),drawnHeight=drawnWidth/ratio;
    const paneX=(w-drawnWidth)/2+drawnWidth*(portrait?.39:.69);
    const paneY=(h-drawnHeight)/2+drawnHeight*(portrait?.70:.66);
    const initialX=glade.offsetLeft+paneX,initialY=glade.offsetTop+paneY;
    const translateX=(w*.5-initialX)*push,translateY=(h*.48-initialY)*push;
    glade.style.transformOrigin=paneX+'px '+paneY+'px';
    glade.style.transform='translate3d('+translateX+'px,'+translateY+'px,0) scale('+(1+push*2.65)+')';
    const cx=initialX+translateX,cy=initialY+translateY;
    const halfW=glade.clientWidth*.038*(1+push*2.65),halfH=glade.clientHeight*.069*(1+push*2.65);
    const edge=n=>Math.max(0,n*(1-reveal))+'px';
    interior.style.clipPath='inset('+[edge(cy-halfH),edge(w-cx-halfW),edge(h-cy-halfH),edge(cx-halfW)].join(' ')+')';
  }else interior.style.clipPath='none';
  interior.style.opacity=smooth((p-.42)/.07);
  innerPhoto.style.transform='scale('+(1.095-.095*smooth((p-.43)/.26))+')';
  morningPhoto.style.transform='scale('+(1.08-.08*smooth((p-.78)/.20))+')';
  paintStage(p);
  if(moving && p<.59) frame=requestAnimationFrame(render);
}
function schedule(){ if(!frame) frame=requestAnimationFrame(render); }
function scrollScene(){ 
  if(!paused && !reduced.matches) progress=clamp(-reel.getBoundingClientRect().top/Math.max(1,reel.offsetHeight-screen.offsetHeight));
  schedule(); 
}
links.forEach((btn,i)=>btn.addEventListener('click',()=>{
  progress=[0,.67,1][i];
  if(!reduced.matches && !paused) window.scrollTo({top:scrollY+reel.getBoundingClientRect().top+progress*(reel.offsetHeight-screen.offsetHeight),behavior:'instant'});
  paintStage(progress);schedule();
}));
screen.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){pointerX=e.clientX/innerWidth*2-1;pointerY=e.clientY/screen.offsetHeight*2-1;}
});
screen.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;});
one('#motion').addEventListener('click',()=>{
  if(reduced.matches) return;
  paused=!paused;
  updateLabel();if(!paused)scrollScene();else schedule();
});
function motionPreference(){paused=reduced.matches;one('#motion').hidden=reduced.matches;one('#motion').style.display=reduced.matches?'none':'';updateLabel();scrollScene();}
motionPreference();reduced.addEventListener('change',motionPreference);
new IntersectionObserver(list=>{inView=list[0].isIntersecting;if(inView){lastTime=0;scrollScene();}}).observe(reel);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
window.addEventListener('scroll',scrollScene,{passive:true});
window.addEventListener('resize',scrollScene);
const menuBtn=one('#menu-button'), menu=one('#mobile-nav');
function toggleMenu(open){menu.hidden=!open;menuBtn.setAttribute('aria-expanded',String(open));menuBtn.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');}
menuBtn.addEventListener('click',()=>toggleMenu(menu.hidden));
menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>toggleMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape' && !menu.hidden){toggleMenu(false);menuBtn.focus();}});
const rooms = {
  luxo:{name:'Chalé Luxo',detail:'40 m² para duas pessoas. Cama queen, ofurô, terraço e lareira a lenha.',photos:[['luxo-panoramica','Vista geral do Chalé Luxo'],['luxo-quarto','O quarto e a cama queen'],['luxo-ofuro','Banheira tipo ofurô'],['luxo-janela','Luz natural no quarto'],['chale-noite','A chegada à pousada, à noite'],['planta-luxo','Planta do Chalé Luxo']]},
  super:{name:'Chalé Super Luxo',detail:'46 m² para duas pessoas. Cama king, hidromassagem dupla, roupões, sais de banho e vaga ao lado do chalé.',photos:[['super-quarto','O quarto e a cama king'],['super-lareira','Lareira a lenha e saleta'],['super-hidro','Hidromassagem para dois'],['super-banho-janela','Banho junto à janela'],['chale-noite','A chegada à pousada, à noite'],['planta-super','Planta do Chalé Super Luxo']]}
};
let selected='luxo', pos=0;
function displayPhoto(){
  const photos=rooms[selected].photos,[path,desc]=photos[pos],img=one('#gallery-image');
  img.src=media('media/'+path+'.webp');img.alt=desc;img.classList.toggle('plan',path.startsWith('planta-'));
  one('#gallery-caption').textContent=desc;one('#gallery-count').textContent=(pos+1)+' / '+photos.length;
}
function stepPhoto(step){const n=rooms[selected].photos.length;pos=(pos+step+n)%n;displayPhoto();}
function openDialog(id){
  const other=one('dialog[open]');if(other)other.close();
  const dialog=one(id);dialog.showModal();dialog.scrollTop=0;dialog.scrollLeft=0;
}
all('[data-room]').forEach(button=>button.addEventListener('click',()=>{
  selected=button.dataset.room;pos=0;one('#room-title').textContent=rooms[selected].name;one('#room-detail').textContent=rooms[selected].detail;
  displayPhoto();openDialog('#room-dialog');
}));
one('#prev').addEventListener('click',()=>stepPhoto(-1));one('#next').addEventListener('click',()=>stepPhoto(1));
one('#room-dialog').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')stepPhoto(-1);if(e.key==='ArrowRight')stepPhoto(1);});
one('#compare').addEventListener('click',()=>openDialog('#compare-dialog'));
all('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
all('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
function inquire(key){one('#category').value=key;openDialog('#dates-dialog');}
one('#inquire-room').addEventListener('click',()=>inquire(selected));all('[data-inquire]').forEach(b=>b.addEventListener('click',()=>inquire('')));
const arrival=one('#arrival'),departure=one('#departure');
function dayString(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
function dayAfter(value){const date=new Date(value+'T12:00:00');date.setDate(date.getDate()+1);return dayString(date);}
arrival.min=dayString(new Date());
function syncCheckout(){departure.min=dayAfter(arrival.value||arrival.min);if(departure.value && departure.value<departure.min)departure.value='';}
arrival.addEventListener('input',syncCheckout);syncCheckout();
one('#dates-form').addEventListener('submit',e=>{
  e.preventDefault();
  const category=rooms[one('#category').value]?.name||'um chalé para duas pessoas';
  const fmt=value=>value.split('-').reverse().join('/');
  const message='Olá! Gostaria de consultar a disponibilidade de '+category+' de '+fmt(arrival.value)+' a '+fmt(departure.value)+'. Quais são os valores para essa estadia?';
  window.open('https://wa.me/5511971558171?text='+encodeURIComponent(message),'_blank','noopener');
});
const orbit=one('#orbit'),model=one('#model-photo'),refuge=one('#refugio');
const modelPath=i=>media('media/maquete/chale-'+String(i).padStart(2,'0')+'.webp');
let manual=false,modelVisible=false,modelFrame=0,loadedFrames;
function setAngle(angle){
  if(Number(orbit.value)!==angle)orbit.value=angle;
  const src=modelPath(angle);if(model.getAttribute('src')!==src)model.src=src;
}
orbit.addEventListener('input',()=>{manual=true;setAngle(Number(orbit.value));});
function modelScroll(){
  if(!modelVisible||manual||paused||reduced.matches||modelFrame)return;
  modelFrame=requestAnimationFrame(()=>{modelFrame=0;
    const r=refuge.getBoundingClientRect(), travel=refuge.offsetHeight-one('.model-pin').offsetHeight;
    // Finish inside the sticky interval and hold the last view through the exit.
    const p=clamp((-r.top/Math.max(1,travel)-.07)/.58);
    setAngle(Math.round(p*21));
  });
}
new IntersectionObserver(items=>{modelVisible=items[0].isIntersecting;if(modelVisible){
  if(!loadedFrames)loadedFrames=Array.from({length:22},(_,i)=>{const image=new Image();image.src=modelPath(i);return image;});
  modelScroll();
}},{rootMargin:'140px'}).observe(refuge);
window.addEventListener('scroll',modelScroll,{passive:true});
window.addEventListener('resize',modelScroll);

// Open each photographic frame as it reaches reading height.
const editorialStages=all('.room-stage');
let roomFrame=0;
function roomScroll(){
  if(roomFrame)return;
  roomFrame=requestAnimationFrame(()=>{
    roomFrame=0;
    const vh=document.documentElement.clientHeight;
    for(const part of editorialStages){
      const r=part.getBoundingClientRect();
      if(r.bottom<0 || r.top>vh+80)continue;
      const expand=paused||reduced.matches?1:smooth((vh-r.top)/(vh*.88));
      part.style.setProperty('--mx',((1-expand)*31)+'%');
      part.style.setProperty('--my',((1-expand)*17)+'%');
      part.style.setProperty('--room-zoom',1+.65*(1-expand));
    }
  });
}
window.addEventListener('scroll',roomScroll,{passive:true});
window.addEventListener('resize',roomScroll);
one('#motion').addEventListener('click',()=>{roomScroll();modelScroll();});
reduced.addEventListener('change',roomScroll);
roomScroll();
