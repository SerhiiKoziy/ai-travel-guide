/* Rising lava sparks for the Sicily guide (body.theme-sicily), like embers drifting up from Etna:
   now and then a few small glowing sparks rise from the bottom of the window, wobble, flicker and fade.
   At most 18 at once, paused when the tab is hidden; off by default with prefers-reduced-motion.
   The 🌋 button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-sicily')) return;
  var KEY = 'sparks-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'spark-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'spark-toggle'; btn.textContent = '🌋';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), sparks = [], W = 0, H = 0, dpr = 1, raf = 0, wait = 30;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(x0){
    sparks.push({x: x0 + (Math.random() - 0.5) * 60, y: H + 8, r: 1.4 + Math.random() * 2.2,
                 vy: 0.7 + Math.random() * 0.9, sway: 0.3 + Math.random() * 0.6, ph: Math.random() * 6.28,
                 life: 0, max: 260 + Math.random() * 260, hue: 18 + Math.random() * 28});
  }
  function frame(){
    ctx.clearRect(0, 0, W, H);
    if(--wait <= 0 && sparks.length < 18){
      var x0 = Math.random() * W, burst = 2 + Math.floor(Math.random() * 4);
      for(var b = 0; b < burst; b++) spawn(x0);
      wait = 70 + Math.random() * 160;
    }
    ctx.globalCompositeOperation = 'lighter';
    for(var i = sparks.length - 1; i >= 0; i--){
      var p = sparks[i]; p.life++;
      p.y -= p.vy; p.x += Math.sin(p.ph + p.life * 0.05) * p.sway; p.vy *= 0.998;
      var t = p.life / p.max;
      if(t >= 1 || p.y < -10){ sparks.splice(i, 1); continue; }
      var a = (t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9) * (0.7 + 0.3 * Math.sin(p.life * 0.4));   // fade in, flicker, fade out
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, 'hsla(' + (p.hue + 20) + ',100%,75%,' + a + ')');
      g.addColorStop(0.35, 'hsla(' + p.hue + ',100%,55%,' + a * 0.6 + ')');
      g.addColorStop(1, 'hsla(' + p.hue + ',100%,45%,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.2832); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; sparks = []; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути іскри' : 'Увімкнути іскри';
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
