/* Snow and steam for the winter Pyrenees + spa guide (body.theme-thermal): soft flakes drift down the window and
   now and then a warm steam puff rises from the bottom edge and fades. At most 60 flakes and 3 puffs at once,
   paused when the tab is hidden; off by default with prefers-reduced-motion. The ❄️ button toggles it. */
(function(){
  if(!document.body.classList.contains('theme-thermal')) return;
  var KEY = 'tsnow-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'tsnow-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tsnow-toggle'; btn.textContent = '❄️';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), flakes = [], hearts = [], W = 0, H = 0, dpr = 1, raf = 0, wait = 400;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function flake(top){
    var r = 0.8 + Math.random() * 2.6;
    return {x: Math.random() * W, y: top ? -10 : Math.random() * H, r: r, vy: 0.25 + r * 0.22,
            sway: 0.3 + Math.random() * 0.7, ph: Math.random() * 6.28, a: 0.45 + Math.random() * 0.45};
  }
  function heart(){
    hearts.push({x: 30 + Math.random() * (W - 60), y: H + 30, s: 18 + Math.random() * 16, vy: 0.35 + Math.random() * 0.25,
                 ph: Math.random() * 6.28, k: 0});
  }
  function drawHeart(h){   // a soft steam puff that grows and fades as it rises
    var life = Math.min(1, h.k / 420), r = h.s * (1 + life * 1.6);
    var g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, r);
    g.addColorStop(0, 'rgba(255,236,220,' + (0.28 * (1 - life)) + ')'); g.addColorStop(1, 'rgba(255,236,220,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, 6.2832); ctx.fill();
  }
  function frame(){
    ctx.clearRect(0, 0, W, H);
    var target = Math.min(60, Math.round(W * H / 22000));
    while(flakes.length < target) flakes.push(flake(flakes.length > target / 2));
    if(--wait <= 0 && hearts.length < 3){ heart(); wait = 260 + Math.random() * 400; }
    ctx.fillStyle = '#ffffff';
    for(var i = 0; i < flakes.length; i++){
      var f = flakes[i];
      f.y += f.vy; f.ph += 0.012; f.x += Math.sin(f.ph) * f.sway * 0.5;
      if(f.y > H + 6){ flakes[i] = flake(true); continue; }
      ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
    for(var j = hearts.length - 1; j >= 0; j--){
      var h = hearts[j]; h.k++;
      h.y -= h.vy; h.x += Math.sin(h.ph + h.k * 0.015) * 0.4;
      if(h.k > 420){ hearts.splice(j, 1); continue; }
      drawHeart(h);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; flakes = []; hearts = []; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути сніг' : 'Увімкнути сніг';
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
