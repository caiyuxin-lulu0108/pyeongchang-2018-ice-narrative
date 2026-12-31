(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10';
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  document.body.append(canvas);
  const modal=document.querySelector('#video-modal');
  const tau=Math.PI*2, rand=Math.random;
  let width,height,snowflakes,animationFrame,lastDrawTime=0,elapsedTime=0,pointerX=-999,pointerY=-999;
  function resize(){
    width=innerWidth; height=innerHeight;
    const scale=Math.min(devicePixelRatio||1,2);
    canvas.width=width*scale; canvas.height=height*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    // Keep the four plot interiors and the central scoring dial clear.
    snowflakes=Array.from({length:Math.min(56,Math.round(width/31))},(_,i)=>{
      const near=i%4===0;
      const lane=[.015,.305,.695,.985][(i+Math.floor(i/4))%4];
      return {x:lane+(rand()-.5)*.034,y:rand(),phase:rand()*tau,
        speed:near?15+rand()*7:7+rand()*6,r:near?3.6+rand()*2:0.7+rand()*.7,near};
    });
  }
  function draw(now){
    animationFrame=requestAnimationFrame(draw);
    if(now-lastDrawTime<31) return;
    const dt=Math.min(.08,(now-lastDrawTime)/1000);
    lastDrawTime=now; elapsedTime+=dt;
    ctx.clearRect(0,0,width,height);
    const dark=document.documentElement.dataset.theme==='velvet';
    ctx.strokeStyle=ctx.fillStyle=dark?'#c5eaff':'#416a83';
    ctx.lineWidth=1;
    for(const f of snowflakes){
      f.y=(f.y+dt*f.speed/height)%1;
      const phase=elapsedTime*.63+f.phase;
      const x=f.x*width+Math.sin(phase)*9+Math.sin(elapsedTime*.34)*6,y=f.y*height;
      const fade=Math.min(1,(y-58)/55,(height-y-20)/52,(Math.hypot(x-pointerX,y-pointerY)-55)/95);
      if(fade<=0) continue;
      ctx.globalAlpha=fade*(dark?1:.65)*(.8+.2*Math.sin(phase*1.55))*(f.near?.48:.3);
      ctx.beginPath();
      if(!f.near){ctx.arc(x,y,f.r,0,tau);ctx.fill();continue}
      ctx.save();ctx.translate(x,y);ctx.rotate(f.phase+elapsedTime*.23);
      const r=f.r;
      for(let k=0;k<6;k++){
        ctx.moveTo(0,0);ctx.lineTo(r,0);
        ctx.moveTo(.8*r,-.23*r);ctx.lineTo(.55*r,0);ctx.lineTo(.8*r,.23*r);
        ctx.rotate(tau/6);
      }
      ctx.stroke();ctx.restore();
    }
  }
  function refresh(){
    cancelAnimationFrame(animationFrame);
    canvas.hidden=document.hidden||reducedMotion.matches||!!(modal&&!modal.hidden);
    if(!canvas.hidden){lastDrawTime=performance.now();animationFrame=requestAnimationFrame(draw)}
  }
  addEventListener('pointermove',e=>{pointerX=e.clientX;pointerY=e.clientY},{passive:true});
  document.addEventListener('pointerleave',()=>{pointerX=pointerY=-999});
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',refresh);
  reducedMotion.addEventListener('change',refresh);
  if(modal)new MutationObserver(refresh).observe(modal,{attributes:true,attributeFilter:['hidden']});
  resize();refresh();
})();
