/* Drifting edelweiss for the Austria guide (body.theme-austria): a few small white star-shaped Alpine
   flowers with a golden centre float down and sideways, slowly turning, like blossoms carried by a mountain
   breeze. ~1 flower per 90 000 px² (max 12), paused when the tab is hidden; off by default with
   prefers-reduced-motion. The 🏔 button toggles them and remembers the choice. */
(function(){
  if(!document.body.classList.contains('theme-austria')) return;
  var KEY = 'edel-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'edel-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'edel-toggle'; btn.textContent = '🏔';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), fl = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(4, Math.min(12, Math.round(W * H / 90000)));
    while(fl.length < n) fl.push(make(true));
    fl.length = n;
  }
  function make(any){
    return {x: Math.random() * W, y: any ? Math.random() * H : -20, s: 5 + Math.random() * 5,
            vy: 0.35 + Math.random() * 0.45, ph: Math.random() * 6.28, rot: Math.random() * 6.28,
            vr: (Math.random() - 0.5) * 0.02, a: 0.65 + Math.random() * 0.3};
  }
  function draw(f){
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.globalAlpha = f.a;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(110,140,120,0.7)'; ctx.lineWidth = 0.8;
    for(var i = 0; i < 6; i++){                 // six felted petals
      ctx.save(); ctx.rotate(i * 1.0472);
      ctx.beginPath(); ctx.ellipse(0, -f.s * 0.95, f.s * 0.32, f.s * 0.8, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#e3c06b'; ctx.beginPath(); ctx.arc(0, 0, f.s * 0.42, 0, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(183,137,42,0.8)';
    for(var j = 0; j < 5; j++){ var an = j * 1.2566; ctx.beginPath(); ctx.arc(Math.cos(an) * f.s * 0.2, Math.sin(an) * f.s * 0.2, f.s * 0.09, 0, 6.2832); ctx.fill(); }
    ctx.restore();
  }
  function frame(){
    t += 1; ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < fl.length; i++){
      var f = fl[i];
      f.y += f.vy; f.x += Math.sin(t * 0.01 + f.ph) * 0.6 + 0.15; f.rot += f.vr;
      if(f.y > H + 20 || f.x > W + 30){ fl[i] = make(false); continue; }
      draw(f);
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути едельвейси' : 'Увімкнути едельвейси';
    btn.setAttribute('aria-label', btn.title);
    cv.style.display = on ? '' : 'none';
  }
  btn.addEventListener('click', function(){
    on = !on; try{ localStorage.setItem(KEY, on ? '1' : '0'); }catch(e){}
    render(); on ? start() : stop();
  });
  addEventListener('resize', function(){ if(raf) resize(); });
  document.addEventListener('visibilitychange', function(){ document.hidden ? stop() : start(); });
  render(); start();
})();
