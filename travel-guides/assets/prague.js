/* Giant soap bubbles for the Prague guide (body.theme-prague), like the buskers on Charles Bridge:
   a few big iridescent bubbles drifting up and sideways, wobbling, and popping at the end of their life.
   ~1 bubble per 140 000 px² (max 7), paused when the tab is hidden; off by default with
   prefers-reduced-motion. The 🫧 button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-prague')) return;
  var KEY = 'soap-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'soap-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'soap-toggle'; btn.textContent = '🫧';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), bubbles = [], pops = [], W = 0, H = 0, dpr = 1, raf = 0, t = 0;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(2, Math.min(7, Math.round(W * H / 140000)));
    while(bubbles.length < n) bubbles.push(make(true));
    bubbles.length = n;
  }
  function make(any){
    var r = 16 + Math.random() * 34;
    return {x: Math.random() * W, y: any ? H * (0.3 + Math.random() * 0.7) : H + r + 10, r: r,
            vx: (Math.random() - 0.5) * 0.5, vy: -(0.25 + Math.random() * 0.35), p: Math.random() * 6.28,
            life: 0, max: 900 + Math.random() * 1400, hue: Math.random() * 360};
  }
  function drawBubble(b){
    var w = 1 + Math.sin(t * 0.05 + b.p) * 0.06, fade = Math.min(1, b.life / 60);
    ctx.save(); ctx.translate(b.x, b.y); ctx.scale(w, 2 - w); ctx.globalAlpha = 0.9 * fade;
    var g = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, b.r * 0.1, 0, 0, b.r);
    g.addColorStop(0, 'rgba(255,255,255,0.02)');
    g.addColorStop(0.75, 'hsla(' + ((b.hue + t * 0.6) % 360) + ',90%,70%,0.10)');
    g.addColorStop(0.93, 'hsla(' + ((b.hue + 120 + t * 0.6) % 360) + ',90%,65%,0.32)');
    g.addColorStop(1, 'hsla(' + ((b.hue + 240 + t * 0.6) % 360) + ',90%,60%,0.05)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';            // window highlight
    ctx.beginPath(); ctx.ellipse(-b.r * 0.38, -b.r * 0.42, b.r * 0.16, b.r * 0.09, -0.7, 0, 6.2832); ctx.fill();
    ctx.restore();
  }
  function frame(){
    t += 1; ctx.clearRect(0, 0, W, H);
    for(var i = 0; i < bubbles.length; i++){
      var b = bubbles[i]; b.life++;
      b.x += b.vx + Math.sin(t * 0.012 + b.p) * 0.35; b.y += b.vy;
      if(b.life > b.max || b.y < -b.r * 2){
        if(b.y > 0) pops.push({x: b.x, y: b.y, r: b.r, k: 0});
        bubbles[i] = make(false); continue;
      }
      drawBubble(b);
    }
    for(var j = pops.length - 1; j >= 0; j--){           // a pop: a ring of tiny droplets
      var q = pops[j]; q.k++;
      ctx.fillStyle = 'rgba(160,190,230,' + (0.6 * (1 - q.k / 22)) + ')';
      for(var a = 0; a < 8; a++){
        var ang = a * 0.785, d = q.r * (0.8 + q.k * 0.06);
        ctx.beginPath(); ctx.arc(q.x + Math.cos(ang) * d, q.y + Math.sin(ang) * d, 1.4, 0, 6.2832); ctx.fill();
      }
      if(q.k > 22) pops.splice(j, 1);
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути мильні бульбашки' : 'Увімкнути мильні бульбашки';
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
