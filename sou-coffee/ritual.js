/* Original studio renders share one orthographic camera. A continuous camera move
   joins grinding, brewing and serving. Elapsed time animates each held shot. */
(() => {
  const media = new URL('media/', document.currentScript.src);
  const art = {};
  const states = new WeakMap();
  const pending = new Set();
  const clamp = n => Math.min(1,Math.max(0,n));
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = (a,b,t) => { const u=clamp((t-a)/(b-a)); return u*u*(3-2*u); };
  const frac = x => x-Math.floor(x);
  const rand = i => frac(Math.sin(i*91.367+6.21)*13563.18);
  const spices = Array.from({length:170},(_,i) => [rand(i*5),rand(i*5+1),rand(i*5+2),rand(i*5+3),rand(i*5+4)]);
  const names=['assembled','bean','mechanism','teeth','panelL','panelR','glass','pedestal','filter','cup','kettle','drink','grinds','vapor'];
  let loaded=0, queued=false;
  function load(){
    for(const name of names){
      const img=art[name]=new Image();
      img.onload=img.onerror=()=>{
        loaded++;
        if(queued) return;
        queued=true;
        requestAnimationFrame(()=>{
          queued=false;
          for(const canvas of pending){
            const state=states.get(canvas);
            if(canvas.isConnected && state) render(canvas,state.p,state.t);
          }
          if(loaded===names.length) pending.clear();
        });
      };
      if(name==='assembled') img.fetchPriority='high';
      img.src=new URL('ritual-'+name+'.webp',media).href;
    }
  }
  const ready = image => image && image.complete && image.naturalWidth>0;
  function render(canvas,progress,seconds=0){
    if(!canvas) return;
    let state=states.get(canvas);
    if(!state){
      const ctx=canvas.getContext('2d');
      if(!ctx) return;
      states.set(canvas,state={ctx,p:0,t:0});
      if(!art.assembled) load();
      if(loaded!==names.length) pending.add(canvas);
    }
    const p=state.p=clamp(Number(progress)||0),time=state.t=Number(seconds)||0;
    const c=state.ctx,dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
    if(w<=0 || h<=0) return;
    if(canvas.width!==w) canvas.width=w;
    if(canvas.height!==h) canvas.height=h;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
    const scale=Math.min(w/650,h/540);
    c.setTransform(scale,0,0,scale,(w-650*scale)/2,(h-540*scale)/2);
    function draw(name,x,y,size,alpha=1,angle=0,squeeze=1){
      const image=art[name];
      if(!ready(image)||alpha<=.001 || y-size/2>555 || y+size/2< -24)return;
      c.save();c.globalAlpha=clamp(alpha);c.translate(x,y);c.rotate(angle);c.scale(squeeze,1);
      c.drawImage(image,-size/2,-size/2,size,size);c.restore();
    }
    function shadow(x,y,rx,ry,opacity){
      if(y>555||opacity<=0)return;
      c.save();c.translate(x,y);c.scale(rx,ry);
      const grad=c.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,'rgba(54,28,15,'+opacity+')');grad.addColorStop(.50,'rgba(66,40,19,'+opacity*.50+')');grad.addColorStop(1,'rgba(66,40,19,0)');
      c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
    }
    const x=323;
    const lift=ease(.08,.30,p);
    const travel=ease(.235,.595,p);
    const ending=ease(.79,.985,p);
    const grinderSize=682-70*lift+12*travel;
    const grinderY=421-111*lift-690*travel;
    const hopperY=grinderY-55*lift;
    const burrY=grinderY+31*lift;
    const funnelY=933-593*travel-419*ending;
    const coneSize=318+22*travel;
    const cupSize=347+165*ending;
    const cupY=1044-556*travel-124*ending;
    const cupX=x+4;
    const amount=ease(.605,.865,p);

    shadow(cupX,cupY+cupSize*.261,cupSize*.48,19+4*ending,.24*travel);
    draw('cup',cupX,cupY,cupSize);
    draw('drink',cupX,cupY,cupSize,amount);
    if(amount>0){
      c.save();c.globalAlpha=.76*amount;
      for(let i=0;i<58;i++){
        const [a,b,r]=spices[i],theta=Math.PI*(1.08+a*.63),rad=.91+.073*b;
        const px=cupX+Math.cos(theta)*cupSize*.256*rad;
        const py=cupY-cupSize*.14+Math.sin(theta)*cupSize*.093*rad;
        c.fillStyle=i%4?'#9e6938':'#cc9c5e';
        c.beginPath();c.ellipse(px,py,cupSize*(.0009+.0038*r**3),cupSize*(.0005+.002*r**3),0,0,Math.PI*2);c.fill();
      }c.restore();
    }

    // Live airborne seeds continue moving through the transparent hopper.
    const airborne=1-ease(.18,.32,p);
    if(airborne>0){
      const endY=hopperY-grinderSize*.259;
      for(let i=0;i<32;i++){
        const [r,speed,depth,side,spin]=spices[i];
        const u=frac(r+time*(.36+.26*speed)+p*1.7);
        const py=mix(-105,endY,u*u*.64+u*.36);
        const spread=138-78*u;
        const px=x+(side-.5)*spread+Math.sin(time*.64+i)*7;
        const size=(13+depth*19)*grinderSize/625;
        draw('bean',px,py,size,airborne*(1-ease(.963,1,u)),spin*7+time*(spin>.5?1:-1)*(1.3+depth),.53+.47*Math.abs(Math.cos(spin*5+time*.9)));
      }
    }
    // The casing opens along the original camera axis, revealing each machined part.
    if(lift<.001){draw('assembled',x,grinderY,grinderSize);}
    else{
      const split=ease(.08,.13,p);
      const casing=1-ease(.36,.49,p);
      draw('pedestal',x+154*lift,grinderY+34*lift,grinderSize,casing*(1-ease(.18,.31,p)),.15*lift);
      draw('panelL',x-114*lift,grinderY+8*lift,grinderSize,split*casing,-.065*lift);
      draw('panelR',x+117*lift,grinderY-8*lift,grinderSize,split*casing,.07*lift);
      draw('teeth',x,burrY,grinderSize,split);
      draw('mechanism',x,grinderY-9*lift,grinderSize,split);
      draw('glass',x,hopperY,grinderSize,split);
      draw('assembled',x,grinderY,grinderSize,1-split);
    }

    draw('filter',x,funnelY,coneSize,1-ease(.84,.935,p),-.13*ending);
    const grounds=ease(.16,.25,p)*(1-ease(.53,.615,p));
    if(grounds>.001 && ready(art.grinds)){
      const start=Math.max(-95,burrY+grinderSize*.297);
      const end=Math.min(599,funnelY-coneSize*.13);
      if(end>start){
        c.save();
        for(let i=0;i<150;i++){
          const [phase,speed,side,depth,variant]=spices[i];
          const u=frac(phase+time*(.43+speed*.24)+p*3.7);
          const vy=start+(end-start)*u;
          const plume=Math.sin(u*7-time*1.36)*15*u+Math.sin(u*12+time*1.1)*4*u;
          const strand=Math.sin(u*12-time*2.4+side*2.9)*(8+9*u);
          const px=x+plume+strand+(side-.5)*(11+37*u);
          const sz=(16+22*depth)*(1+.18*u),tile=(i%16);
          c.globalAlpha=grounds*(.58+.42*variant);
          c.drawImage(art.grinds,(tile%8)*64,Math.floor(tile/8)*64,64,64,px-sz*.5,vy-sz*.5,sz,sz*(.91+.31*speed));
        }
        c.restore();
      }
    }

    const pour=ease(.50,.64,p)*(1-ease(.79,.87,p));
    const pourX=mix(762,512,pour),pourY=mix(69,150,pour),tilt=-.32*pour,kettleSize=295;
    const water=ease(.574,.665,p)*(1-ease(.774,.848,p));
    if(water>.001){
      const sx=-.445*kettleSize,sy=-.112*kettleSize;
      const ox=pourX+sx*Math.cos(tilt)-sy*Math.sin(tilt);
      const oy=pourY+sx*Math.sin(tilt)+sy*Math.cos(tilt);
      const ex=x+10,ey=funnelY-coneSize*.12,waver=Math.sin(time*3)*1.3;
      const curve=(u)=>({x:mix(ox,ex,u)+Math.sin(Math.PI*u)*(-14+waver),y:mix(oy,ey,u*u*.70+u*.30)});
      c.save();c.lineCap='round';
      for(const [stroke,width,offset] of [['#a68d72',6.4,0],['#d6cdb9',4.1,-.5],['#fffbe7',1.35,-1.4]]){
        c.globalAlpha=water*.83;c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();
        for(let i=0;i<=24;i++){
          const u=i/24,pt=curve(u),px=pt.x+offset+.45*Math.sin(u*19-time*8);
          if(i===0)c.moveTo(px,pt.y);else c.lineTo(px,pt.y);
        }
        c.stroke();
      }
      c.fillStyle='#fffef4';
      for(let i=0;i<9;i++){
        const u=frac(time*.88+i/9),pt=curve(u);
        c.globalAlpha=water*(.35+.35*Math.sin(u*Math.PI));c.beginPath();c.ellipse(pt.x,pt.y,1.2,2.5,0,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    draw('kettle',pourX,pourY,kettleSize,pour,tilt);
    const drops=ease(.59,.69,p)*(1-ease(.82,.90,p));
    if(drops>.001){
      const sy=funnelY+coneSize*.294,ey=cupY-cupSize*.135;
      c.save();c.fillStyle='#673414';c.globalAlpha=drops;
      for(let i=0;i<7;i++){
        const u=frac(i/7+time*.84+p);
        if(ey<=sy)continue;
        c.beginPath();c.ellipse(x+Math.sin(i+u*2)*1.3,mix(sy,ey,u*u),1.7,2.9+u*2,0,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    if(ready(art.vapor)){
      const steam=ease(.807,.947,p);
      if(steam>0){
        const phase=frac(time/3.6)*30,frame=Math.floor(phase),alpha=phase-frame;
        const ww=cupSize*.61,hh=cupSize*.55,base=cupY-cupSize*.127;
        c.save();
        for(const [id,opacity] of [[frame,1-alpha],[(frame+1)%30,alpha]]){
          if(opacity<.01)continue;c.globalAlpha=steam*opacity;
          c.drawImage(art.vapor,(id%6)*155,Math.floor(id/6)*180,155,180,cupX-ww*.49,base-hh,ww,hh);
        }
        c.restore();
      }
    }
  }
  window.drawRitual=render;
})();
