/* Drifting olive leaves for the Crete guide (body.theme-crete): slender silver-green leaves
   tumbling slowly down and sideways in a warm breeze. ~1 leaf per 60 000 px² (max 18), paused when
   the tab is hidden; off by default with prefers-reduced-motion. The 🫒 button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-crete')) return;
  var KEY = 'leaves-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'leaf-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'leaf-toggle'; btn.textContent = '🫒';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), leaves = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0;
  var COLORS = ['107,127,58', '138,154,91', '160,172,120', '94,110,56'];
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(18, Math.round(W * H / 60000));
    while(leaves.length < n) leaves.push(make(true));
    leaves.length = n;
  }
  function make(any){
    return {x: Math.random() * W, y: any ? Math.random() * H : -14, s: 7 + Math.random() * 5,
            v: 0.25 + Math.random() * 0.35, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03,
            p: Math.random() * 6.28, c: COLORS[Math.floor(Math.random() * COLORS.length)], a: 0.45 + Math.random() * 0.35};
  }
  function frame(){
    t += 0.01; ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < leaves.length; i++){
      var p = leaves[i]; p.y += p.v; p.x += Math.sin(t * 1.1 + p.p) * 0.6 + 0.15; p.r += p.vr;
      if(p.y > H + 14 || p.x > W + 20){ leaves[i] = make(false); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.scale(1, Math.abs(Math.cos(t * 1.6 + p.p)) * 0.5 + 0.5);   // turning in the air
      ctx.beginPath(); ctx.moveTo(-p.s, 0);
      ctx.quadraticCurveTo(0, -p.s * 0.32, p.s, 0);
      ctx.quadraticCurveTo(0, p.s * 0.32, -p.s, 0);
      ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')'; ctx.fill();
      ctx.strokeStyle = 'rgba(230,235,210,' + p.a * 0.6 + ')'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(-p.s * 0.9, 0); ctx.lineTo(p.s * 0.9, 0); ctx.stroke();   // midrib
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути оливкові листочки' : 'Увімкнути оливкові листочки';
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
