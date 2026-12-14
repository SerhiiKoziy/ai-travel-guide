/* Falling snow for the Andorra guide (body.theme-andorra): soft flakes drift down the window, and now and then
   a little trail of husky paw prints tumbles past. At most 60 flakes and 2 paws at once, paused when the tab is
   hidden; off by default with prefers-reduced-motion. The ❄️ button toggles it and remembers the choice. */
(function(){
  if(!document.body.classList.contains('theme-andorra')) return;
  var KEY = 'asnow-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'asnow-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'asnow-toggle'; btn.textContent = '❄️';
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
    hearts.push({x: 40 + Math.random() * (W - 80), y: -24, s: 9 + Math.random() * 4, vy: 0.8 + Math.random() * 0.4,
                 ph: Math.random() * 6.28, rot: (Math.random() - 0.5) * 0.6, vr: (Math.random() - 0.5) * 0.02, k: 0});
  }
  function drawHeart(h){   // a paw print: pad + 4 toes
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot); ctx.scale(h.s / 10, h.s / 10);
    ctx.globalAlpha = 0.8; ctx.fillStyle = '#3b4a63';
    ctx.beginPath(); ctx.ellipse(0, 3, 4.2, 3.4, 0, 0, 6.2832); ctx.fill();
    [[-5,-2.4],[-1.8,-5.4],[1.8,-5.4],[5,-2.4]].forEach(function(t){
      ctx.beginPath(); ctx.ellipse(t[0], t[1], 1.6, 2.1, 0, 0, 6.2832); ctx.fill(); });
    ctx.restore();
  }
  function frame(){
    ctx.clearRect(0, 0, W, H);
    var target = Math.min(60, Math.round(W * H / 22000));
    while(flakes.length < target) flakes.push(flake(flakes.length > target / 2));
    if(--wait <= 0 && hearts.length < 2){ heart(); wait = 500 + Math.random() * 700; }
    ctx.fillStyle = '#ffffff';
    for(var i = 0; i < flakes.length; i++){
      var f = flakes[i];
      f.y += f.vy; f.ph += 0.012; f.x += Math.sin(f.ph) * f.sway * 0.5;
      if(f.y > H + 6){ flakes[i] = flake(true); continue; }
      ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
    for(var j = hearts.length - 1; j >= 0; j--){
      var h = hearts[j]; h.k++;
      h.y += h.vy; h.x += Math.sin(h.ph + h.k * 0.02) * 0.5; h.rot += h.vr;
      if(h.y > H + 30){ hearts.splice(j, 1); continue; }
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
