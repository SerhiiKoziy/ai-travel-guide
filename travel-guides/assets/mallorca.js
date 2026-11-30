/* Leaping fish for the Mallorca guide (body.theme-mallorca), like the little fish jumping in a quiet cala:
   now and then a small silver-turquoise fish leaps out of the bottom of the window in an arc,
   flips, and dives back with a splash ring and a few droplets. At most 2 fish in the air at once,
   paused when the tab is hidden; off by default with prefers-reduced-motion. The 🐟 button toggles
   them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-mallorca')) return;
  var KEY = 'fish-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'fish-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fish-toggle'; btn.textContent = '🐟';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), fish = [], splashes = [], W = 0, H = 0, dpr = 1, raf = 0, wait = 60;
  var HUES = [178, 188, 196, 30];               // turquoise, teal, sea blue, one golden bream
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function launch(){
    var dir = Math.random() < 0.5 ? 1 : -1, size = 10 + Math.random() * 8;
    var x = W * (0.08 + Math.random() * 0.84), span = 90 + Math.random() * 140;
    var height = Math.min(H * 0.32, 120 + Math.random() * 120), dur = 70 + Math.random() * 40;
    fish.push({x0: x, dir: dir, span: span, h: height, dur: dur, k: 0, size: size,
               hue: HUES[Math.floor(Math.random() * HUES.length)]});
    splashes.push({x: x, y: H - 6, k: 0});
  }
  function drawFish(f, x, y, ang){
    var s = f.size;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(f.dir, 1);
    var g = ctx.createLinearGradient(0, -s * 0.5, 0, s * 0.5);
    g.addColorStop(0, 'hsl(' + f.hue + ',60%,40%)'); g.addColorStop(0.55, 'hsl(' + f.hue + ',55%,72%)');
    g.addColorStop(1, '#f4fbfb');
    ctx.fillStyle = g;
    ctx.beginPath();                                   // body
    ctx.moveTo(s * 1.1, 0);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.62, -s * 0.7, -s * 0.08);
    ctx.lineTo(-s * 0.7, s * 0.08);
    ctx.quadraticCurveTo(s * 0.3, s * 0.62, s * 1.1, 0);
    ctx.fill();
    ctx.beginPath();                                   // tail
    ctx.moveTo(-s * 0.62, 0); ctx.lineTo(-s * 1.25, -s * 0.5); ctx.lineTo(-s * 1.1, 0); ctx.lineTo(-s * 1.25, s * 0.5);
    ctx.closePath(); ctx.fillStyle = 'hsl(' + f.hue + ',50%,45%)'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.12, s * 0.13, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#12313a'; ctx.beginPath(); ctx.arc(s * 0.65, -s * 0.12, s * 0.07, 0, 6.2832); ctx.fill();
    ctx.restore();
  }
  function frame(){
    ctx.clearRect(0, 0, W, H);
    if(--wait <= 0 && fish.length < 2){ launch(); wait = 140 + Math.random() * 260; }
    for(var i = fish.length - 1; i >= 0; i--){
      var f = fish[i], t = ++f.k / f.dur;
      if(t >= 1){ splashes.push({x: f.x0 + f.dir * f.span, y: H - 6, k: 0}); fish.splice(i, 1); continue; }
      var x = f.x0 + f.dir * f.span * t, y = H + 10 - f.h * 4 * t * (1 - t);
      var dy = -f.h * 4 * (1 - 2 * t) / f.dur, dx = f.dir * f.span / f.dur;   // velocity -> nose follows the arc
      drawFish(f, x, y, Math.atan2(dy, Math.abs(dx)) * f.dir);
    }
    for(var j = splashes.length - 1; j >= 0; j--){      // splash: an opening ring and droplets
      var q = splashes[j]; q.k++;
      var a = 1 - q.k / 30;
      ctx.strokeStyle = 'rgba(10,124,134,' + (0.45 * a) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(q.x, q.y, 6 + q.k * 0.9, 2 + q.k * 0.25, 0, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = 'rgba(120,200,205,' + (0.7 * a) + ')';
      for(var d = 0; d < 5; d++){
        var dxp = (d - 2) * (2 + q.k * 0.35), dyp = -q.k * (1.6 - Math.abs(d - 2) * 0.35) + q.k * q.k * 0.05;
        ctx.beginPath(); ctx.arc(q.x + dxp, q.y + dyp, 1.5, 0, 6.2832); ctx.fill();
      }
      if(q.k > 30) splashes.splice(j, 1);
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; fish = []; splashes = []; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути рибок' : 'Увімкнути рибок';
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
