/* Orange blossom (azahar) for the Andalusia guide (body.theme-andalusia), like the orange trees of
   Seville in spring: a few small white five-petal flowers with golden centres drift down and sway,
   and now and then a little orange rolls past. At most 14 blossoms at once, paused when the tab is
   hidden; off by default with prefers-reduced-motion. The 🍊 button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-andalusia')) return;
  var KEY = 'azahar-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'azahar-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'azahar-toggle'; btn.textContent = '🍊';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), items = [], W = 0, H = 0, dpr = 1, raf = 0, wait = 30;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(){
    var orange = Math.random() < 0.08;
    items.push({orange: orange, x: Math.random() * W, y: -20, r: orange ? 7 + Math.random() * 3 : 5 + Math.random() * 4,
                vy: orange ? 1.1 + Math.random() * 0.5 : 0.35 + Math.random() * 0.45, ph: Math.random() * 6.28,
                sw: 0.6 + Math.random() * 0.9, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03});
  }
  function blossom(b){
    var r = b.r;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = 'rgba(200,150,30,.45)'; ctx.lineWidth = 0.8;
    for(var i = 0; i < 5; i++){
      ctx.rotate(1.2566);
      ctx.beginPath(); ctx.ellipse(0, -r * 0.62, r * 0.36, r * 0.6, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#e8a317'; ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, 6.2832); ctx.fill();
    ctx.restore();
  }
  function orange(b){
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
    var g = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.35, 1, 0, 0, b.r);
    g.addColorStop(0, '#ffc266'); g.addColorStop(1, '#e8590c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#2b8a3e'; ctx.beginPath(); ctx.ellipse(b.r * 0.35, -b.r * 0.95, b.r * 0.45, b.r * 0.2, -0.5, 0, 6.2832); ctx.fill();
    ctx.restore();
  }
  function frame(){
    ctx.clearRect(0, 0, W, H);
    if(--wait <= 0 && items.length < 14){ spawn(); wait = 40 + Math.random() * 70; }
    for(var i = items.length - 1; i >= 0; i--){
      var b = items[i];
      b.ph += 0.02; b.y += b.vy; b.x += Math.sin(b.ph) * b.sw * (b.orange ? 0.2 : 1); b.rot += b.orange ? 0.04 : b.vr;
      if(b.y > H + 20){ items.splice(i, 1); continue; }
      b.orange ? orange(b) : blossom(b);
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; items = []; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути цвіт апельсинів' : 'Увімкнути цвіт апельсинів';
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
