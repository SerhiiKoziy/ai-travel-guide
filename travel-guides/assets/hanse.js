/* Gliding gulls for the Northern Germany guide (body.theme-hanse): a few slim white-grey gulls
   drifting across the page on the sea breeze, slowly flapping and banking. ~1 gull per 120 000 px²
   (max 8), paused when the tab is hidden; off by default with prefers-reduced-motion.
   The ⚓ button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-hanse')) return;
  var KEY = 'gulls-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'gull-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'gull-toggle'; btn.textContent = '⚓';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), gulls = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(2, Math.min(8, Math.round(W * H / 120000)));
    while(gulls.length < n) gulls.push(make(true));
    gulls.length = n;
  }
  function make(any){
    var dir = Math.random() < 0.5 ? 1 : -1;
    return {x: any ? Math.random() * W : (dir > 0 ? -30 : W + 30), y: 40 + Math.random() * (H * 0.7), dir: dir,
            s: 9 + Math.random() * 7, v: 0.35 + Math.random() * 0.45, p: Math.random() * 6.28,
            f: 0.05 + Math.random() * 0.04, a: 0.35 + Math.random() * 0.3};
  }
  function frame(){
    t += 1; ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < gulls.length; i++){
      var g = gulls[i]; g.x += g.v * g.dir; g.y += Math.sin(t * 0.01 + g.p) * 0.25;
      if(g.x < -40 || g.x > W + 40){ gulls[i] = make(false); continue; }
      var flap = Math.sin(t * g.f + g.p);                 // -1..1, glide most of the time
      var lift = g.s * (0.25 + 0.35 * Math.max(0, flap));
      ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(Math.sin(t * 0.008 + g.p) * 0.12 * g.dir);
      ctx.strokeStyle = 'rgba(120,135,150,' + g.a + ')'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-g.s, 0);
      ctx.quadraticCurveTo(-g.s * 0.5, -lift, 0, 0);
      ctx.quadraticCurveTo(g.s * 0.5, -lift, g.s, 0);
      ctx.stroke();
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути чайок' : 'Увімкнути чайок';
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
