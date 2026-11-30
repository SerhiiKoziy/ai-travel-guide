/* Circling eagles for the Albania guide (body.theme-albania): a few dark eagle silhouettes riding
   thermals — each circles slowly around a drifting centre, banking as it turns. ~1 eagle per 180 000 px²
   (max 5), paused when the tab is hidden; off by default with prefers-reduced-motion.
   The 🦅 button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-albania')) return;
  var KEY = 'eagles-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'eagle-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'eagle-toggle'; btn.textContent = '🦅';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), birds = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(2, Math.min(5, Math.round(W * H / 180000)));
    while(birds.length < n) birds.push(make());
    birds.length = n;
  }
  function make(){
    return {cx: Math.random() * W, cy: 60 + Math.random() * (H * 0.6), r: 40 + Math.random() * 70,
            a: Math.random() * 6.28, w: (0.004 + Math.random() * 0.004) * (Math.random() < 0.5 ? 1 : -1),
            dx: (Math.random() - 0.5) * 0.25, s: 10 + Math.random() * 6, o: 0.25 + Math.random() * 0.25};
  }
  function eagle(s){
    // broad wings with splayed "finger" tips, small head and a fan tail, pointing up (-y)
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.quadraticCurveTo(-s * 0.4, -s * 0.2, -s * 1.6, -s * 0.15);
    ctx.lineTo(-s * 1.45, s * 0.05); ctx.lineTo(-s * 1.55, s * 0.12); ctx.lineTo(-s * 1.3, s * 0.18);
    ctx.quadraticCurveTo(-s * 0.5, s * 0.15, -s * 0.22, s * 0.3);
    ctx.lineTo(-s * 0.3, s * 0.75); ctx.lineTo(s * 0.3, s * 0.75); ctx.lineTo(s * 0.22, s * 0.3);
    ctx.quadraticCurveTo(s * 0.5, s * 0.15, s * 1.3, s * 0.18);
    ctx.lineTo(s * 1.55, s * 0.12); ctx.lineTo(s * 1.45, s * 0.05); ctx.lineTo(s * 1.6, -s * 0.15);
    ctx.quadraticCurveTo(s * 0.4, -s * 0.2, 0, -s * 0.55);
    ctx.fill();
  }
  function frame(){
    t += 1; ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < birds.length; i++){
      var b = birds[i]; b.a += b.w; b.cx += b.dx;
      if(b.cx < -200 || b.cx > W + 200){ birds[i] = make(); birds[i].cx = b.dx > 0 ? -150 : W + 150; birds[i].dx = b.dx; continue; }
      var x = b.cx + Math.cos(b.a) * b.r, y = b.cy + Math.sin(b.a) * b.r * 0.45;
      var heading = b.a + (b.w > 0 ? Math.PI / 2 : -Math.PI / 2);   // tangent of the orbit
      var bank = 0.75 + 0.25 * Math.abs(Math.cos(b.a));                // wings foreshorten as it banks
      ctx.save(); ctx.translate(x, y); ctx.rotate(heading + Math.PI / 2); ctx.scale(bank, 1);
      ctx.fillStyle = 'rgba(45,38,32,' + b.o + ')';
      eagle(b.s);
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути орлів' : 'Увімкнути орлів';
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
