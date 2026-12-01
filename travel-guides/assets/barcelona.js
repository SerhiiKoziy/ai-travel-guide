/* Drifting trencadís shards for the Barcelona guide (body.theme-barcelona), like broken tiles from
   Gaudí's mosaics: now and then a few small glossy shards in Catalan red, blue, ochre and green drift
   down the window, tumbling and catching the light. At most 14 at once, paused when the tab is hidden;
   off by default with prefers-reduced-motion. The 🦎 button toggles them and remembers it. */
(function(){
  if(!document.body.classList.contains('theme-barcelona')) return;
  var KEY = 'shards-on', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = !reduce;
  try{ var s = localStorage.getItem(KEY); if(s !== null) on = s === '1'; }catch(e){}
  var cv = document.createElement('canvas'); cv.className = 'shard-canvas'; cv.setAttribute('aria-hidden', 'true');
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'shard-toggle'; btn.textContent = '🦎';
  document.body.appendChild(cv); document.body.appendChild(btn);
  var ctx = cv.getContext('2d'), shards = [], W = 0, H = 0, dpr = 1, raf = 0, wait = 40;
  var COLORS = ['#c92a2a', '#1864ab', '#e8890c', '#2b8a3e', '#d19a1d', '#4dabf7', '#f8f0e3'];
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(){
    var n = 3 + Math.floor(Math.random() * 6), pts = [];          // irregular polygon = a broken tile
    for(var i = 0; i < n; i++){
      var a = i / n * 6.2832 + Math.random() * 0.6, r = 0.55 + Math.random() * 0.45;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    shards.push({x: Math.random() * W, y: -20, s: 6 + Math.random() * 7, pts: pts,
                 vy: 0.6 + Math.random() * 0.7, sway: 0.4 + Math.random() * 0.8, ph: Math.random() * 6.28,
                 rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.06, flip: Math.random() * 6.28,
                 c: COLORS[Math.floor(Math.random() * COLORS.length)], k: 0});
  }
  function frame(){
    ctx.clearRect(0, 0, W, H);
    if(--wait <= 0 && shards.length < 14){
      var burst = 1 + Math.floor(Math.random() * 3);
      for(var b = 0; b < burst; b++) spawn();
      wait = 60 + Math.random() * 160;
    }
    for(var i = shards.length - 1; i >= 0; i--){
      var p = shards[i]; p.k++;
      p.y += p.vy; p.x += Math.sin(p.ph + p.k * 0.02) * p.sway; p.rot += p.vr; p.flip += 0.04;
      if(p.y > H + 20){ shards.splice(i, 1); continue; }
      var sx = Math.cos(p.flip);                                       // tumbling: squash on one axis
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.s * (0.25 + 0.75 * Math.abs(sx)), p.s);
      ctx.beginPath(); ctx.moveTo(p.pts[0][0], p.pts[0][1]);
      for(var j = 1; j < p.pts.length; j++) ctx.lineTo(p.pts[j][0], p.pts[j][1]);
      ctx.closePath();
      ctx.globalAlpha = 0.75; ctx.fillStyle = p.c; ctx.fill();
      ctx.globalAlpha = 0.9; ctx.lineWidth = 0.18; ctx.strokeStyle = '#fffaf2'; ctx.stroke();
      if(sx > 0.6){                                                    // glaze glint
        ctx.globalAlpha = 0.55 * (sx - 0.6) / 0.4; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(-0.2, -0.25, 0.18, 0, 6.2832); ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  function start(){ if(!raf && on && !document.hidden){ resize(); raf = requestAnimationFrame(frame); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; shards = []; ctx.clearRect(0, 0, W, H); }
  function render(){
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Вимкнути мозаїку' : 'Увімкнути мозаїку';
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
