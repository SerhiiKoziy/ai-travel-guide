/* Floating dandelion seeds for the Pyrenees guide (body.theme-pyrenees): slow seeds drifting
   up and sideways like on a summer meadow. ~1 seed per 60 000 px² (max 20), paused when the tab
   is hidden; off by default with prefers-reduced-motion. The 🌼 button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-pyrenees')) return;
  var KEY = 'seeds-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'seed-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'seed-toggle'; btn.textContent = '🌼';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), seeds = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0;
  function dark(){ return document.documentElement.getAttribute('data-theme') === 'dark' ||
    (document.documentElement.getAttribute('data-theme') !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(20, Math.round(W * H / 60000));
    while(seeds.length < n) seeds.push(make(true));
    seeds.length = n;
  }
  function make(any){
    return {x: Math.random() * W, y: any ? Math.random() * H : H + 16, s: 5 + Math.random() * 5,
            v: 0.18 + Math.random() * 0.3, p: Math.random() * 6.28, r: (Math.random() - 0.5) * 0.6,
            a: 0.45 + Math.random() * 0.4};
  }
  function seed(p, col){
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r + Math.sin(t + p.p) * 0.25);
    ctx.strokeStyle = col; ctx.lineWidth = 0.8; ctx.globalAlpha = p.a;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, p.s * 1.4); ctx.stroke();          // stalk
    for(var k = 0; k < 9; k++){                                                         // parachute
      var ang = -Math.PI / 2 + (k - 4) * 0.32;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * p.s, Math.sin(ang) * p.s); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, p.s * 1.45, 1.2, 0, 6.28); ctx.fillStyle = col; ctx.fill();
    ctx.restore();
  }
  function frame(){
    t += 0.01; ctx.clearRect(0, 0, W, H);
    var col = dark() ? '#e8f2ee' : '#7a8f86';
    for(var i = 0; i < seeds.length; i++){
      var p = seeds[i]; p.y -= p.v; p.x += Math.sin(t * 1.2 + p.p) * 0.45 + 0.12;
      if(p.y < -20 || p.x > W + 20){ seeds[i] = make(false); continue; }
      seed(p, col);
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути насіння кульбаби' : 'Увімкнути насіння кульбаби';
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
