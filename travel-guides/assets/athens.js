/* Sun glints on the sea for the Athens guide (body.theme-athens): small golden-white sparkles that
   swell and fade in the lower part of the viewport, like afternoon light on the Saronic Gulf.
   ~1 glint per 45 000 px² (max 24), paused when the tab is hidden; off by default with
   prefers-reduced-motion. The ⛵ button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-athens')) return;
  var KEY = 'glints-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'glint-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'glint-toggle'; btn.textContent = '⛵';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), gl = [], W = 0, H = 0, dpr = 1, raf = 0;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(24, Math.round(W * H / 45000));
    while(gl.length < n) gl.push(make(true));
    gl.length = n;
  }
  function make(any){
    return {x: Math.random() * W, y: H * (0.45 + Math.random() * 0.55), s: 2 + Math.random() * 3.5,
            life: 0, max: 120 + Math.random() * 160, wait: any ? Math.random() * 200 : 20 + Math.random() * 120,
            dx: 0.08 + Math.random() * 0.12, gold: Math.random() < 0.6};
  }
  function star(x, y, r, a, gold){
    var c = gold ? '255,214,120' : '255,255,255';
    var g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, 'rgba(' + c + ',' + a * 0.55 + ')'); g.addColorStop(1, 'rgba(' + c + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(' + c + ',' + a + ')'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - r * 2, y); ctx.lineTo(x + r * 2, y); ctx.moveTo(x, y - r * 1.3); ctx.lineTo(x, y + r * 1.3); ctx.stroke();
  }
  function frame(){
    ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < gl.length; i++){
      var p = gl[i];
      if(p.wait > 0){ p.wait--; continue; }
      p.life++; p.x += p.dx;
      if(p.life > p.max){ gl[i] = make(false); continue; }
      var a = Math.sin(Math.PI * p.life / p.max);
      star(p.x, p.y, p.s * (0.6 + 0.4 * a), a * 0.8, p.gold);
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути відблиски на морі' : 'Увімкнути відблиски на морі';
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
