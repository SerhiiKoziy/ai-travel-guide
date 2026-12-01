/* Scuba diver and bubbles for the Capri guide (body.theme-capri): now and then a small diver silhouette
   swims across the bottom of the window, fins kicking, and breathes out clusters of air bubbles that
   wobble up and fade; between divers a few stray bubbles still rise. At most one diver at a time,
   paused when the tab is hidden; off by default with prefers-reduced-motion. The 🤿 button toggles
   it and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-capri')) return;
  var KEY = 'bubbles-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'bubble-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'bubble-toggle'; btn.textContent = '🤿';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), diver = null, bubbles = [], W = 0, H = 0, dpr = 1, raf = 0, wait = 90, t = 0;
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function bubble(x, y, r){
    bubbles.push({x: x, y: y, r: r, vy: 0.5 + r * 0.12, ph: Math.random() * 6.28, life: 0, max: 160 + Math.random() * 120});
  }
  function launch(){
    var dir = Math.random() < 0.5 ? 1 : -1;
    diver = {dir: dir, x: dir > 0 ? -60 : W + 60, y: H - 34 - Math.random() * 40, v: 0.55 + Math.random() * 0.3, k: 0,
             next: 40, s: 0.9 + Math.random() * 0.3};
  }
  function drawDiver(d){
    var kick = Math.sin(d.k * 0.18) * 0.35;
    ctx.save(); ctx.translate(d.x, d.y + Math.sin(d.k * 0.03) * 3); ctx.scale(d.dir * d.s, d.s);
    ctx.fillStyle = 'rgba(16,40,80,.55)'; ctx.strokeStyle = 'rgba(16,40,80,.55)'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 5.5, 0, 0, 6.2832); ctx.fill();          // body
    ctx.beginPath(); ctx.arc(21, -2, 5, 0, 6.2832); ctx.fill();                       // head
    ctx.fillStyle = 'rgba(242,194,48,.85)';                                          // yellow tank
    ctx.beginPath(); ctx.ellipse(-2, -6.5, 11, 3.2, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(120,200,255,.9)'; ctx.fillRect(23, -4.5, 3.5, 3);           // mask glass
    ctx.lineWidth = 3;                                                               // arm forward
    ctx.beginPath(); ctx.moveTo(12, 2); ctx.lineTo(26, 6); ctx.stroke();
    ctx.lineWidth = 3.2;                                                             // legs + fins kicking
    for(var i = 0; i < 2; i++){
      var a = (i ? kick : -kick);
      ctx.save(); ctx.translate(-16, 1); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(21,87,176,.7)';
      ctx.beginPath(); ctx.moveTo(-14, -1.5); ctx.lineTo(-26, -5); ctx.lineTo(-26, 4); ctx.lineTo(-14, 1.5); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function frame(){
    t++;
    ctx.clearRect(0, 0, W, H);
    if(!diver && --wait <= 0) launch();
    if(diver){
      diver.k++; diver.x += diver.dir * diver.v;
      if(--diver.next <= 0){                                       // exhale: a cluster from the regulator
        var hx = diver.x + diver.dir * 22 * diver.s, hy = diver.y - 6;
        for(var n = 0; n < 4 + Math.random() * 4; n++) bubble(hx + (Math.random() - 0.5) * 6, hy - n * 5, 1.5 + Math.random() * 3.5);
        diver.next = 70 + Math.random() * 40;
      }
      drawDiver(diver);
      if(diver.x < -80 || diver.x > W + 80){ diver = null; wait = 400 + Math.random() * 500; }
    } else if(t % 50 === 0){
      bubble(W * Math.random(), H + 6, 1.5 + Math.random() * 3);   // stray bubbles between divers
    }
    for(var j = bubbles.length - 1; j >= 0; j--){
      var b = bubbles[j]; b.life++;
      b.y -= b.vy; b.x += Math.sin(b.ph + b.life * 0.08) * 0.35;
      var a = Math.min(1, b.life / 10) * (1 - b.life / b.max);
      if(a <= 0 || b.y < -10){ bubbles.splice(j, 1); continue; }
      ctx.strokeStyle = 'rgba(21,87,176,' + (0.5 * a) + ')'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * a) + ')';
      ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, 6.2832); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; diver = null; bubbles = []; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути дайвера й бульбашки' : 'Увімкнути дайвера й бульбашки';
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
