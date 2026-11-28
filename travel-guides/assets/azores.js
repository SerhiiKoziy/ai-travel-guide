/* Drifting hydrangea florets for the Azores guide (body.theme-azores): small four-petal flowers in
   hydrangea blue, lilac and pale pink, floating down and sideways in the Atlantic breeze and slowly
   spinning. ~1 floret per 60 000 px² (max 18), paused when the tab is hidden; off by default with
   prefers-reduced-motion. The 💠 button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-azores')) return;
  var KEY = 'hydrangea-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'hyd-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'hyd-toggle'; btn.textContent = '💠';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), fl = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0;
  var COLORS = ['86,128,214', '120,160,236', '138,106,208', '170,140,226', '214,170,214'];
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(18, Math.round(W * H / 60000));
    while(fl.length < n) fl.push(make(true));
    fl.length = n;
  }
  function make(any){
    return {x: Math.random() * W, y: any ? Math.random() * H : -12, s: 4 + Math.random() * 3,
            v: 0.22 + Math.random() * 0.3, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02,
            p: Math.random() * 6.28, c: COLORS[Math.floor(Math.random() * COLORS.length)], a: 0.45 + Math.random() * 0.35};
  }
  function petal(s){   // one rounded petal pointing up from the centre
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-s * 0.75, -s * 0.35, -s * 0.6, -s * 1.15, 0, -s * 1.15);
    ctx.bezierCurveTo(s * 0.6, -s * 1.15, s * 0.75, -s * 0.35, 0, 0);
    ctx.fill();
  }
  function frame(){
    t += 0.01; ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < fl.length; i++){
      var p = fl[i]; p.y += p.v; p.x += Math.sin(t * 0.9 + p.p) * 0.5 + 0.12; p.r += p.vr;
      if(p.y > H + 12 || p.x > W + 16){ fl[i] = make(false); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.scale(1, Math.abs(Math.cos(t * 1.2 + p.p)) * 0.45 + 0.55);   // tilting in the air
      ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')';
      for(var k = 0; k < 4; k++){ petal(p.s); ctx.rotate(Math.PI / 2); }
      ctx.fillStyle = 'rgba(255,255,255,' + p.a + ')';
      ctx.beginPath(); ctx.arc(0, 0, p.s * 0.22, 0, 6.28); ctx.fill();   // pale eye
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути квіточки гортензій' : 'Увімкнути квіточки гортензій';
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
