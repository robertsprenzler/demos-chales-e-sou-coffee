'use strict';
function createNightArrival(canvas) {
  const ctx=canvas.getContext('2d',{alpha:true});
  let width=0,height=0,ratio=1;
  let seed=34291;
  const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const stars=Array.from({length:208},()=>({
    x:(random()-.5)*2, y:(random()-.53)*1.75,
    depth:random(),speed:.7+random()*.65,power:.35+random()*.75,
    warm:random()>.6, flare:random()>.90
  }));
  function sprite(warm) {
    const layer=document.createElement('canvas');
    layer.width=layer.height=64;
    const g=layer.getContext('2d'), rgb=warm?'255,209,151':'199,226,255';
    const halo=g.createRadialGradient(32,32,0,32,32,31);
    halo.addColorStop(0,'rgba(255,252,234,1)');
    halo.addColorStop(.085,'rgba('+rgb+',.94)');
    halo.addColorStop(.21,'rgba('+rgb+',.4)');
    halo.addColorStop(.52,'rgba('+rgb+',.1)');
    halo.addColorStop(1,'rgba('+rgb+',0)');
    g.fillStyle=halo;g.fillRect(0,0,64,64);
    for(let i=0;i<4;i++){
      g.save();g.translate(32,32);g.rotate(i*Math.PI/2+.18);
      const line=g.createLinearGradient(0,0,25,0);
      line.addColorStop(0,'rgba(255,248,225,.94)');line.addColorStop(1,'rgba('+rgb+',0)');
      g.fillStyle=line;g.beginPath();g.moveTo(0,-1.55);g.lineTo(i%2?19:26,0);g.lineTo(0,1.55);g.fill();g.restore();
    }
    return layer;
  }
  const glints=ctx?[sprite(false),sprite(true)]:[];
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;ratio=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  let lastPaint=-1000,lastP=-1,lastX=0,lastY=0;
  return { draw(clock,progress,mouseX,mouseY,still) {
    if(!ctx || !width || !height) return;
    if(clock-lastPaint<32 && progress===lastP && Math.abs(mouseX-lastX)+Math.abs(mouseY-lastY)<.035) return;
    lastPaint=clock;lastP=progress;lastX=mouseX;lastY=mouseY;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    const portrait=width<height, ox=width*(portrait?.52:.67), oy=height*(portrait?.36:.43);
    const flight=still?0:clock*.000058+.115*(1-Math.exp(-clock/1500))+progress*1.65;
    const scale=Math.max(width*.64,height*.72);
    ctx.lineCap='round';
    for(const star of stars){
      const approach=(star.depth+flight*star.speed)%1, z=1.5-approach*1.40;
      const x=ox+(star.x*scale+mouseX*6)/z, y=oy+(star.y*scale+mouseY*4)/z;
      if(x<-30 || x>width+30 || y<-30 || y>height*.41) continue;
      const localFade=Math.min(1,Math.max(0,(height*.82-y)/(height*.24)));
      const opacity=Math.min(1,(.15+approach*.82)*star.power*localFade);
      const size=Math.min(5,.31+(.53+star.power*.37)/z);
      if(!still && approach>.53){
        const trail=(.009+approach*.012)/z;
        ctx.globalAlpha=opacity*.60;
        ctx.strokeStyle=star.warm?'#f7d2a3':'#c0dcff';
        ctx.lineWidth=Math.min(1.9,size*.48);
        ctx.beginPath();ctx.moveTo(x+(ox-x)*trail,y+(oy-y)*trail);ctx.lineTo(x,y);ctx.stroke();
      }
      ctx.globalAlpha=opacity;
      if(star.flare){
        const span=size*(6+approach*2);
        ctx.drawImage(glints[star.warm?1:0],x-span/2,y-span/2,span,span);
      }else{
        ctx.fillStyle=star.warm?'#ffe0b6':'#e4f0ff';
        ctx.beginPath();ctx.arc(x,y,size*.61,0,Math.PI*2);ctx.fill();
      }
    }
    // Diffraction glints in the near field give the flight a foreground scale.
    const directions=[[-.82,-.38],[-.34,-.85],[.65,-.7],[.91,.12],[-.95,.16],[.25,-.98],[-.48,-.5],[.83,-.28],[.46,.56]];
    for(let i=0;i<directions.length;i++){
      const u=((i*.381966+flight*(.83+i*.025))%1);
      const near=u*u, distance=.09+.99*near;
      const dx=directions[i][0]*width,dy=directions[i][1]*height*.87;
      const x=ox+dx*distance,y=oy+dy*distance;
      if(y<0 || x<0 || y>height*.42 || x>width) continue;
      const fade=Math.min(1,u*6,(1-u)*8);
      const d=(portrait?11:13)+(portrait?31:44)*near;
      ctx.globalAlpha=(.28+near*.64)*fade;
      if(!still){
        ctx.lineWidth=.7+near;ctx.strokeStyle=i%3?'#efdfc5':'#c4dafa';
        ctx.beginPath();ctx.moveTo(x-dx*.025*near,y-dy*.025*near);ctx.lineTo(x,y);ctx.stroke();
      }
      ctx.drawImage(glints[i%3?1:0],x-d/2,y-d/2,d,d);
    }
    ctx.globalAlpha=1;
  }};
}
