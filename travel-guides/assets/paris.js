/* Falling blossom petals for the Paris guide (body.theme-paris): spring chestnut and cherry
   petals drifting over the page. ~1 petal per 45 000 px² (max 28), paused when the tab is hidden;
   off by default with prefers-reduced-motion. The 🌸 button toggles them and remembers the choice. */
(function(){
  if(!document.body.classList.contains('theme-paris')) return;
  var KEY = 'petals-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'petal-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'petal-toggle'; btn.textContent = '🌸';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), petals = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0;
  var COLORS = ['255,182,203', '255,206,220', '250,160,190', '255,240,245'];
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(28, Math.round(W * H / 45000));
    while(petals.length < n) petals.push(make(true));
    petals.length = n;
  }
  function make(any){
    return {x: Math.random() * W, y: any ? Math.random() * H : -12, s: 4 + Math.random() * 4,
            v: 0.35 + Math.random() * 0.45, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.04,
            p: Math.random() * 6.28, c: COLORS[Math.floor(Math.random() * COLORS.length)], a: 0.55 + Math.random() * 0.35};
  }
  function frame(){
    t += 0.01; ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < petals.length; i++){
      var p = petals[i]; p.y += p.v; p.x += Math.sin(t * 1.5 + p.p) * 0.7; p.r += p.vr;
      if(p.y > H + 12){ petals[i] = make(false); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.scale(1, Math.abs(Math.cos(t * 2 + p.p)) * 0.6 + 0.4);   // flutter
      ctx.beginPath(); ctx.moveTo(0, -p.s);
      ctx.quadraticCurveTo(p.s * 0.9, -p.s * 0.2, 0, p.s);
      ctx.quadraticCurveTo(-p.s * 0.9, -p.s * 0.2, 0, -p.s);
      ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')'; ctx.fill();
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути пелюстки' : 'Увімкнути пелюстки';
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
