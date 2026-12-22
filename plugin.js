/* Snowfall Plugin
/* Author: Warren Woodhouse - github.com/warrenwoodhouse
/* Documentation URL: warrenwoodhouse.github.io/snowfall
*/
  var sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  (function () {
    var sctx = sprite.getContext('2d');
    var g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
  })();

  function flakeCount() {
    if (opts.count) return Math.max(0, Math.round(opts.count));
    // Roughly one flake per 14,000 px of screen, kept gentle on phones.
    var byArea = Math.round((window.innerWidth * window.innerHeight) / 14000);
    return Math.max(35, Math.min(140, byArea));
  }

  function makeFlake(anywhere) {
    /* Depth: most flakes are small and far away, a few are big, soft and
       close — that mix is what makes it look like the screenshot rather
       than a blizzard of identical dots. */
    var depth = Math.pow(Math.random(), 1.8);          // 0 far .. 1 near
    var r = 1 + depth * (opts.maxSize - 1);
    return {
      x: Math.random() * window.innerWidth,
      y: anywhere ? Math.random() * window.innerHeight : -r * 2,
      r: r,
      fall: (18 + depth * 55) * (0.7 + Math.random() * 0.6), // px/sec
      sway: 6 + Math.random() * 18,                          // px
      swaySpeed: 0.4 + Math.random() * 0.9,                  // rad/sec
      phase: Math.random() * Math.PI * 2,
      alpha: (0.25 + depth * 0.75) * opts.opacity
    };
  }

  function buildFlakes() {
    flakes = [];
    var n = flakeCount();
    for (var i = 0; i < n; i++) flakes.push(makeFlake(true));
  }

  function resize() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Keep existing flakes (scaled into the new size) instead of
    // restarting the whole snowfall on every phone rotate / URL-bar shift.
    for (var i = 0; i < flakes.length; i++) {
      if (flakes[i].x > window.innerWidth) flakes[i].x = Math.random() * window.innerWidth;
      if (flakes[i].y > window.innerHeight) flakes[i].y = Math.random() * window.innerHeight;
    }
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }

  function tick(now) {
    if (!canvas) return;
    // Delta time, clamped: same fall speed on 60Hz and 120Hz screens,
    // and no huge jump after the tab was in the background.
    var dt = Math.min((now - lastTime) / 1000, 0.05) || 0.016;
    lastTime = now;
    var w = window.innerWidth, h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.phase += f.swaySpeed * dt;
      f.y += f.fall * opts.speed * dt;
      f.x += (Math.cos(f.phase) * f.sway + opts.wind * 10) * dt;
      if (f.y - f.r > h) { flakes[i] = f = makeFlake(false); }
      if (f.x - f.r > w) f.x = -f.r;
      else if (f.x + f.r < 0) f.x = w + f.r;
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(sprite, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  }

  function start(newOpts) {
    if (newOpts) {
      for (var key in newOpts) {
        if (Object.prototype.hasOwnProperty.call(opts, key)) opts[key] = newOpts[key];
      }
    }
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'snowfall-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText =
        'position:fixed;inset:0;width:100%;height:100%;' +
        'pointer-events:none;z-index:' + opts.zIndex + ';';
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');
      resize();
      if (!listening) {
        window.addEventListener('resize', onResize);
        listening = true;
      }
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (newOpts) {
      canvas.style.zIndex = opts.zIndex; // live reconfigure, no restart needed
    }
    if (newOpts || !flakes.length) buildFlakes();
    return true;
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if (canvas) canvas.remove();
    canvas = null;
    ctx = null;
    flakes = [];
  }

  window.Snowfall = {
    start: start,
    stop: stop,
    toggle: function () { canvas ? stop() : start(); },
    isRunning: function () { return !!canvas; }
  };

  function autoStart() {
    if (data.auto === 'false') return;
    if (data.months) {
      var month = new Date().getMonth() + 1;
      var allowed = data.months.split(',').map(function (m) { return parseInt(m, 10); });
      if (allowed.indexOf(month) === -1) return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoStart);
  } else {
    autoStart();
  }
})();
