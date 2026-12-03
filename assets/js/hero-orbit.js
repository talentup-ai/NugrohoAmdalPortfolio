/* Homepage Scroll-Driven Transparent Orbit Hero (Ultra-HD Start -> Locked Center -> Lingers to Bottom) */
(function () {
  'use strict';
  if (window.__heroOrbitLoaded) return;
  window.__heroOrbitLoaded = true;

  function boot() {
    var layer = document.getElementById('amdalOrbitLayer');
    var wrap = document.getElementById('amdalOrbitWrap');
    var canvas = document.getElementById('amdalOrbitCanvas');
    var heroEl = document.getElementById('hero');
    var mobileWinEl = document.getElementById('mobileOrbitWindow');
    var credEl = document.getElementById('credibility-strip');
    var aboutEl = document.getElementById('about');
    var finalCtaEl = document.getElementById('kolaborasi');

    if (!layer || !wrap || !canvas || !heroEl) return;

    var ctx = canvas.getContext('2d', { alpha: true });
    var FRAME_COUNT = 88;
    var FRAME_DIR = 'assets/amdal-orbit-alpha/frame-';
    var CACHE_VER = '?v=4';

    var frames = new Array(FRAME_COUNT);
    var targetY = window.scrollY || 0;
    var currentY = targetY;
    var lastDrawnIndex = -1;
    var lastTransform = null;
    var lastOpacity = null;
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function pad3(n) {
      return n < 10 ? '00' + n : (n < 100 ? '0' + n : '' + n);
    }

    function frameUrl(idx) {
      return FRAME_DIR + pad3(idx + 1) + '.webp' + CACHE_VER;
    }

    function clamp01(v) {
      return v < 0 ? 0 : (v > 1 ? 1 : v);
    }

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function resizeCanvas() {
      var rect = wrap.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(rect.width * dpr));
      var h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawnIndex = -1;
      }
    }

    function drawFrame(idx) {
      var img = frames[idx];
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (var i = idx - 1; i >= 0; i--) {
          if (frames[i] && frames[i].complete && frames[i].naturalWidth > 0) {
            img = frames[i];
            break;
          }
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return;

      var cw = canvas.width;
      var ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      var scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      var dw = img.naturalWidth * scale;
      var dh = img.naturalHeight * scale;
      var dx = (cw - dw) * 0.5;
      var dy = ch - dh;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    function getScrollMetrics() {
      var vh = window.innerHeight || 800;
      var heroBottom = heroEl.offsetTop + heroEl.offsetHeight;
      var credTop = credEl ? credEl.offsetTop : heroBottom;
      // ScrollY where hero reaches exact center (entering 6-metrics strip)
      var centerLockY = Math.max(vh * 0.42, credTop - vh * 0.55);
      // Scroll span to complete the 88-frame orbit smoothly (Hero -> Credibility -> About)
      var aboutBottom = aboutEl ? (aboutEl.offsetTop + aboutEl.offsetHeight) : (heroBottom + vh * 1.6);
      var orbitEndY = Math.max(centerLockY + vh * 1.15, aboutBottom - vh * 0.3);
      // Linger final frame (frame-088) all the way down until the final speaking stage banner (#kolaborasi)
      var finalTop = finalCtaEl ? finalCtaEl.offsetTop : (document.documentElement.scrollHeight - vh);
      var fadeOutStartY = Math.max(orbitEndY, finalTop - vh * 0.85);
      var fadeOutEndY = Math.max(fadeOutStartY + vh * 0.5, finalTop - vh * 0.25);

      // Measure exact mobile portrait window top/bottom at scroll 0 so head sits cleanly below eyebrow pill
      var mobileStartTy = 0;
      if (mobileWinEl && window.innerWidth < 1024) {
        var winRect = mobileWinEl.getBoundingClientRect();
        var winBottomDoc = winRect.bottom + (window.scrollY || 0);
        // At ty=0, #amdalOrbitWrap bottom sits at vh; shift it so its bottom aligns with mobileOrbitWindow bottom (+10px for fade overlap)
        mobileStartTy = (winBottomDoc + 10) - vh;
      }

      return {
        vh: vh,
        centerLockY: centerLockY,
        orbitEndY: orbitEndY,
        fadeOutStartY: fadeOutStartY,
        fadeOutEndY: fadeOutEndY,
        mobileStartTy: mobileStartTy
      };
    }

    var metrics = getScrollMetrics();

    function updateVisuals(scrollPos) {
      var isDesktop = window.innerWidth >= 1024;
      var tx = 0;
      var ty = 0;
      var op = 1.0;

      if (isDesktop) {
        // Desktop: start right-of-center -> glide smoothly to dead-center by #credibility-strip -> stay centered
        var startRightOffset = Math.min(window.innerWidth * 0.21, 295);
        var xProgress = clamp01(scrollPos / metrics.centerLockY);
        tx = startRightOffset * (1 - easeOutCubic(xProgress));

        // Opacity: full clarity at Hero (1.0) -> subtle lingering companion (0.20) behind semi-transparent content
        var dimProgress = clamp01((scrollPos - metrics.centerLockY * 0.30) / (metrics.centerLockY * 0.80));
        op = 1.0 - (1.0 - 0.20) * easeOutCubic(dimProgress);
      } else {
        // Mobile: anchor Mas Amdal's portrait precisely inside #mobileOrbitWindow (below eyebrow pill, above headline),
        // then glide smoothly toward center behind content as user scrolls
        var mobScroll = clamp01(scrollPos / 240);
        var mobEased = easeOutCubic(mobScroll);
        var settledTy = -(metrics.vh * 0.14);
        ty = metrics.mobileStartTy + (settledTy - metrics.mobileStartTy) * mobEased;
        op = 1.0 - (1.0 - 0.16) * mobEased;
      }

      // Gently fade out only when entering the final real speaking stage banner (#kolaborasi)
      if (scrollPos > metrics.fadeOutStartY) {
        var fadeOut = clamp01((scrollPos - metrics.fadeOutStartY) / Math.max(1, metrics.fadeOutEndY - metrics.fadeOutStartY));
        op = op * (1 - fadeOut);
      }

      var roundedTx = Math.round(tx * 10) / 10;
      var roundedTy = Math.round(ty * 10) / 10;
      var roundedOp = Math.round(op * 1000) / 1000;
      var transformStr = 'translate3d(' + roundedTx + 'px, ' + roundedTy + 'px, 0)';

      if (transformStr !== lastTransform) {
        wrap.style.transform = transformStr;
        lastTransform = transformStr;
      }
      if (roundedOp !== lastOpacity) {
        layer.style.opacity = String(roundedOp);
        layer.style.visibility = roundedOp <= 0.005 ? 'hidden' : 'visible';
        lastOpacity = roundedOp;
      }

      if (roundedOp > 0.005) {
        var frameProgress = reducedMotion ? 0 : clamp01(scrollPos / metrics.orbitEndY);
        var idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(frameProgress * (FRAME_COUNT - 1))));
        if (idx !== lastDrawnIndex) {
          drawFrame(idx);
          lastDrawnIndex = idx;
        }
      }
    }

    function tick() {
      var diff = targetY - currentY;
      if (Math.abs(diff) > 0.25) {
        currentY += diff * 0.14;
      } else {
        currentY = targetY;
      }
      updateVisuals(currentY);
      requestAnimationFrame(tick);
    }

    function loadFrame(idx, highPriority) {
      var img = new Image();
      img.decoding = 'async';
      if (highPriority) img.fetchPriority = 'high';
      img.onload = function () {
        if (idx === 0 && lastDrawnIndex === -1) {
          drawFrame(0);
          lastDrawnIndex = 0;
        }
      };
      img.src = frameUrl(idx);
      frames[idx] = img;
    }

    resizeCanvas();
    loadFrame(0, true);
    updateVisuals(currentY);

    if (!reducedMotion) {
      var startPreload = function () {
        for (var i = 2; i < FRAME_COUNT; i += 2) loadFrame(i, false);
        for (var j = 1; j < FRAME_COUNT; j += 2) loadFrame(j, false);
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(startPreload, { timeout: 900 });
      } else {
        setTimeout(startPreload, 150);
      }
    }

    window.addEventListener('scroll', function () {
      targetY = window.scrollY || 0;
    }, { passive: true });

    window.addEventListener('resize', function () {
      resizeCanvas();
      metrics = getScrollMetrics();
      lastTransform = null;
      lastOpacity = null;
      targetY = window.scrollY || 0;
      currentY = targetY;
      updateVisuals(currentY);
      if (lastDrawnIndex >= 0) drawFrame(lastDrawnIndex);
    }, { passive: true });

    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
