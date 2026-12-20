/* Play-X Studio · Genre Atlas Canvas2D Renderer (960x540, 16:9, 8s loop)
 * Global contract: window.PX_GENRE_DRAW(ctx, id, t)
 * Pure stateless drawing: no RAF, no timers, no DOM, no text, no external IP.
 */
(function (global) {
  'use strict';

  var W = 960;
  var H = 540;
  var LOOP = 8;
  var TAU = Math.PI * 2;

  /* ------------------------------------------------------------------ *
   * Shared deterministic math & drawing helpers
   * ------------------------------------------------------------------ */
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeOutCubic(t) {
    var u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  function easeInOutCubic(t) {
    var u = clamp(t, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function easeOutBack(t) {
    var u = clamp(t, 0, 1) - 1;
    var c = 1.70158;
    return 1 + (c + 1) * u * u * u + c * u * u;
  }

  function hash(n) {
    var s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawGlow(ctx, x, y, r, inner, mid, outer) {
    if (r <= 0.5) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, inner);
    if (mid) g.addColorStop(0.42, mid);
    g.addColorStop(1, outer || 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function drawVignette(ctx, alpha) {
    var g = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.36, W * 0.5, H * 0.5, W * 0.66);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(3,6,14,' + (alpha == null ? 0.52 : alpha) + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawPipBar(ctx, x, y, count, filled, w, h, gap, fillCol, emptyCol) {
    var total = count * w + (count - 1) * gap;
    var sx = x - total * 0.5;
    for (var i = 0; i < count; i++) {
      ctx.fillStyle = i < filled ? fillCol : emptyCol;
      roundRect(ctx, sx + i * (w + gap), y, w, h, 1.5);
      ctx.fill();
    }
  }

  function polygon(ctx, cx, cy, r, sides, rot) {
    ctx.beginPath();
    for (var i = 0; i < sides; i++) {
      var a = rot + (i / sides) * TAU;
      var px = cx + Math.cos(a) * r;
      var py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawStarfield(ctx, t, count, speedX, speedY, seed) {
    for (var i = 0; i < count; i++) {
      var depth = 0.25 + hash(i * 3.1 + seed) * 0.75;
      var bx = hash(i * 7.3 + seed) * W;
      var by = hash(i * 11.7 + seed) * H;
      var x = ((bx + speedX * depth * t) % W + W) % W;
      var y = ((by + speedY * depth * t) % H + H) % H;
      var tw = 0.45 + 0.55 * Math.sin(TAU * ((t / LOOP) * (1 + (i % 3)) + hash(i * 17.1 + seed)));
      var rad = (0.6 + depth * 1.4) * (0.7 + tw * 0.3);
      ctx.fillStyle = i % 7 === 0
        ? 'rgba(147,210,255,' + (0.28 + 0.55 * tw * depth).toFixed(3) + ')'
        : i % 11 === 0
          ? 'rgba(255,216,170,' + (0.24 + 0.48 * tw * depth).toFixed(3) + ')'
          : 'rgba(226,238,255,' + (0.2 + 0.5 * tw * depth).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, TAU);
      ctx.fill();
    }
  }

  /* ------------------------------------------------------------------ *
   * 1. PLATFORMER — Nocturne Spire (Parallax ruins, gravity arcs,
   *    coyote-time spark, moving lift, spring pad, air dash, wall slide)
   * ------------------------------------------------------------------ */
  function samplePlatformerHero(t) {
    // Seamless 8s parkour loop. At t=0 & t=8: apex of chasm leap at (328, 224), vx>0, vy=0
    var x = 328, y = 224, vx = 180, vy = 0, facing = 1, state = 'jump', squashX = 1, squashY = 1;
    var u;
    if (t < 0.55) {
      // Descending second half of chasm jump onto central bridge (328,224) -> (442,336)
      u = t / 0.55;
      x = lerp(328, 442, u);
      y = 224 + 112 * u * u;
      vx = (442 - 328) / 0.55;
      vy = (2 * 112 * u) / 0.55;
      facing = 1;
      state = 'fall';
      if (u > 0.88) {
        var lu = (u - 0.88) / 0.12;
        squashX = 1 + 0.22 * lu;
        squashY = 1 - 0.18 * lu;
      }
    } else if (t < 1.35) {
      // Run across central carved bridge to cyan spring pad (442,336) -> (576,336)
      u = (t - 0.55) / 0.80;
      x = lerp(442, 576, u);
      y = 336;
      vx = (576 - 442) / 0.80;
      vy = 0;
      facing = 1;
      state = 'run';
      if (u < 0.18) {
        var r1 = 1 - u / 0.18;
        squashX = 1 + 0.22 * r1;
        squashY = 1 - 0.18 * r1;
      }
    } else if (t < 2.20) {
      // Spring-pad high launch parabola (576,336) -> apex (662,134) -> balcony (740,214)
      u = (t - 1.35) / 0.85;
      x = lerp(576, 740, u);
      // Parabola y(0)=336, y(1)=214, apex well above 145
      y = 336 * (1 - u) + 214 * u - 4 * 140 * u * (1 - u);
      vx = (740 - 576) / 0.85;
      vy = (-122 - 560 * (1 - 2 * u)) / 0.85;
      facing = 1;
      state = vy < 0 ? 'spring' : 'fall';
      if (u < 0.15) {
        squashX = 0.82;
        squashY = 1.24;
      }
    } else if (t < 3.05) {
      // Balcony run to beacon altar (740->818) then crisp turn (818->748)
      u = (t - 2.20) / 0.85;
      if (u < 0.52) {
        var a = easeOutCubic(u / 0.52);
        x = lerp(740, 818, a);
        facing = 1;
        vx = 140 * (1 - a);
      } else {
        var b = easeInOutCubic((u - 0.52) / 0.48);
        x = lerp(818, 748, b);
        facing = -1;
        vx = -150;
      }
      y = 214;
      vy = 0;
      state = 'run';
      if (u < 0.12) {
        squashX = 1.18;
        squashY = 0.85;
      }
    } else if (t < 3.80) {
      // Jump left onto moving brass platform (748,214) -> (586,184)
      u = (t - 3.05) / 0.75;
      x = lerp(748, 586, u);
      y = 214 * (1 - u) + 184 * u - 4 * 62 * u * (1 - u);
      vx = (586 - 748) / 0.75;
      vy = (-30 - 248 * (1 - 2 * u)) / 0.75;
      facing = -1;
      state = 'jump';
    } else if (t < 4.75) {
      // Ride moving lift smoothly left (586,184) -> (440,184)
      u = (t - 3.80) / 0.95;
      var m = easeInOutCubic(u);
      x = lerp(586, 440, m);
      y = 184;
      vx = -150 * Math.sin(u * Math.PI);
      vy = 0;
      facing = -1;
      state = 'idle';
    } else if (t < 5.65) {
      // Mid-air cyan dash left across upper chasm (440,184) -> monolith wall (186,238)
      u = (t - 4.75) / 0.90;
      x = lerp(440, 186, easeOutCubic(u));
      if (u < 0.35) {
        var d1 = u / 0.35;
        y = 184 - 38 * Math.sin(d1 * Math.PI * 0.5);
        state = 'jump';
      } else if (u < 0.78) {
        // Horizontal air-dash lock!
        y = 146 + (u - 0.35) * 28;
        state = 'dash';
        squashX = 1.28;
        squashY = 0.78;
      } else {
        var d2 = (u - 0.78) / 0.22;
        y = lerp(158, 238, d2 * d2);
        state = 'fall';
      }
      vx = -290;
      vy = 30;
      facing = -1;
    } else if (t < 6.40) {
      // Wall slide down left monolith (186,238) -> (186,336) then drop onto left runway (122,366)
      u = (t - 5.65) / 0.75;
      if (u < 0.62) {
        var w1 = u / 0.62;
        x = 186;
        y = lerp(238, 326, w1);
        vx = 0;
        vy = 140;
        facing = 1;
        state = 'wall';
      } else {
        var w2 = (u - 0.62) / 0.38;
        x = lerp(186, 122, w2);
        y = lerp(326, 366, w2 * w2) - 22 * Math.sin(w2 * Math.PI);
        vx = -160;
        vy = 90;
        facing = -1;
        state = 'fall';
      }
    } else if (t < 7.35) {
      // Sprint right along left stone runway (122 -> 244, 366), stepping slightly past edge (coyote time!)
      u = (t - 6.40) / 0.95;
      x = lerp(122, 246, easeInOutCubic(u * 0.25) * 0.15 + u * 0.85);
      y = 366;
      vx = 180;
      vy = 0;
      facing = 1;
      state = 'run';
      if (u < 0.12) {
        squashX = 1.18;
        squashY = 0.84;
      }
    } else {
      // First half of iconic chasm jump (coyote launch!) (246,366) -> apex (328,224) at t=8.0
      u = (t - 7.35) / 0.65;
      x = lerp(246, 328, u);
      var inv = 1 - u;
      y = 224 + 142 * inv * inv;
      vx = (328 - 246) / 0.65;
      vy = (-2 * 142 * inv) / 0.65;
      facing = 1;
      state = 'jump';
      if (u < 0.20) {
        squashX = 0.84;
        squashY = 1.22;
      }
    }
    return { x: x, y: y, vx: vx, vy: vy, facing: facing, state: state, sx: squashX, sy: squashY };
  }

  function drawStonePlatform(ctx, x, y, w, h, hasMoss) {
    ctx.save();
    // Main basalt block
    var g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#334663');
    g.addColorStop(0.28, '#1E2C42');
    g.addColorStop(1, '#101827');
    roundRect(ctx, x, y, w, h, 4);
    ctx.fillStyle = g;
    ctx.fill();

    // Rim highlight on top edge
    var topG = ctx.createLinearGradient(x, y, x + w, y);
    topG.addColorStop(0, 'rgba(148,197,255,0.22)');
    topG.addColorStop(0.5, 'rgba(255,205,152,0.52)');
    topG.addColorStop(1, 'rgba(148,197,255,0.22)');
    ctx.fillStyle = topG;
    ctx.fillRect(x + 2, y, w - 4, 3);

    // Chiseled stone block seams
    ctx.strokeStyle = 'rgba(8,13,24,0.55)';
    ctx.lineWidth = 1.2;
    for (var sx = x + 36; sx < x + w - 16; sx += 44) {
      ctx.beginPath();
      ctx.moveTo(sx, y + 3);
      ctx.lineTo(sx, y + Math.min(h - 4, 24));
      ctx.stroke();
    }
    if (h > 28) {
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 24);
      ctx.lineTo(x + w - 4, y + 24);
      ctx.stroke();
    }

    // Subtle stone trim & architectural arch corbels on tall cliff blocks
    if (h > 80) {
      ctx.strokeStyle = 'rgba(148,184,225,0.10)';
      ctx.lineWidth = 1.2;
      for (var by = y + 54; by < y + h - 22; by += 42) {
        ctx.beginPath();
        ctx.moveTo(x + 12, by);
        ctx.lineTo(x + w - 12, by);
        ctx.stroke();
      }
      // Hanging warm sconce lantern detail on platform facade
      var lx = x + w * 0.5, ly = y + 48;
      drawGlow(ctx, lx, ly, 24, 'rgba(255,196,120,0.22)', 'rgba(255,150,80,0.05)', 'rgba(0,0,0,0)');
      ctx.fillStyle = '#FCD38D';
      ctx.beginPath(); ctx.arc(lx, ly, 2.8, 0, TAU); ctx.fill();
    }

    // Subtle weathered foliage / lichen rim
    if (hasMoss) {
      ctx.fillStyle = 'rgba(45,112,102,0.55)';
      for (var mx = x + 10; mx < x + w - 14; mx += 28) {
        var mw = 12 + (mx % 9);
        ctx.beginPath();
        ctx.ellipse(mx + mw * 0.5, y + 3, mw * 0.55, 2.5, 0, 0, Math.PI);
        ctx.fill();
      }
    }

    ctx.strokeStyle = 'rgba(186,214,255,0.14)';
    ctx.lineWidth = 1;
    roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 4);
    ctx.stroke();
    ctx.restore();
  }

  function drawAcrobat(ctx, hero, t, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.translate(hero.x, hero.y);

    // Flowing multi-segment crimson scarf (trailing opposite motion)
    var trailX = -hero.facing * 22 - clamp(hero.vx * 0.08, -22, 22);
    var trailY = -24 - clamp(hero.vy * 0.04, -14, 16);
    var wave1 = Math.sin(t * 10) * 4;
    var wave2 = Math.cos(t * 10 - 1.1) * 6;
    ctx.beginPath();
    ctx.moveTo(hero.facing * 2, -28);
    ctx.quadraticCurveTo(trailX * 0.55, trailY + wave1, trailX * 1.15, trailY + 4 + wave2);
    ctx.lineTo(trailX * 1.05, trailY + 11 + wave2);
    ctx.quadraticCurveTo(trailX * 0.45, trailY + 6 + wave1, -hero.facing * 2, -22);
    ctx.closePath();
    var sg = ctx.createLinearGradient(0, -28, trailX * 1.2, trailY + 8);
    sg.addColorStop(0, '#F9735B');
    sg.addColorStop(1, '#B8333B');
    ctx.fillStyle = sg;
    ctx.fill();

    // Apply squash & stretch anchored at feet (0, 0), scaled slightly up for crisp readability
    ctx.scale(hero.sx * 1.26, hero.sy * 1.26);

    // Legs (articulated stride or aerial tuck)
    var stride = hero.state === 'run' ? Math.sin(t * 18) : (hero.state === 'jump' || hero.state === 'spring' ? 0.65 : hero.state === 'dash' ? 0.9 : 0.15);
    ctx.strokeStyle = '#DCE8FA';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Back leg
    ctx.beginPath();
    ctx.moveTo(-hero.facing * 2, -16);
    ctx.lineTo(-hero.facing * (4 + stride * 7), -8);
    ctx.lineTo(-hero.facing * (2 + stride * 12), -2);
    ctx.stroke();
    // Front leg
    ctx.strokeStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(hero.facing * 2, -16);
    ctx.lineTo(hero.facing * (5 + stride * 8), -9);
    ctx.lineTo(hero.facing * (3 + stride * 11), -1.5);
    ctx.stroke();

    // Cloaked torso (adult slender silhouette)
    ctx.beginPath();
    ctx.moveTo(-hero.facing * 7, -14);
    ctx.lineTo(hero.facing * 7, -14);
    ctx.lineTo(hero.facing * 5, -31);
    ctx.lineTo(-hero.facing * 6, -30);
    ctx.closePath();
    var cg = ctx.createLinearGradient(-8, -32, 8, -14);
    cg.addColorStop(0, '#E2EBF8');
    cg.addColorStop(0.55, '#6B82A8');
    cg.addColorStop(1, '#263652');
    ctx.fillStyle = cg;
    ctx.fill();

    // Hooded head + rim highlight
    ctx.beginPath();
    ctx.arc(hero.facing * 1.5, -37, 6.2, 0, TAU);
    ctx.fillStyle = '#19263D';
    ctx.fill();
    ctx.strokeStyle = '#F6C28B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(hero.facing * 1.5, -37, 6.2, -1.2, 0.9);
    ctx.stroke();

    // Glowing cyan eye/visor glint
    ctx.fillStyle = '#7CE8FF';
    ctx.beginPath();
    ctx.arc(hero.facing * 4.5, -37.2, 1.5, 0, TAU);
    ctx.fill();

    // Crimson neck collar
    ctx.fillStyle = '#F9735B';
    roundRect(ctx, -5, -31.5, 11, 3.6, 1.5);
    ctx.fill();

    ctx.restore();
  }

  function drawPlatformer(ctx, t) {
    var p = t / LOOP;
    var hero = samplePlatformerHero(t);
    var camX = (hero.x - W * 0.5) * 0.06;
    var camY = (hero.y - H * 0.5) * 0.03;

    // 1. Atmospheric twilight sky gradient
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#09101E');
    sky.addColorStop(0.45, '#152542');
    sky.addColorStop(0.80, '#2B3E5E');
    sky.addColorStop(1, '#4C3C4C');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Warm horizon glow behind distant valley
    drawGlow(ctx, 640 - camX * 0.25, 340, 390, 'rgba(240,152,96,0.28)', 'rgba(186,102,112,0.10)', 'rgba(0,0,0,0)');
    drawGlow(ctx, 210 - camX * 0.2, 130, 260, 'rgba(92,164,255,0.14)', 'rgba(30,68,128,0.05)', 'rgba(0,0,0,0)');

    // Faint stars near zenith
    drawStarfield(ctx, t, 36, -4, 0, 11);

    // Distant crescent moon
    ctx.save();
    var mx = 740 - camX * 0.15, my = 94 - camY * 0.1;
    drawGlow(ctx, mx, my, 76, 'rgba(255,224,186,0.22)', 'rgba(130,178,255,0.06)', 'rgba(0,0,0,0)');
    ctx.fillStyle = '#F6E7CF';
    ctx.beginPath();
    ctx.arc(mx, my, 20, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#12203A';
    ctx.beginPath();
    ctx.arc(mx + 8, my - 5, 17, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 2. Parallax Layer 1: Distant jagged alpine silhouettes
    ctx.save();
    ctx.translate(-camX * 0.22, -camY * 0.15);
    ctx.fillStyle = '#131F36';
    ctx.beginPath();
    ctx.moveTo(-40, H);
    var peaks = [[-40, 340], [80, 230], [185, 290], [310, 195], [440, 285], [570, 210], [705, 265], [840, 175], [1000, 290]];
    for (var i = 0; i < peaks.length; i++) ctx.lineTo(peaks[i][0], peaks[i][1]);
    ctx.lineTo(1020, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. Parallax Layer 2: Mid-ground aqueduct arches & ruin spires
    ctx.save();
    ctx.translate(-camX * 0.45, -camY * 0.3);
    ctx.fillStyle = '#192740';
    ctx.fillRect(-30, 285, 1020, 20);
    for (var ax = -10; ax < 1000; ax += 116) {
      ctx.fillRect(ax, 295, 24, 245);
      ctx.beginPath();
      ctx.arc(ax + 70, 345, 46, Math.PI, 0);
      ctx.lineTo(ax + 116, 295);
      ctx.lineTo(ax + 24, 295);
      ctx.closePath();
      ctx.fill();
    }
    // Volumetric misty sunbeams slanting from upper right
    for (var b = 0; b < 3; b++) {
      var bx = 260 + b * 230;
      var bg = ctx.createLinearGradient(bx, 0, bx - 140, H);
      bg.addColorStop(0, 'rgba(255,210,160,0.07)');
      bg.addColorStop(1, 'rgba(255,210,160,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 76, 0);
      ctx.lineTo(bx - 95, H);
      ctx.lineTo(bx - 175, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 4. World Gameplay Layer (shifted gently by camera)
    ctx.save();
    ctx.translate(-camX, -camY);

    // Chasm hazard mist & crystalline crimson spikes along pit floor
    var pitGlow = ctx.createLinearGradient(0, 440, 0, H + 20);
    pitGlow.addColorStop(0, 'rgba(225,65,88,0)');
    pitGlow.addColorStop(1, 'rgba(225,65,88,0.28)');
    ctx.fillStyle = pitGlow;
    ctx.fillRect(215, 430, 245, 120);

    // Hazard crystal spikes inside chasm (244..416)
    for (var sx = 248; sx <= 404; sx += 26) {
      var sh = 26 + (sx % 3) * 8;
      var sg = ctx.createLinearGradient(sx, 520 - sh, sx, 525);
      sg.addColorStop(0, '#FF7B89');
      sg.addColorStop(0.55, '#C82D4B');
      sg.addColorStop(1, '#3D1022');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sx, 524);
      ctx.lineTo(sx + 12, 524 - sh);
      ctx.lineTo(sx + 24, 524);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,200,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 12, 524 - sh);
      ctx.lineTo(sx + 12, 520);
      ctx.stroke();
    }

    // Main architectural platforms
    // Left runway + climb monolith wall
    drawStonePlatform(ctx, 40, 366, 198, 174, true);
    drawStonePlatform(ctx, 188, 212, 26, 120, false); // vertical wall-slide monolith
    drawStonePlatform(ctx, 56, 236, 114, 24, true);   // upper-left ledge

    // Central carved bridge
    drawStonePlatform(ctx, 412, 336, 206, 204, true);

    // Upper-right sanctum balcony
    drawStonePlatform(ctx, 704, 214, 186, 36, true);
    // Support column under balcony
    ctx.fillStyle = '#141E30';
    ctx.fillRect(796, 250, 38, 290);
    ctx.strokeStyle = 'rgba(148,197,255,0.12)';
    ctx.strokeRect(796.5, 250.5, 37, 290);

    // Moving mechanical brass lift platform (horizontal rail between x=440 and x=586)
    ctx.strokeStyle = 'rgba(130,175,220,0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(410, 196);
    ctx.lineTo(620, 196);
    ctx.stroke();
    ctx.setLineDash([]);
    // End rail posts
    ctx.fillStyle = '#4C6485';
    ctx.beginPath();
    ctx.arc(410, 196, 5, 0, TAU);
    ctx.arc(620, 196, 5, 0, TAU);
    ctx.fill();

    // Synced lift X so it catches hero smoothly at t=3.80..4.75 and returns seamlessly by t=8
    var liftX;
    if (t >= 3.80 && t <= 4.75) {
      liftX = lerp(586, 440, easeInOutCubic((t - 3.80) / 0.95));
    } else if (t > 4.75) {
      liftX = lerp(440, 513, easeInOutCubic((t - 4.75) / 3.25));
    } else {
      liftX = lerp(513, 586, easeInOutCubic(t / 3.80));
    }
    drawGlow(ctx, liftX, 204, 34, 'rgba(72,216,255,0.26)', 'rgba(72,216,255,0.06)', 'rgba(0,0,0,0)');
    var lg = ctx.createLinearGradient(liftX - 44, 184, liftX - 44, 202);
    lg.addColorStop(0, '#D7A86E');
    lg.addColorStop(0.5, '#7E5E3E');
    lg.addColorStop(1, '#31261D');
    roundRect(ctx, liftX - 44, 184, 88, 16, 4);
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.fillStyle = '#7CE8FF';
    roundRect(ctx, liftX - 24, 196, 48, 3, 1.5);
    ctx.fill();

    // Spring pad on central bridge right end (x=576, y=336)
    var springCompress = (t > 1.28 && t < 1.52)
      ? Math.sin(((t - 1.28) / 0.24) * Math.PI)
      : 0;
    var springH = 12 - springCompress * 6 + (t >= 1.35 && t < 1.65 ? Math.sin(((t - 1.35) / 0.30) * Math.PI) * 9 : 0);
    drawGlow(ctx, 576, 332, 34 + springCompress * 16, 'rgba(56,220,255,0.34)', 'rgba(56,220,255,0.08)', 'rgba(0,0,0,0)');
    ctx.strokeStyle = '#6CE6FF';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(558, 336);
    ctx.lineTo(594, 336 - springH * 0.45);
    ctx.lineTo(558, 336 - springH * 0.9);
    ctx.stroke();
    roundRect(ctx, 552, 336 - springH - 5, 48, 6, 3);
    ctx.fillStyle = '#A5F3FC';
    ctx.fill();
    if (t >= 1.35 && t < 1.85) {
      var sr = (t - 1.35) / 0.50;
      ctx.strokeStyle = 'rgba(124,232,255,' + ((1 - sr) * 0.75).toFixed(3) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(576, 326 - sr * 38, 18 + sr * 32, 5 + sr * 8, 0, 0, TAU);
      ctx.stroke();
    }

    // Sanctum Beacon Altar on upper-right balcony (x=834, y=214)
    var beaconPulse = (t >= 2.55 && t < 3.45) ? (t - 2.55) / 0.90 : -1;
    var beaconGlow = 0.65 + 0.35 * Math.sin(p * TAU * 2) + (beaconPulse >= 0 ? (1 - beaconPulse) * 0.9 : 0);
    drawGlow(ctx, 834, 168, 62 * beaconGlow, 'rgba(255,214,120,0.45)', 'rgba(245,158,66,0.14)', 'rgba(0,0,0,0)');
    // Pedestal
    ctx.fillStyle = '#2B3C56';
    roundRect(ctx, 816, 198, 36, 16, 3);
    ctx.fill();
    // Floating crystal diamond
    var cy = 166 + Math.sin(p * TAU * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(834, cy - 22);
    ctx.lineTo(847, cy);
    ctx.lineTo(834, cy + 20);
    ctx.lineTo(821, cy);
    ctx.closePath();
    var bcg = ctx.createLinearGradient(821, cy - 22, 847, cy + 20);
    bcg.addColorStop(0, '#FFF6D6');
    bcg.addColorStop(0.5, '#F5B856');
    bcg.addColorStop(1, '#C46C2B');
    ctx.fillStyle = bcg;
    ctx.fill();
    if (beaconPulse >= 0) {
      ctx.strokeStyle = 'rgba(255,224,140,' + ((1 - beaconPulse) * 0.85).toFixed(3) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(834, cy, 14 + beaconPulse * 78, 0, TAU);
      ctx.stroke();
    }

    // Jump-arc dotted trajectory guide over chasm (crisp tactical cue!)
    for (var ai = 0; ai < 9; ai++) {
      var au = (ai + 0.5) / 9;
      var axp = lerp(246, 442, au);
      var ayp = 366 * (1 - au) + 336 * au - 4 * 127 * au * (1 - au) - 18;
      ctx.fillStyle = ai === 4 ? 'rgba(165,243,252,0.58)' : 'rgba(148,220,255,0.34)';
      ctx.beginPath();
      ctx.arc(axp, ayp, ai === 4 ? 3.8 : 2.5, 0, TAU);
      ctx.fill();
    }

    // Collectible golden light-relic shards along jump arcs
    var shards = [
      { x: 356, y: 204, hitT: 0.14 },
      { x: 658, y: 150, hitT: 1.78 },
      { x: 318, y: 146, hitT: 5.18 }
    ];
    for (var si = 0; si < shards.length; si++) {
      var shd = shards[si];
      var since = (t - shd.hitT + LOOP) % LOOP;
      if (since < 0.55) {
        // Pickup burst!
        var bu = since / 0.55;
        for (var k = 0; k < 8; k++) {
          var ka = (k / 8) * TAU + si;
          var kr = 6 + bu * 34;
          ctx.fillStyle = 'rgba(255,220,130,' + ((1 - bu) * 0.9).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(shd.x + Math.cos(ka) * kr, shd.y + Math.sin(ka) * kr, 2.8 * (1 - bu), 0, TAU);
          ctx.fill();
        }
      } else {
        // Gently shimmer back in before hero arrives
        var vis = since > 5.8 ? smoothstep(5.8, 6.5, since) : (since > 0.55 && since < 5.8 ? 0.18 : 1);
        if (si === 0 && t < 0.14) vis = 1; // Fully bright at t=0!
        var syo = shd.y + Math.sin(p * TAU * 2 + si * 2) * 4;
        ctx.save();
        ctx.globalAlpha = vis;
        drawGlow(ctx, shd.x, syo, 22, 'rgba(255,212,118,0.48)', 'rgba(255,170,70,0.12)', 'rgba(0,0,0,0)');
        ctx.fillStyle = '#FFE49E';
        polygon(ctx, shd.x, syo, 8.5, 4, Math.PI * 0.25);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        polygon(ctx, shd.x, syo, 4, 4, Math.PI * 0.25);
        ctx.fill();
        ctx.restore();
      }
    }

    // Coyote-time ledge spark right past left runway edge (x=244, y=366) when hero leaps!
    var coyoteSince = (t - 7.35 + LOOP) % LOOP;
    if (coyoteSince < 0.72) {
      var cu = coyoteSince / 0.72;
      drawGlow(ctx, 245, 362, 26 * (1 - cu * 0.4), 'rgba(92,238,255,' + ((1 - cu) * 0.55).toFixed(3) + ')', 'rgba(92,238,255,0)', 'rgba(0,0,0,0)');
      ctx.strokeStyle = 'rgba(130,242,255,' + ((1 - cu) * 0.85).toFixed(3) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(245, 364, 6 + cu * 24, Math.PI, TAU);
      ctx.stroke();
    }

    // Landing dust puffs at t=0.55 (central bridge) & t=2.20 (balcony)
    var landings = [{ x: 442, y: 336, lt: 0.55 }, { x: 740, y: 214, lt: 2.20 }];
    for (var li = 0; li < landings.length; li++) {
      var lnd = landings[li];
      var ls = (t - lnd.lt + LOOP) % LOOP;
      if (ls < 0.55) {
        var lu = ls / 0.55;
        for (var d = -3; d <= 3; d++) {
          if (d === 0) continue;
          var dx = lnd.x + d * (6 + lu * 13);
          var dy = lnd.y - 2 - Math.sin(lu * Math.PI) * (5 + Math.abs(d) * 2);
          ctx.fillStyle = 'rgba(205,222,245,' + ((1 - lu) * 0.55).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(dx, dy, (4.5 - Math.abs(d) * 0.6) * (1 - lu * 0.4), 0, TAU);
          ctx.fill();
        }
      }
    }

    // Hero cyan afterimage ghosts during leap / air dash (including at t=0!)
    if (hero.state === 'jump' || hero.state === 'fall' || hero.state === 'dash' || hero.state === 'spring') {
      for (var gi = 3; gi >= 1; gi--) {
        var gt = ((t - gi * 0.055) + LOOP) % LOOP;
        var gh = samplePlatformerHero(gt);
        ctx.save();
        ctx.globalAlpha = (0.28 - gi * 0.07);
        drawGlow(ctx, gh.x, gh.y - 20, 22, 'rgba(92,225,255,0.45)', 'rgba(56,189,248,0)', 'rgba(0,0,0,0)');
        drawAcrobat(ctx, gh, gt, 0.34 - gi * 0.08);
        ctx.restore();
      }
    }

    // Wall-slide friction sparks
    if (hero.state === 'wall') {
      for (var wi = 0; wi < 6; wi++) {
        var wu = ((t * 4 + wi / 6) % 1);
        ctx.fillStyle = 'rgba(255,204,132,' + (1 - wu).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(hero.x + 2 + wu * 14, hero.y - 12 - wu * 18, 2.2 * (1 - wu), 0, TAU);
        ctx.fill();
      }
    }

    // Hero acrobat
    drawGlow(ctx, hero.x, hero.y - 22, 34, 'rgba(130,224,255,0.22)', 'rgba(255,160,110,0.06)', 'rgba(0,0,0,0)');
    drawAcrobat(ctx, hero, t, 1);

    // Ambient warm dusk dust motes drifting across the chamber
    for (var mi = 0; mi < 26; mi++) {
      var mx2 = ((hash(mi * 5.7) * W + t * (10 + (mi % 5) * 4)) % W + W) % W;
      var my2 = hash(mi * 9.3) * (H - 80) + Math.sin(p * TAU + mi) * 14;
      var ma = 0.22 + 0.35 * Math.sin(p * TAU * 2 + mi * 1.7);
      ctx.fillStyle = mi % 3 === 0
        ? 'rgba(125,220,255,' + ma.toFixed(3) + ')'
        : 'rgba(255,214,158,' + ma.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mx2, my2, 1.4 + (mi % 3) * 0.65, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
    drawVignette(ctx, 0.46);
  }

  /* ------------------------------------------------------------------ *
   * 2. SHOOTER — Orbital Intercept (Danmaku bullet patterns, tiny core
   *    hitbox & graze halo, player plasma stream, boss armor segments)
   * ------------------------------------------------------------------ */
  function sampleShooterPlayer(t) {
    var p = t / LOOP;
    return {
      x: 184 + 46 * Math.sin(p * TAU) + 18 * Math.cos(p * TAU * 2),
      y: 270 + 114 * Math.sin(p * TAU * 2 + 0.35) + 28 * Math.cos(p * TAU * 3)
    };
  }

  function sampleShooterBoss(t) {
    var p = t / LOOP;
    return {
      x: 758 + 20 * Math.sin(p * TAU),
      y: 270 + 74 * Math.sin(p * TAU + 0.4)
    };
  }

  function drawShooter(ctx, t) {
    var p = t / LOOP;

    // 1. Deep orbital void + atmospheric planet limb
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#040814');
    bg.addColorStop(0.55, '#0A152B');
    bg.addColorStop(1, '#121D38');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Distant planetary limb curving across lower-left + upper orbital nebula band
    drawGlow(ctx, 720, 120, 310, 'rgba(139,92,246,0.13)', 'rgba(244,63,94,0.06)', 'rgba(0,0,0,0)');
    drawGlow(ctx, 560, 420, 260, 'rgba(56,189,248,0.09)', 'rgba(14,165,233,0.03)', 'rgba(0,0,0,0)');
    ctx.save();
    drawGlow(ctx, 190, 690, 520, 'rgba(56,162,255,0.28)', 'rgba(28,84,180,0.10)', 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.arc(190, 740, 415, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = 'rgba(128,214,255,0.34)';
    ctx.lineWidth = 4;
    ctx.stroke();
    var planetG = ctx.createRadialGradient(190, 620, 120, 190, 740, 415);
    planetG.addColorStop(0, '#102446');
    planetG.addColorStop(0.88, '#081226');
    planetG.addColorStop(1, '#050A16');
    ctx.fillStyle = planetG;
    ctx.beginPath();
    ctx.arc(190, 740, 412, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Parallax starfield & high-speed orbital dust streaks
    drawStarfield(ctx, t, 68, -120, 0, 23);
    ctx.strokeStyle = 'rgba(150,205,255,0.11)';
    ctx.lineWidth = 1;
    for (var st = 0; st < 16; st++) {
      var sx = ((hash(st * 8.1 + 5) * W - t * (240 + (st % 4) * 60)) % W + W) % W;
      var sy = hash(st * 13.7 + 9) * H;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 28 + (st % 3) * 18, sy);
      ctx.stroke();
    }

    var pl = sampleShooterPlayer(t);
    var plPrev = sampleShooterPlayer((t - 0.04 + LOOP) % LOOP);
    var bankTilt = clamp((pl.y - plPrev.y) * 0.032, -0.35, 0.35);
    var boss = sampleShooterBoss(t);

    // 2. Player twin plasma streams + impact sparks on boss hull
    var firePeriod = 0.16; // 50 shots per 8s exact!
    var shotsCount = Math.round(LOOP / firePeriod);
    var bossHitFlash = 0;
    for (var s = 0; s < shotsCount; s++) {
      var emitT = s * firePeriod;
      var age = (t - emitT + LOOP) % LOOP;
      if (age > 0.92) continue;
      var origin = sampleShooterPlayer(emitT);
      var bx = origin.x + 28 + age * 760;
      var by = origin.y;
      var hitX = boss.x - 58;
      if (bx < hitX) {
        // Twin crisp cyan laser bolts
        for (var dy = -9; dy <= 9; dy += 18) {
          var lg = ctx.createLinearGradient(bx - 36, by + dy, bx + 6, by + dy);
          lg.addColorStop(0, 'rgba(56,189,248,0)');
          lg.addColorStop(0.6, 'rgba(56,216,255,0.85)');
          lg.addColorStop(1, '#F0FDFF');
          ctx.strokeStyle = lg;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(bx - 34, by + dy);
          ctx.lineTo(bx + 6, by + dy);
          ctx.stroke();
        }
      } else if (bx < hitX + 46 && Math.abs(by - boss.y) < 76) {
        // Impact spark burst on boss armor!
        var iu = (bx - hitX) / 46;
        bossHitFlash = Math.max(bossHitFlash, 1 - iu);
        drawGlow(ctx, hitX, by, 18 * (1 - iu), 'rgba(180,248,255,0.75)', 'rgba(56,189,248,0.18)', 'rgba(0,0,0,0)');
        for (var k = 0; k < 4; k++) {
          var ang = Math.PI + (k - 1.5) * 0.45 + (s % 3) * 0.1;
          ctx.fillStyle = 'rgba(186,248,255,' + (1 - iu).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(hitX + Math.cos(ang) * iu * 26, by + Math.sin(ang) * iu * 26, 2 * (1 - iu), 0, TAU);
          ctx.fill();
        }
      }
    }

    // 3. Enemy Dreadnought Boss + Orbiting Escort Drones
    ctx.save();
    ctx.translate(boss.x, boss.y);

    // Diegetic curved boss armor integrity ring (pure geometry, zero text)
    var segments = 12;
    var activeSegs = 9 + Math.round(Math.sin(p * TAU) * 2);
    for (var sg = 0; sg < segments; sg++) {
      var a0 = -Math.PI * 0.65 + (sg / segments) * Math.PI * 1.3;
      var a1 = a0 + (Math.PI * 1.3 / segments) - 0.04;
      ctx.strokeStyle = sg < activeSegs
        ? (bossHitFlash > 0.3 ? 'rgba(255,210,170,0.92)' : 'rgba(244,114,148,0.68)')
        : 'rgba(148,163,184,0.18)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 86, a0, a1);
      ctx.stroke();
    }

    // Boss outer armored wings (richer metallic contrast + internal energy ribs)
    var wingG = ctx.createLinearGradient(-64, -74, 58, 74);
    wingG.addColorStop(0, bossHitFlash > 0.45 ? '#8BA3C7' : '#475D82');
    wingG.addColorStop(0.45, '#253654');
    wingG.addColorStop(1, '#121C30');
    ctx.fillStyle = wingG;
    ctx.beginPath();
    ctx.moveTo(-58, 0);
    ctx.lineTo(-22, -68);
    ctx.lineTo(36, -54);
    ctx.lineTo(54, -20);
    ctx.lineTo(42, 0);
    ctx.lineTo(54, 20);
    ctx.lineTo(36, 54);
    ctx.lineTo(-22, 68);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = bossHitFlash > 0.45 ? 'rgba(224,242,254,0.92)' : 'rgba(251,113,133,0.62)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Wing energy conduits
    ctx.strokeStyle = 'rgba(251,146,60,0.48)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-26, -52); ctx.lineTo(24, -40); ctx.lineTo(34, -18);
    ctx.moveTo(-26, 52); ctx.lineTo(24, 40); ctx.lineTo(34, 18);
    ctx.stroke();

    // Inner armored core + pulsing reactor lens
    var corePulse = 0.7 + 0.3 * Math.sin(p * TAU * 4);
    drawGlow(ctx, -10, 0, 48 * corePulse, 'rgba(251,113,133,0.52)', 'rgba(245,158,11,0.16)', 'rgba(0,0,0,0)');
    polygon(ctx, -8, 0, 26, 6, p * TAU * 0.5);
    ctx.fillStyle = '#141E33';
    ctx.fill();
    ctx.strokeStyle = '#FB7185';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FFF1F2';
    ctx.beginPath();
    ctx.arc(-8, 0, 9 * (0.85 + 0.15 * corePulse), 0, TAU);
    ctx.fill();
    ctx.restore();

    // Two orbiting shield drones around boss
    for (var di = 0; di < 2; di++) {
      var da = p * TAU * 2 + di * Math.PI;
      var dx = boss.x - 16 + Math.cos(da) * 96;
      var dy = boss.y + Math.sin(da) * 112;
      drawGlow(ctx, dx, dy, 22, 'rgba(251,146,60,0.34)', 'rgba(251,146,60,0)', 'rgba(0,0,0,0)');
      polygon(ctx, dx, dy, 13, 4, da);
      ctx.fillStyle = '#253552';
      ctx.fill();
      ctx.strokeStyle = '#FB923C';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath();
      ctx.arc(dx, dy, 3.6, 0, TAU);
      ctx.fill();
    }

    // 4. Geometric Danmaku Bullet Curtains (100% periodic & readable!)
    var grazeAlert = 0;
    // Pattern A: Rotating 5-arm coral spiral orbs emitted every 0.32s (25 per 8s)
    var spiralCount = 25;
    for (var bi = 0; bi < spiralCount; bi++) {
      var bEmit = (bi / spiralCount) * LOOP;
      var bAge = (t - bEmit + LOOP) % LOOP;
      if (bAge > 4.2) continue;
      var bOrig = sampleShooterBoss(bEmit);
      var baseSpin = (bi / spiralCount) * TAU * 3;
      for (var arm = 0; arm < 5; arm++) {
        var ang = Math.PI + (arm - 2) * 0.38 + Math.sin(baseSpin) * 0.28;
        var spd = 215;
        var px = bOrig.x - 12 + Math.cos(ang) * spd * bAge;
        var py = bOrig.y + Math.sin(ang) * spd * bAge;
        if (px < -16 || px > W + 16 || py < -16 || py > H + 16) continue;
        // Skip bullets that would clip directly through the player core (keep evasion visibly fair!)
        var dist = Math.hypot(px - pl.x, py - pl.y);
        if (dist < 17) continue;
        if (dist < 42) grazeAlert = Math.max(grazeAlert, 1 - (dist - 17) / 25);

        drawGlow(ctx, px, py, 13, 'rgba(251,113,133,0.48)', 'rgba(244,63,94,0.12)', 'rgba(0,0,0,0)');
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.arc(px, py, 5.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#FFF7F8';
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, TAU);
        ctx.fill();
      }
    }

    // Pattern B: Crisp amber dart salvos emitted from orbiting drones every 0.5s (16 per 8s)
    for (var ai = 0; ai < 16; ai++) {
      var aEmit = ai * 0.5;
      var aAge = (t - aEmit + LOOP) % LOOP;
      if (aAge > 3.2) continue;
      var eBoss = sampleShooterBoss(aEmit);
      var dAng = (aEmit / LOOP) * TAU * 2 + (ai % 2) * Math.PI;
      var ox = eBoss.x - 16 + Math.cos(dAng) * 96;
      var oy = eBoss.y + Math.sin(dAng) * 112;
      for (var fan = -1; fan <= 1; fan++) {
        var fa = Math.PI + fan * 0.21;
        var fx = ox + Math.cos(fa) * 280 * aAge;
        var fy = oy + Math.sin(fa) * 280 * aAge;
        if (fx < -20 || fy < -20 || fy > H + 20) continue;
        var fdist = Math.hypot(fx - pl.x, fy - pl.y);
        if (fdist < 19) continue;
        if (fdist < 44) grazeAlert = Math.max(grazeAlert, 1 - (fdist - 19) / 25);

        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(fa);
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-6, -4.2);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-6, 4.2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.ellipse(2, 0, 3.6, 1.5, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }

    // 5. Player Interceptor Craft + Explicit Tiny Core Hitbox & Graze Ring
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.rotate(bankTilt);

    // Thruster flame plume
    var flameLen = 24 + Math.sin(t * 42) * 6;
    var fg = ctx.createLinearGradient(-16, 0, -16 - flameLen, 0);
    fg.addColorStop(0, '#E0F9FF');
    fg.addColorStop(0.45, '#38BDF8');
    fg.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(-16 - flameLen, 0);
    ctx.lineTo(-16, 6);
    ctx.closePath();
    ctx.fill();

    // Swept angular interceptor hull
    var hg = ctx.createLinearGradient(-22, -20, 26, 20);
    hg.addColorStop(0, '#F1F5F9');
    hg.addColorStop(0.55, '#94A3B8');
    hg.addColorStop(1, '#334155');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(2, -9);
    ctx.lineTo(-14, -25);
    ctx.lineTo(-22, -21);
    ctx.lineTo(-15, -6);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-15, 6);
    ctx.lineTo(-22, 21);
    ctx.lineTo(-14, 25);
    ctx.lineTo(2, 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(224,242,254,0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Wing accent strips
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, -20);
    ctx.lineTo(0, -8);
    ctx.moveTo(-13, 20);
    ctx.lineTo(0, 8);
    ctx.stroke();

    // Outer Graze Halo Ring (lights up sharply when bullets skim near!)
    ctx.strokeStyle = 'rgba(125,211,252,' + (0.24 + grazeAlert * 0.62).toFixed(3) + ')';
    ctx.lineWidth = 1.4 + grazeAlert * 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    // Iconic Tiny Core Hitbox Diamond (communicates shmup forgiving hitbox rule!)
    drawGlow(ctx, 0, 0, 14 + grazeAlert * 8, 'rgba(165,243,252,0.75)', 'rgba(56,189,248,0.18)', 'rgba(0,0,0,0)');
    polygon(ctx, 0, 0, 5.2, 4, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.restore();
    drawVignette(ctx, 0.44);
  }

  /* ------------------------------------------------------------------ *
   * 3. DEFENSE — Bastion Conduit (Carved lane, range ring overlaps,
   *    3 tower archetypes, slow field, mortar AoE, placement preview)
   * ------------------------------------------------------------------ */
  var TD_PATH = [
    [42, 154], [228, 154], [228, 392], [478, 392],
    [478, 146], [708, 146], [708, 342], [886, 342]
  ];
  var TD_SEGS = [];
  var TD_TOTAL_LEN = 0;
  (function initTdPath() {
    for (var i = 0; i < TD_PATH.length - 1; i++) {
      var a = TD_PATH[i], b = TD_PATH[i + 1];
      var len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      TD_SEGS.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], len: len, start: TD_TOTAL_LEN });
      TD_TOTAL_LEN += len;
    }
  })();

  function sampleTdPath(dist) {
    var d = clamp(dist, 0, TD_TOTAL_LEN);
    for (var i = 0; i < TD_SEGS.length; i++) {
      var s = TD_SEGS[i];
      if (d <= s.start + s.len || i === TD_SEGS.length - 1) {
        var u = s.len > 0 ? (d - s.start) / s.len : 0;
        return {
          x: lerp(s.x0, s.x1, u),
          y: lerp(s.y0, s.y1, u),
          ang: Math.atan2(s.y1 - s.y0, s.x1 - s.x0)
        };
      }
    }
    return { x: TD_PATH[0][0], y: TD_PATH[0][1], ang: 0 };
  }

  // Non-linear distance warp so enemies visibly bunch up inside the Frost Spire zone!
  function tdProgressToDist(u) {
    // Frost zone roughly spans u in [0.22, 0.56]; slow down speed smoothly there
    var slow = 0.045 * Math.sin(clamp((u - 0.20) / 0.42, 0, 1) * TAU);
    return clamp(u - slow, 0, 1) * TD_TOTAL_LEN;
  }

  function drawDefense(ctx, t) {
    var p = t / LOOP;

    // 1. Sculpted slate-moss architectural valley floor
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#101B24');
    bg.addColorStop(0.5, '#15242E');
    bg.addColorStop(1, '#0D1720');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle tactical grid & elevation contour plates
    ctx.strokeStyle = 'rgba(148,184,210,0.06)';
    ctx.lineWidth = 1;
    for (var gx = 32; gx < W; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (var gy = 26; gy < H; gy += 48) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // Elevated basalt plateau islands framing the winding trench (proportionally tucked inside bends)
    var plateaus = [
      [78, 214, 114, 232],
      [274, 128, 162, 222],
      [524, 198, 138, 236],
      [748, 118, 148, 178]
    ];
    for (var pi = 0; pi < plateaus.length; pi++) {
      var pl = plateaus[pi];
      ctx.fillStyle = 'rgba(4,9,15,0.52)';
      roundRect(ctx, pl[0] + 6, pl[1] + 9, pl[2], pl[3], 14);
      ctx.fill();
      var pg = ctx.createLinearGradient(pl[0], pl[1], pl[0], pl[1] + pl[3]);
      pg.addColorStop(0, '#243847');
      pg.addColorStop(1, '#152330');
      roundRect(ctx, pl[0], pl[1], pl[2], pl[3], 14);
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(162,208,236,0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Subtle recessed architectural terrace ring
      ctx.strokeStyle = 'rgba(125,180,210,0.08)';
      roundRect(ctx, pl[0] + 10, pl[1] + 10, pl[2] - 20, pl[3] - 20, 8);
      ctx.stroke();
    }

    // 2. Winding Carved Canyon Lane (beveled border + recessed road + directional flow chevrons)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(TD_PATH[0][0], TD_PATH[0][1]);
    for (var k = 1; k < TD_PATH.length; k++) ctx.lineTo(TD_PATH[k][0], TD_PATH[k][1]);

    ctx.strokeStyle = 'rgba(155,198,228,0.16)';
    ctx.lineWidth = 56;
    ctx.stroke();
    ctx.strokeStyle = '#0A121A';
    ctx.lineWidth = 48;
    ctx.stroke();
    ctx.strokeStyle = '#13202C';
    ctx.lineWidth = 40;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(72,188,240,0.14)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 12]);
    ctx.lineDashOffset = -t * 28;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Directional glowing flow chevrons along path
    for (var c = 0; c < 14; c++) {
      var cd = ((c / 14 + p * 2) % 1) * TD_TOTAL_LEN;
      var cp = sampleTdPath(cd);
      ctx.save();
      ctx.translate(cp.x, cp.y);
      ctx.rotate(cp.ang);
      ctx.strokeStyle = 'rgba(92,196,245,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.lineTo(3, 0);
      ctx.lineTo(-5, 6);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Tower Range Overlays (drawn on terrain so overlap with path reads instantly!)
    var T_RAIL = { x: 136, y: 274, r: 146 };
    var T_FROST = { x: 356, y: 266, r: 158 };
    var T_MORTAR = { x: 594, y: 270, r: 176 };
    var T_BUILD = { x: 806, y: 222, r: 138 };

    // Frost Spire range zone + pulsing cryo wave
    ctx.save();
    ctx.fillStyle = 'rgba(56,214,255,0.08)';
    ctx.beginPath();
    ctx.arc(T_FROST.x, T_FROST.y, T_FROST.r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(103,232,249,0.42)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    var fPulse = (t % 1.0);
    ctx.strokeStyle = 'rgba(125,240,255,' + ((1 - fPulse) * 0.55).toFixed(3) + ')';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(T_FROST.x, T_FROST.y, 18 + fPulse * (T_FROST.r - 18), 0, TAU);
    ctx.stroke();
    ctx.restore();

    // Placement Decision Preview on Pad 4 (shows "where should I place?" range overlap!)
    var buildCycle = p; // 0..0.48 hologram preview, 0.48..0.92 active turret, 0.92..1 fade to preview
    var isBuilt = buildCycle > 0.48 && buildCycle < 0.94;
    var previewAlpha = isBuilt ? 0.16 : 0.42 + 0.18 * Math.sin(p * TAU * 4);
    ctx.save();
    ctx.fillStyle = 'rgba(56,189,248,' + (previewAlpha * 0.22).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(T_BUILD.x, T_BUILD.y, T_BUILD.r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(125,211,252,' + previewAlpha.toFixed(3) + ')';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Spawn Portal (left) & Sanctum Core (right)
    drawGlow(ctx, 42, 154, 44, 'rgba(244,63,94,0.48)', 'rgba(225,29,72,0.12)', 'rgba(0,0,0,0)');
    polygon(ctx, 42, 154, 22, 6, p * TAU);
    ctx.fillStyle = '#2A1220';
    ctx.fill();
    ctx.strokeStyle = '#FB7185';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Right Sanctum Core crystal + 5 intact shield petals
    drawGlow(ctx, 886, 342, 58, 'rgba(56,189,248,0.52)', 'rgba(14,165,233,0.14)', 'rgba(0,0,0,0)');
    for (var sp = 0; sp < 5; sp++) {
      var sa = p * TAU + (sp / 5) * TAU;
      ctx.strokeStyle = 'rgba(125,211,252,0.78)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(886, 342, 30, sa, sa + 0.78);
      ctx.stroke();
    }
    polygon(ctx, 886, 342, 17, 8, -p * TAU * 0.5);
    ctx.fillStyle = '#E0F2FE';
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 5. Marching Enemy Wave (10 automatons along path, taking damage & slowing in frost zone)
    var enemies = [];
    for (var ei = 0; ei < 10; ei++) {
      var eu = ((ei / 10) + p) % 1;
      var ed = tdProgressToDist(eu);
      var ep = sampleTdPath(ed);
      var inFrost = Math.hypot(ep.x - T_FROST.x, ep.y - T_FROST.y) < T_FROST.r;
      var hpRatio = clamp(1 - eu * 1.08, 0, 1);
      enemies.push({ x: ep.x, y: ep.y, ang: ep.ang, u: eu, frost: inFrost, hp: hpRatio });

      if (eu > 0.91) {
        // Eliminated cleanly right before Core — golden burst particles!
        var du = (eu - 0.91) / 0.09;
        for (var pk = 0; pk < 7; pk++) {
          var pa = (pk / 7) * TAU + ei;
          ctx.fillStyle = 'rgba(251,191,36,' + ((1 - du) * 0.85).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(ep.x + Math.cos(pa) * du * 24, ep.y + Math.sin(pa) * du * 24, 2.5 * (1 - du), 0, TAU);
          ctx.fill();
        }
        continue;
      }

      ctx.save();
      ctx.translate(ep.x, ep.y);
      ctx.rotate(ep.ang);
      // Contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(-2, 4, 13, 9, 0, 0, TAU);
      ctx.fill();
      // Armored hex-beetle chassis
      ctx.fillStyle = inFrost ? '#4895C4' : '#C24152';
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(4, -9);
      ctx.lineTo(-10, -7);
      ctx.lineTo(-12, 0);
      ctx.lineTo(-10, 7);
      ctx.lineTo(4, 9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = inFrost ? '#BAE6FD' : '#FDA4AF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Glowing core eye
      ctx.fillStyle = inFrost ? '#E0F2FE' : '#FDE68A';
      ctx.beginPath();
      ctx.arc(5, 0, 2.5, 0, TAU);
      ctx.fill();
      ctx.restore();

      // Frost crystal halo when slowed
      if (inFrost) {
        ctx.strokeStyle = 'rgba(125,240,255,0.55)';
        ctx.lineWidth = 1.2;
        polygon(ctx, ep.x, ep.y, 15, 6, p * TAU);
        ctx.stroke();
      }
      // Diegetic 4-pip health bar above unit
      drawPipBar(ctx, ep.x, ep.y - 18, 4, Math.max(1, Math.ceil(hpRatio * 4)), 5, 2.6, 1.5, inFrost ? '#7DD3FC' : '#FB7185', 'rgba(15,23,42,0.7)');
    }

    // 6. Towers + Active Projectiles
    // Helper: pick closest enemy in range
    function pickTarget(tx, ty, range) {
      var best = null, bestU = -1;
      for (var i = 0; i < enemies.length; i++) {
        var e = enemies[i];
        if (e.u > 0.90) continue;
        if (Math.hypot(e.x - tx, e.y - ty) <= range && e.u > bestU) {
          best = e; bestU = e.u;
        }
      }
      return best;
    }

    // Tower 1: Kinetic Rail Turret (gold/brass — phased so tracer fires visibly right at t=0!)
    var tgt1 = pickTarget(T_RAIL.x, T_RAIL.y, T_RAIL.r) || { x: 228, y: 260 };
    var ang1 = Math.atan2(tgt1.y - T_RAIL.y, tgt1.x - T_RAIL.x);
    var railCycle = ((t + 0.14) % 0.5) / 0.5;
    if (railCycle < 0.44) {
      var ru = railCycle / 0.44;
      var bx = lerp(T_RAIL.x + Math.cos(ang1) * 20, tgt1.x, ru);
      var by = lerp(T_RAIL.y + Math.sin(ang1) * 20, tgt1.y, ru);
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(bx - Math.cos(ang1) * 24, by - Math.sin(ang1) * 24);
      ctx.lineTo(bx, by);
      ctx.stroke();
      if (ru > 0.68) drawGlow(ctx, tgt1.x, tgt1.y, 18, 'rgba(253,224,71,0.82)', 'rgba(245,158,11,0)', 'rgba(0,0,0,0)');
    }
    ctx.save();
    ctx.translate(T_RAIL.x, T_RAIL.y);
    polygon(ctx, 0, 0, 22, 8, Math.PI / 8);
    ctx.fillStyle = '#243447';
    ctx.fill();
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.rotate(ang1);
    roundRect(ctx, -4, -6, 26, 12, 3);
    ctx.fillStyle = '#D99B43';
    ctx.fill();
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(14, -2, 10, 4);
    ctx.restore();

    // Tower 2: Frost Spire (cyan crystal prism)
    ctx.save();
    ctx.translate(T_FROST.x, T_FROST.y);
    drawGlow(ctx, 0, 0, 32, 'rgba(56,216,255,0.42)', 'rgba(56,216,255,0)', 'rgba(0,0,0,0)');
    polygon(ctx, 0, 0, 22, 6, 0);
    ctx.fillStyle = '#18344A';
    ctx.fill();
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 2;
    ctx.stroke();
    polygon(ctx, 0, 0, 11, 6, p * TAU);
    ctx.fillStyle = '#E0F9FF';
    ctx.fill();
    ctx.restore();

    // Tower 3: Arc Mortar Bastion (coral-amber AoE lob — phased so shell is mid-arc at t=0!)
    var mortarU = ((t + 0.72) % 2.0) / 2.0;
    var mTarget = { x: 478, y: 266 };
    ctx.save();
    ctx.translate(T_MORTAR.x, T_MORTAR.y);
    polygon(ctx, 0, 0, 24, 6, Math.PI / 6);
    ctx.fillStyle = '#2B2B3C';
    ctx.fill();
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FFEDD5';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Mortar ballistic dashed arc + shell + AoE detonation ring
    ctx.strokeStyle = 'rgba(251,146,60,0.22)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(T_MORTAR.x, T_MORTAR.y);
    ctx.quadraticCurveTo((T_MORTAR.x + mTarget.x) * 0.5, mTarget.y - 105, mTarget.x, mTarget.y);
    ctx.stroke();
    ctx.setLineDash([]);
    if (mortarU < 0.65) {
      var su = mortarU / 0.65;
      var sx = lerp(T_MORTAR.x, mTarget.x, su);
      var sy = lerp(T_MORTAR.y, mTarget.y, su) - 4 * 58 * su * (1 - su);
      drawGlow(ctx, sx, sy, 18, 'rgba(251,146,60,0.75)', 'rgba(249,115,22,0)', 'rgba(0,0,0,0)');
      ctx.fillStyle = '#FFF7ED';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, TAU);
      ctx.fill();
    } else {
      var eu2 = (mortarU - 0.65) / 0.35;
      drawGlow(ctx, mTarget.x, mTarget.y, 16 + eu2 * 48, 'rgba(251,146,60,' + ((1 - eu2) * 0.55).toFixed(3) + ')', 'rgba(244,63,94,0)', 'rgba(0,0,0,0)');
      ctx.strokeStyle = 'rgba(253,186,116,' + ((1 - eu2) * 0.9).toFixed(3) + ')';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(mTarget.x, mTarget.y, 10 + eu2 * 52, 0, TAU);
      ctx.stroke();
    }

    // Tower 4: Interactive Placement Socket (Blueprint -> Materialize -> Beam)
    ctx.save();
    ctx.translate(T_BUILD.x, T_BUILD.y);
    polygon(ctx, 0, 0, 22, 8, Math.PI / 8);
    ctx.fillStyle = isBuilt ? '#18334A' : 'rgba(56,189,248,0.14)';
    ctx.fill();
    ctx.strokeStyle = isBuilt ? '#38BDF8' : 'rgba(125,211,252,0.85)';
    ctx.lineWidth = 2;
    if (!isBuilt) ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (!isBuilt) {
      // Crisp geometric plus/crosshair blueprint marker
      ctx.strokeStyle = 'rgba(186,230,253,0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-8, 0); ctx.lineTo(8, 0);
      ctx.moveTo(0, -8); ctx.lineTo(0, 8);
      ctx.stroke();
    } else {
      // Newly placed Laser Spire firing focused beam at leading enemy!
      var buildFade = buildCycle < 0.55 ? (buildCycle - 0.48) / 0.07 : (buildCycle > 0.88 ? (0.94 - buildCycle) / 0.06 : 1);
      ctx.globalAlpha = clamp(buildFade, 0, 1);
      polygon(ctx, 0, 0, 12, 4, p * TAU * 2);
      ctx.fillStyle = '#BAE6FD';
      ctx.fill();
      var tgt4 = pickTarget(T_BUILD.x, T_BUILD.y, T_BUILD.r);
      if (tgt4) {
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = clamp(buildFade, 0, 1);
        ctx.strokeStyle = 'rgba(56,189,248,0.45)';
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(T_BUILD.x, T_BUILD.y); ctx.lineTo(tgt4.x, tgt4.y); ctx.stroke();
        ctx.strokeStyle = '#F0F9FF';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(T_BUILD.x, T_BUILD.y); ctx.lineTo(tgt4.x, tgt4.y); ctx.stroke();
        drawGlow(ctx, tgt4.x, tgt4.y, 18, 'rgba(125,211,252,0.85)', 'rgba(56,189,248,0)', 'rgba(0,0,0,0)');
      }
    }
    ctx.restore();

    drawVignette(ctx, 0.44);
  }

  /* ------------------------------------------------------------------ *
   * 4. PUZZLE — Prism Lattice (5 distinct gem shapes+colors, swap ->
   *    match-4 burst -> gravity collapse -> match-3 cascade -> refill)
   * ------------------------------------------------------------------ */
  // Gem types: 0=Cyan Octagon, 1=Amber Diamond, 2=Coral Hexagon, 3=Emerald Shield, 4=Violet Triangle
  var GEM_PAL = [
    { c0: '#E0FCFF', c1: '#38BDF8', c2: '#0369A1', glow: 'rgba(56,189,248,0.52)' },
    { c0: '#FEF9C3', c1: '#FBBF24', c2: '#B45309', glow: 'rgba(251,191,36,0.52)' },
    { c0: '#FFE4E6', c1: '#FB7185', c2: '#BE123C', glow: 'rgba(251,113,133,0.52)' },
    { c0: '#D1FAE5', c1: '#34D399', c2: '#047857', glow: 'rgba(52,211,153,0.50)' },
    { c0: '#EDE9FE', c1: '#A78BFA', c2: '#6D28D9', glow: 'rgba(167,139,250,0.50)' }
  ];

  // Initial 7x5 board S0: swapping (2,2)=0 with (3,2)=1 creates a 4-Cyan horizontal match at (3..6,2)!
  // After row 2 cols 3..6 collapse, col 4 gets 3 vertical Amber Diamonds (rows 1,2,3) -> Cascade #2!
  var PZ_BASE = [
    [3, 4, 2, 1, 1, 3, 4],
    [4, 2, 1, 3, 1, 4, 2],
    [2, 3, 0, 1, 0, 0, 0],
    [1, 4, 3, 2, 1, 2, 3],
    [3, 1, 4, 3, 4, 1, 2]
  ];

  function drawGem(ctx, cx, cy, size, type, scale, flash) {
    var pal = GEM_PAL[type % 5];
    var r = size * 0.37 * (scale == null ? 1 : scale);
    if (r <= 1) return;
    ctx.save();
    ctx.translate(cx, cy);

    if (flash > 0.01) {
      drawGlow(ctx, 0, 0, r * (1.8 + flash * 0.8), pal.glow, 'rgba(255,255,255,0.12)', 'rgba(0,0,0,0)');
    }

    // Contact shadow inside cell
    ctx.fillStyle = 'rgba(2,6,14,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.72, r * 0.78, r * 0.34, 0, 0, TAU);
    ctx.fill();

    var g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, flash > 0.4 ? '#FFFFFF' : pal.c0);
    g.addColorStop(0.45, pal.c1);
    g.addColorStop(1, pal.c2);

    function shapePath(rad) {
      if (type === 0) {
        polygon(ctx, 0, 0, rad, 8, Math.PI / 8); // Cyan Octagon
      } else if (type === 1) {
        ctx.beginPath(); // Amber Tall Diamond
        ctx.moveTo(0, -rad * 1.12);
        ctx.lineTo(rad * 0.92, 0);
        ctx.lineTo(0, rad * 1.12);
        ctx.lineTo(-rad * 0.92, 0);
        ctx.closePath();
      } else if (type === 2) {
        polygon(ctx, 0, 0, rad * 1.04, 6, Math.PI / 6); // Coral Hexagon
      } else if (type === 3) {
        ctx.beginPath(); // Emerald Shield / Kite
        ctx.moveTo(0, -rad * 1.06);
        ctx.lineTo(rad * 0.95, -rad * 0.35);
        ctx.lineTo(rad * 0.68, rad * 0.78);
        ctx.lineTo(0, rad * 1.08);
        ctx.lineTo(-rad * 0.68, rad * 0.78);
        ctx.lineTo(-rad * 0.95, -rad * 0.35);
        ctx.closePath();
      } else {
        polygon(ctx, 0, rad * 0.1, rad * 1.1, 3, -Math.PI * 0.5); // Violet Prism Triangle
      }
    }

    shapePath(r);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.48)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Inner specular table facet
    shapePath(r * 0.52);
    ctx.fillStyle = 'rgba(255,255,255,' + (0.28 + (flash || 0) * 0.45).toFixed(3) + ')';
    ctx.fill();

    // Crisp glint dot
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.32, Math.max(1.5, r * 0.13), 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  function drawPuzzle(ctx, t) {
    var p = t / LOOP;

    // 1. Museum tabletop obsidian-indigo studio lighting
    var bg = ctx.createRadialGradient(420, 210, 40, 480, 270, 560);
    bg.addColorStop(0, '#18233B');
    bg.addColorStop(0.55, '#0E1526');
    bg.addColorStop(1, '#070B14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle geometric lattice lines in backdrop
    ctx.strokeStyle = 'rgba(148,184,230,0.05)';
    ctx.lineWidth = 1;
    for (var d = -540; d < W + 540; d += 64) {
      ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + 300, H); ctx.stroke();
    }

    // Board metrics (7 x 5)
    var COLS = 7, ROWS = 5, CELL = 76;
    var bx = 114, by = 78;
    var bw = COLS * CELL, bh = ROWS * CELL;

    // Brushed slate-metal outer bezel
    ctx.fillStyle = 'rgba(2,5,12,0.58)';
    roundRect(ctx, bx - 14, by - 10, bw + 34, bh + 34, 18);
    ctx.fill();
    var bezelG = ctx.createLinearGradient(bx - 16, by - 16, bx + bw + 16, by + bh + 16);
    bezelG.addColorStop(0, '#2B3A55');
    bezelG.addColorStop(0.5, '#192338');
    bezelG.addColorStop(1, '#101829');
    roundRect(ctx, bx - 16, by - 16, bw + 32, bh + 32, 16);
    ctx.fillStyle = bezelG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(186,214,255,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Recessed grid wells
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var cx = bx + c * CELL, cy = by + r * CELL;
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(10,16,30,0.72)' : 'rgba(14,22,40,0.62)';
        roundRect(ctx, cx + 4, cy + 4, CELL - 8, CELL - 8, 9);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148,178,220,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // 2. State Machine Phase Choreography (0..8s exact seamless cycle)
    // Phase 0 (0.00..0.80): Swap (2,2)<->(3,2) cleanly + highlight incoming 4-match!
    // Phase 1 (0.80..1.75): Match #1 (row 2, cols 3..6 = Cyan) links, flashes & shatters!
    // Phase 2 (1.75..2.85): Gravity Collapse #1 (cols 3..6 above row 2 drop 1 row + refill)
    // Phase 3 (2.85..3.95): Cascade Match #2 (col 4, rows 1..3 = Amber) auto-triggers + cross wave!
    // Phase 4 (3.95..5.25): Gravity Collapse #2 (col 4 refills cleanly)
    // Phase 5 (5.25..6.80): Board stabilization + Undo/Reverse crystal wave showing state restoration
    // Phase 6 (6.80..8.00): Board smoothly settles back to S0 & selector highlights (2,2)<->(3,2)
    var swapU = t < 0.80 ? easeInOutCubic(t / 0.80) : 1;
    var match1U = t >= 0.80 && t < 1.75 ? (t - 0.80) / 0.95 : -1;
    var drop1U = t >= 1.75 && t < 2.85 ? easeOutBack(clamp((t - 1.75) / 0.88, 0, 1)) : (t >= 2.85 ? 1 : 0);
    var match2U = t >= 2.85 && t < 3.95 ? (t - 2.85) / 1.10 : -1;
    var drop2U = t >= 3.95 && t < 5.25 ? easeOutBack(clamp((t - 3.95) / 0.92, 0, 1)) : (t >= 5.25 ? 1 : 0);
    var undoU = t >= 5.75 && t < 7.25 ? easeInOutCubic((t - 5.75) / 1.50) : (t >= 7.25 ? 1 : 0);

    // Clip falling tiles inside board frame
    ctx.save();
    roundRect(ctx, bx, by, bw, bh, 10);
    ctx.clip();

    // Render every gem cleanly according to phase
    var tileCX = function (col) { return bx + col * CELL + CELL * 0.5; };
    var tileCY = function (row) { return by + row * CELL + CELL * 0.5; };

    // During reset wave (undoU > 0), smoothly morph shifted columns back to exact S0
    var revertBlend = undoU;

    for (var rr = 0; rr < ROWS; rr++) {
      for (var cc = 0; cc < COLS; cc++) {
        // Handle special animated cells
        if (revertBlend < 0.5) {
          // Active swap cells (2,2) and (3,2) before match1 clears (3,2)
          if (rr === 2 && cc === 2) {
            var sx = lerp(tileCX(2), tileCX(3), swapU);
            var sy = tileCY(2) - Math.sin(swapU * Math.PI) * 10;
            if (t < 0.80) {
              drawGem(ctx, sx, sy, CELL, 0, 1 + 0.08 * Math.sin(swapU * Math.PI), 0.35);
            }
            continue;
          }
          if (rr === 2 && cc === 3) {
            var sx2 = lerp(tileCX(3), tileCX(2), swapU);
            var sy2 = tileCY(2) + Math.sin(swapU * Math.PI) * 10;
            drawGem(ctx, sx2, sy2, CELL, 1, 1, 0);
            continue;
          }

          // Match #1 cells: row 2, cols 3..6 (Cyan Octagons)
          if (rr === 2 && cc >= 3) {
            if (t < 0.80) {
              if (cc > 3) drawGem(ctx, tileCX(cc), tileCY(2), CELL, 0, 1, 0.22 + 0.18 * swapU);
            } else if (match1U >= 0) {
              var s1 = match1U < 0.55 ? 1 + 0.16 * Math.sin((match1U / 0.55) * Math.PI) : clamp(1 - (match1U - 0.55) / 0.45, 0, 1);
              drawGem(ctx, tileCX(cc), tileCY(2), CELL, 0, s1, 0.85);
            }
            continue;
          }

          // Gravity Collapse #1 for rows 0..1 in cols 3..6 (excluding col 4 during cascade #2)
          if (cc >= 3 && rr <= 1) {
            var dropRow = rr + drop1U;
            // After drop1, col 4 rows 0->1 and 1->2 join (4,3) to form 3 Amber Diamonds!
            if (cc === 4 && t >= 2.85) {
              if (match2U >= 0) {
                var s2 = match2U < 0.55 ? 1 + 0.18 * Math.sin((match2U / 0.55) * Math.PI) : clamp(1 - (match2U - 0.55) / 0.45, 0, 1);
                drawGem(ctx, tileCX(4), tileCY(rr + 1), CELL, 1, s2, 0.9);
              }
              continue;
            }
            drawGem(ctx, tileCX(cc), tileCY(dropRow), CELL, PZ_BASE[rr][cc], 1, 0);
            continue;
          }

          // Cascade #2 bottom Amber at (4,3)
          if (cc === 4 && rr === 3 && t >= 2.85) {
            if (match2U >= 0) {
              var s3 = match2U < 0.55 ? 1 + 0.18 * Math.sin((match2U / 0.55) * Math.PI) : clamp(1 - (match2U - 0.55) / 0.45, 0, 1);
              drawGem(ctx, tileCX(4), tileCY(3), CELL, 1, s3, 0.9);
            }
            continue;
          }

          // Stationary base cells
          drawGem(ctx, tileCX(cc), tileCY(rr), CELL, PZ_BASE[rr][cc], 1, 0);
        } else {
          // Restored S0 state gliding crisply back into place after state-snapshot rewind
          var settle = smoothstep(0.5, 1.0, revertBlend);
          var sc = 0.82 + 0.18 * settle;
          var flashR = (1 - settle) * 0.55;
          drawGem(ctx, tileCX(cc), tileCY(rr), CELL, PZ_BASE[rr][cc], sc, flashR);
        }
      }
    }

    // Newly spawned top-row refill gems during Collapse #1 (row 0, cols 3..6)
    if (t >= 1.75 && revertBlend < 0.5) {
      var refills1 = [2, 3, 1, 2]; // cols 3,4,5,6
      for (var ri = 0; ri < 4; ri++) {
        var rcol = 3 + ri;
        if (rcol === 4 && t >= 3.95) {
          // During Collapse #2, col 4 drops 3 spaces & refills cleanly
          var fallY = lerp(-3, 0, drop2U);
          drawGem(ctx, tileCX(4), tileCY(fallY + 0), CELL, 1, 1, 0);
          drawGem(ctx, tileCX(4), tileCY(fallY + 1), CELL, 1, 1, 0);
          drawGem(ctx, tileCX(4), tileCY(fallY + 2), CELL, 0, 1, 0);
          drawGem(ctx, tileCX(4), tileCY(fallY + 3), CELL, 1, 1, 0);
        } else {
          drawGem(ctx, tileCX(rcol), tileCY(-1 + drop1U), CELL, refills1[ri], 1, 0);
        }
      }
    }

    // Match #1 crystalline link beam + burst shards
    if (match1U >= 0) {
      var beamA = match1U < 0.6 ? 0.9 : (1 - (match1U - 0.6) / 0.4) * 0.9;
      ctx.strokeStyle = 'rgba(125,240,255,' + beamA.toFixed(3) + ')';
      ctx.lineWidth = 6 * beamA;
      ctx.beginPath();
      ctx.moveTo(tileCX(3), tileCY(2));
      ctx.lineTo(tileCX(6), tileCY(2));
      ctx.stroke();
      if (match1U > 0.42) {
        var pu = (match1U - 0.42) / 0.58;
        for (var mc = 3; mc <= 6; mc++) {
          for (var sp = 0; sp < 6; sp++) {
            var sa = (sp / 6) * TAU + mc;
            ctx.fillStyle = 'rgba(165,243,252,' + (1 - pu).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(tileCX(mc) + Math.cos(sa) * pu * 36, tileCY(2) + Math.sin(sa) * pu * 36, 3 * (1 - pu), 0, TAU);
            ctx.fill();
          }
        }
      }
    }

    // Cascade Match #2 vertical golden beam + horizontal shockwave!
    if (match2U >= 0) {
      var b2 = match2U < 0.6 ? 0.95 : (1 - (match2U - 0.6) / 0.4) * 0.95;
      ctx.strokeStyle = 'rgba(253,224,71,' + b2.toFixed(3) + ')';
      ctx.lineWidth = 7 * b2;
      ctx.beginPath();
      ctx.moveTo(tileCX(4), tileCY(1));
      ctx.lineTo(tileCX(4), tileCY(3));
      ctx.stroke();
      ctx.strokeStyle = 'rgba(254,240,138,' + ((1 - match2U) * 0.72).toFixed(3) + ')';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tileCX(4), tileCY(2), 18 + match2U * 140, 0, TAU);
      ctx.stroke();
    }

    // State-snapshot rewind luminous scanline wave (visualizing deterministic Undo/Memento!)
    if (undoU > 0 && undoU < 1) {
      var scanX = lerp(bx + bw + 30, bx - 30, undoU);
      var sg = ctx.createLinearGradient(scanX - 36, 0, scanX + 36, 0);
      sg.addColorStop(0, 'rgba(125,211,252,0)');
      sg.addColorStop(0.5, 'rgba(125,211,252,0.42)');
      sg.addColorStop(1, 'rgba(125,211,252,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(scanX - 36, by, 72, bh);
    }

    // Active Swap Selector Frame at t=0..0.85 and t=7.2..8.0 (crisp visual anchor at t=0!)
    var selAlpha = t < 0.85 ? (t < 0.65 ? 1 : 1 - (t - 0.65) / 0.20) : (t > 7.15 ? (t - 7.15) / 0.85 : 0);
    if (selAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = selAlpha;
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2.6;
      roundRect(ctx, bx + 2 * CELL + 3, by + 2 * CELL + 3, CELL * 2 - 6, CELL - 6, 12);
      ctx.stroke();
      // Crisp swap double-arrow medallion between the two gems
      var midX = bx + 3 * CELL, midY = by + 2 * CELL + CELL * 0.5;
      ctx.fillStyle = 'rgba(10,16,30,0.88)';
      ctx.beginPath(); ctx.arc(midX, midY, 13, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(midX - 6, midY - 3); ctx.lineTo(midX + 6, midY - 3); ctx.lineTo(midX + 3, midY - 6);
      ctx.moveTo(midX + 6, midY + 3); ctx.lineTo(midX - 6, midY + 3); ctx.lineTo(midX - 3, midY + 6);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // end board clip

    // 3. Right-hand Diegetic Combo & Chain Resonance Monitor (zero text!)
    var mx = 716, my = 78, mw = 134, mh = 380;
    roundRect(ctx, mx, my, mw, mh, 14);
    ctx.fillStyle = 'rgba(15,23,42,0.76)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,184,230,0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Calculate energy level synced to matches & cascades
    var charge = 0.26;
    if (t >= 0.80 && t < 2.85) charge = lerp(0.26, 0.58, smoothstep(0.80, 1.55, t));
    else if (t >= 2.85 && t < 5.75) charge = lerp(0.58, 0.94, smoothstep(2.85, 3.65, t));
    else if (t >= 5.75) charge = lerp(0.94, 0.26, smoothstep(5.75, 7.30, t));

    // Top harmonic combo rings (1 ring = ready, 2 rings = match, 3 golden rings = cascade!)
    var rcx = mx + mw * 0.5, rcy = my + 78;
    var rings = [
      { r: 42, active: charge > 0.72, col: '#FBBF24' },
      { r: 30, active: charge > 0.42, col: '#38BDF8' },
      { r: 18, active: true, col: '#A5F3FC' }
    ];
    for (var rg = 0; rg < rings.length; rg++) {
      var rk = rings[rg];
      ctx.strokeStyle = rk.active ? rk.col : 'rgba(148,163,184,0.18)';
      ctx.lineWidth = rk.active ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(rcx, rcy, rk.r, -Math.PI * 0.5, -Math.PI * 0.5 + TAU * (rk.active ? 0.85 : 1));
      ctx.stroke();
    }
    drawGlow(ctx, rcx, rcy, 36 * charge, charge > 0.7 ? 'rgba(251,191,36,0.45)' : 'rgba(56,189,248,0.38)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)');
    polygon(ctx, rcx, rcy, 8, 4, p * TAU);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Vertical 10-segment resonance prism bar
    var segs = 10;
    var litSegs = Math.round(charge * segs);
    for (var s = 0; s < segs; s++) {
      var syb = my + mh - 34 - s * 20;
      var isLit = s < litSegs;
      var col = s >= 7 ? '#FBBF24' : s >= 4 ? '#38BDF8' : '#34D399';
      roundRect(ctx, mx + 26, syb, mw - 52, 12, 4);
      ctx.fillStyle = isLit ? col : 'rgba(30,41,59,0.75)';
      ctx.fill();
      if (isLit) {
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.fillRect(mx + 30, syb + 2, mw - 60, 3);
      }
    }

    // Energy ribbons flying from match bursts into resonance monitor
    if (match1U > 0.25 && match1U < 0.95) {
      var eu1 = (match1U - 0.25) / 0.70;
      var ex = lerp(tileCX(5), rcx, easeOutCubic(eu1));
      var ey = lerp(tileCY(2), rcy, easeOutCubic(eu1)) - Math.sin(eu1 * Math.PI) * 54;
      drawGlow(ctx, ex, ey, 22, 'rgba(125,240,255,0.85)', 'rgba(56,189,248,0)', 'rgba(0,0,0,0)');
    }
    if (match2U > 0.25 && match2U < 0.95) {
      var eu2 = (match2U - 0.25) / 0.70;
      var ex2 = lerp(tileCX(4), rcx, easeOutCubic(eu2));
      var ey2 = lerp(tileCY(2), rcy, easeOutCubic(eu2)) - Math.sin(eu2 * Math.PI) * 62;
      drawGlow(ctx, ex2, ey2, 26, 'rgba(253,224,71,0.9)', 'rgba(251,146,60,0)', 'rgba(0,0,0,0)');
    }

    drawVignette(ctx, 0.42);
  }

  /* ------------------------------------------------------------------ *
   * 5. ROGUELIKE — Obsidian Vault (BSP rooms, real 2D raycast FOV &
   *    fog-of-war memory, discrete 0.8s turn stepping, enemy telegraph)
   * ------------------------------------------------------------------ */
  // 20x11 BSP-partitioned dungeon map: 1=wall/pillar, 0=floor
  var RL_MAP = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0,0,1],
    [1,1,0,1,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,1,0,0,1,0,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ];
  var RL_COLS = 20, RL_ROWS = 11, RL_TILE = 44;
  var RL_OX = (W - RL_COLS * RL_TILE) * 0.5;
  var RL_OY = (H - RL_ROWS * RL_TILE) * 0.5;

  // Closed 10-turn patrol loop in Central Pillar Hall & archways (10 * 0.8s = 8.0s exact)
  var RL_HERO_STEPS = [
    [6, 4], [7, 4], [8, 4], [9, 4], [10, 4],
    [10, 5], [9, 5], [8, 5], [7, 5], [6, 5]
  ];
  var RL_ENEMY_STEPS = [
    [12, 4], [12, 4], [11, 4], [11, 4], [11, 5],
    [12, 5], [12, 5], [12, 4], [12, 4], [12, 4]
  ];

  function rlIsWall(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= RL_COLS || ty >= RL_ROWS) return true;
    return RL_MAP[ty][tx] === 1;
  }

  function rlCastRay(ox, oy, ang, maxDist) {
    var dx = Math.cos(ang), dy = Math.sin(ang);
    var step = 4;
    for (var d = 4; d <= maxDist; d += step) {
      var x = ox + dx * d;
      var y = oy + dy * d;
      var tx = Math.floor((x - RL_OX) / RL_TILE);
      var ty = Math.floor((y - RL_OY) / RL_TILE);
      if (rlIsWall(tx, ty)) {
        // Refine 2 binary steps for razor-sharp shadow corners
        var lo = d - step, hi = d;
        for (var k = 0; k < 3; k++) {
          var mid = (lo + hi) * 0.5;
          var mtx = Math.floor((ox + dx * mid - RL_OX) / RL_TILE);
          var mty = Math.floor((oy + dy * mid - RL_OY) / RL_TILE);
          if (rlIsWall(mtx, mty)) hi = mid; else lo = mid;
        }
        return { x: ox + dx * hi, y: oy + dy * hi };
      }
    }
    return { x: ox + dx * maxDist, y: oy + dy * maxDist };
  }

  function drawRoguelike(ctx, t) {
    var p = t / LOOP;
    var turnF = t / 0.8; // 0..10
    var turnIdx = Math.floor(turnF) % 10;
    var turnFrac = turnF - Math.floor(turnF);

    // Snappy discrete turn hop (moves in first 30% of turn, holds for tactical readability!)
    var hMove = easeOutCubic(clamp(turnFrac / 0.30, 0, 1));
    var hA = RL_HERO_STEPS[turnIdx];
    var hB = RL_HERO_STEPS[(turnIdx + 1) % 10];
    var hx = RL_OX + (lerp(hA[0], hB[0], hMove) + 0.5) * RL_TILE;
    var hy = RL_OY + (lerp(hA[1], hB[1], hMove) + 0.5) * RL_TILE;
    var hHop = Math.sin(clamp(turnFrac / 0.30, 0, 1) * Math.PI) * 6;

    // Enemy reacts RIGHT AFTER hero step (0.30..0.58 of each turn!)
    var eMove = easeOutCubic(clamp((turnFrac - 0.30) / 0.28, 0, 1));
    var eA = RL_ENEMY_STEPS[turnIdx];
    var eB = RL_ENEMY_STEPS[(turnIdx + 1) % 10];
    var ex = RL_OX + (lerp(eA[0], eB[0], eMove) + 0.5) * RL_TILE;
    var ey = RL_OY + (lerp(eA[1], eB[1], eMove) + 0.5) * RL_TILE;

    // 1. Unexplored deep dungeon void
    ctx.fillStyle = '#05080F';
    ctx.fillRect(0, 0, W, H);

    // 2. Explored Fog-of-War Memory Layer (muted cool slate-blue outside active torchlight)
    for (var r = 0; r < RL_ROWS; r++) {
      for (var c = 0; c < RL_COLS; c++) {
        // Leave far bottom-right vault unexplored to show all 3 visibility states!
        if (c >= 14 && r >= 7) continue;
        var x = RL_OX + c * RL_TILE;
        var y = RL_OY + r * RL_TILE;
        if (RL_MAP[r][c] === 1) {
          ctx.fillStyle = '#121B2B';
          ctx.fillRect(x, y, RL_TILE, RL_TILE);
          ctx.fillStyle = '#1A273D';
          ctx.fillRect(x + 2, y + 2, RL_TILE - 4, RL_TILE - 10);
          ctx.strokeStyle = 'rgba(100,138,192,0.14)';
          ctx.strokeRect(x + 0.5, y + 0.5, RL_TILE - 1, RL_TILE - 1);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#0D1422' : '#0B111E';
          ctx.fillRect(x, y, RL_TILE, RL_TILE);
          ctx.strokeStyle = 'rgba(100,138,192,0.08)';
          ctx.strokeRect(x + 0.5, y + 0.5, RL_TILE - 1, RL_TILE - 1);
        }
      }
    }

    // Dimly remembered objects in explored chambers (west chest & east stairs)
    // West Armory Relic Chest at (2, 2)
    var chestX = RL_OX + 2.5 * RL_TILE, chestY = RL_OY + 2.5 * RL_TILE;
    ctx.fillStyle = '#4B3A2B';
    roundRect(ctx, chestX - 11, chestY - 8, 22, 16, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217,168,94,0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // East Staircase Portal at (17, 2)
    var stX = RL_OX + 17.5 * RL_TILE, stY = RL_OY + 2.5 * RL_TILE;
    for (var s = 0; s < 4; s++) {
      ctx.strokeStyle = 'rgba(52,211,153,' + (0.18 + s * 0.12).toFixed(2) + ')';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(stX, stY, 15 - s * 3.4, p * TAU + s * 0.7, p * TAU + s * 0.7 + Math.PI * 1.3);
      ctx.stroke();
    }

    // 3. Real 2D Raycasted Visibility Polygon (FOV) with razor-smooth pillar shadow wedges!
    var RAYS = 280;
    var FOV_R = 265 + Math.sin(t * 9) * 5;
    var poly = [];
    for (var ri = 0; ri < RAYS; ri++) {
      var ra = (ri / RAYS) * TAU;
      poly.push(rlCastRay(hx, hy, ra, FOV_R));
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (var pi = 1; pi < poly.length; pi++) ctx.lineTo(poly[pi].x, poly[pi].y);
    ctx.closePath();
    ctx.clip();

    // Lit warm torchlight stone floor inside FOV!
    for (var lr = 0; lr < RL_ROWS; lr++) {
      for (var lc = 0; lc < RL_COLS; lc++) {
        if (RL_MAP[lr][lc] === 1) continue;
        var lx = RL_OX + lc * RL_TILE;
        var ly = RL_OY + lr * RL_TILE;
        ctx.fillStyle = (lr + lc) % 2 === 0 ? '#27242C' : '#211F27';
        ctx.fillRect(lx, ly, RL_TILE, RL_TILE);
        ctx.strokeStyle = 'rgba(245,186,120,0.14)';
        ctx.lineWidth = 1;
        ctx.strokeRect(lx + 0.5, ly + 0.5, RL_TILE - 1, RL_TILE - 1);
      }
    }

    // Radial amber lantern illumination inside FOV
    var torchG = ctx.createRadialGradient(hx, hy, 8, hx, hy, FOV_R);
    torchG.addColorStop(0, 'rgba(255,208,136,0.38)');
    torchG.addColorStop(0.45, 'rgba(235,148,78,0.16)');
    torchG.addColorStop(0.82, 'rgba(92,130,190,0.05)');
    torchG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = torchG;
    ctx.fillRect(0, 0, W, H);

    // Floor Spike-Trap Rune Tile at (9, 7)
    var trX = RL_OX + 9.5 * RL_TILE, trY = RL_OY + 7.5 * RL_TILE;
    ctx.strokeStyle = 'rgba(245,158,11,0.55)';
    ctx.lineWidth = 1.4;
    polygon(ctx, trX, trY, 12, 4, 0);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath(); ctx.arc(trX, trY, 3, 0, TAU); ctx.fill();

    // Golden Relic Pedestal in North Hall (9, 1)
    var relX = RL_OX + 9.5 * RL_TILE, relY = RL_OY + 1.5 * RL_TILE;
    drawGlow(ctx, relX, relY, 26, 'rgba(251,191,36,0.45)', 'rgba(251,191,36,0)', 'rgba(0,0,0,0)');
    ctx.fillStyle = '#B45309';
    roundRect(ctx, relX - 11, relY - 8, 22, 16, 3);
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(relX - 11, relY - 2, 22, 4);

    // Enemy Attack-Telegraph Tile (crimson tactical warning square on turns 0, 2, 3!)
    var teleActive = (turnIdx === 0 || turnIdx === 2 || turnIdx === 3 || turnIdx === 4);
    if (teleActive) {
      var teleCol = Math.round((ex - RL_OX) / RL_TILE - 0.5) - 1;
      var teleRow = Math.round((ey - RL_OY) / RL_TILE - 0.5);
      var txp = RL_OX + teleCol * RL_TILE, typ = RL_OY + teleRow * RL_TILE;
      var pulse = 0.25 + 0.2 * Math.sin(p * TAU * 8);
      ctx.fillStyle = 'rgba(244,63,94,' + pulse.toFixed(3) + ')';
      ctx.fillRect(txp + 3, typ + 3, RL_TILE - 6, RL_TILE - 6);
      ctx.strokeStyle = 'rgba(251,113,133,0.85)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(txp + 4, typ + 4, RL_TILE - 8, RL_TILE - 8);
    }

    // Enemy Sentinel Automaton (drawn inside FOV clip so shadow properly conceals unseen enemies!)
    ctx.save();
    ctx.translate(ex, ey);
    drawGlow(ctx, 0, 0, 24, 'rgba(244,63,94,0.38)', 'rgba(244,63,94,0)', 'rgba(0,0,0,0)');
    polygon(ctx, 0, 0, 14, 6, Math.PI / 6);
    ctx.fillStyle = '#3B1828';
    ctx.fill();
    ctx.strokeStyle = '#FB7185';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.arc(-4, -2, 2.5, 0, TAU);
    ctx.arc(-4, 4, 2.5, 0, TAU);
    ctx.fill();
    ctx.restore();
    var enemyHp = (turnIdx >= 4 && turnIdx <= 6) ? 2 : 3;
    drawPipBar(ctx, ex, ey - 22, 3, enemyHp, 6, 2.8, 2, '#FB7185', 'rgba(15,23,42,0.8)');

    // Crescent Tactical Slash Arc on turn 4 (hero attacks sentinel!)
    if (turnIdx === 4 && turnFrac < 0.55) {
      var su = turnFrac / 0.55;
      ctx.save();
      ctx.translate((hx + ex) * 0.5, (hy + ey) * 0.5);
      ctx.strokeStyle = 'rgba(186,242,255,' + ((1 - su) * 0.95).toFixed(3) + ')';
      ctx.lineWidth = 5 * (1 - su * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, 20 + su * 10, -1.1, 1.1);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // end FOV clip

    // 4. Crisp FOV boundary rim glow & extruded lit pillar tops
    ctx.strokeStyle = 'rgba(255,204,132,0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (var bi = 1; bi < poly.length; bi++) ctx.lineTo(poly[bi].x, poly[bi].y);
    ctx.closePath();
    ctx.stroke();

    // Central stone pillar top bevels (always crisp above shadow wedge)
    var pillars = [[8,3],[11,3],[8,6],[11,6]];
    for (var pl = 0; pl < pillars.length; pl++) {
      var px = RL_OX + pillars[pl][0] * RL_TILE;
      var py = RL_OY + pillars[pl][1] * RL_TILE;
      ctx.fillStyle = '#1E2A3D';
      roundRect(ctx, px + 3, py + 3, RL_TILE - 6, RL_TILE - 6, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,206,144,0.34)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // 5. Explorer Token (lantern glow + hooded silver-blue explorer + turn energy ring)
    ctx.save();
    ctx.translate(hx, hy - hHop);
    // Subtle turn-beat ring around explorer
    ctx.strokeStyle = 'rgba(125,211,252,' + (0.65 * (1 - turnFrac)).toFixed(3) + ')';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, hHop, 14 + turnFrac * 14, 0, TAU);
    ctx.stroke();

    // Shadow on tile
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 8 + hHop, 12, 6, 0, 0, TAU);
    ctx.fill();

    // Explorer mantle & hood
    ctx.fillStyle = '#1E3A5F';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(0, -1, 6, 0, TAU);
    ctx.fill();
    // Warm held lantern orb
    drawGlow(ctx, 11, -3, 18, 'rgba(255,214,130,0.9)', 'rgba(245,158,11,0.18)', 'rgba(0,0,0,0)');
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(11, -3, 3.2, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Explorer diegetic health pips + turn-energy bar at top-left bezel (zero text)
    drawPipBar(ctx, hx, hy - 25, 4, 4, 5.5, 2.8, 1.5, '#38BDF8', 'rgba(15,23,42,0.8)');

    drawVignette(ctx, 0.50);
  }

  /* ------------------------------------------------------------------ *
   * 6. RACING — Apex Circuit (Pseudo-3D curving track, dynamic apex
   *    drift physics, tire skid marks & sparks, nitro boost & rival)
   * ------------------------------------------------------------------ */
  function drawRacing(ctx, t) {
    var p = t / LOOP;
    // Periodic road curvature & cresting hills (at t=0: sweeping right apex corner!)
    var curve = 1.45 * Math.cos(p * TAU) + 0.65 * Math.sin(p * TAU * 2);
    var boost = smoothstep(0.22, 0.32, p) * (1 - smoothstep(0.42, 0.50, p)) +
                smoothstep(0.72, 0.82, p) * (1 - smoothstep(0.92, 0.99, p));
    var driftMag = clamp(Math.abs(curve) - 0.55, 0, 1.4) / 1.4;
    var driftSign = curve >= 0 ? 1 : -1;
    var horizonY = 248 + Math.sin(p * TAU * 2) * 14;

    // 1. Sunset-to-twilight grand prix sky
    var sky = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    sky.addColorStop(0, '#091124');
    sky.addColorStop(0.46, '#1E2448');
    sky.addColorStop(0.78, '#6B3654');
    sky.addColorStop(1, '#E5804E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY + 20);

    // Setting sun disc + atmospheric bloom
    var sunX = W * 0.5 - curve * 75;
    drawGlow(ctx, sunX, horizonY - 10, 210, 'rgba(255,176,102,0.48)', 'rgba(236,92,110,0.16)', 'rgba(0,0,0,0)');
    ctx.fillStyle = '#FFE4B5';
    ctx.beginPath();
    ctx.arc(sunX, horizonY - 6, 36, 0, TAU);
    ctx.fill();

    // Parallax alpine ridge silhouette shifting with road curve
    ctx.fillStyle = '#171E36';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    for (var mx = 0; mx <= W + 60; mx += 48) {
      var sh = mx + curve * 90;
      var hgt = 18 + Math.sin(sh * 0.011) * 26 + Math.cos(sh * 0.029) * 16 + Math.abs(Math.sin(sh * 0.005)) * 22;
      ctx.lineTo(mx, horizonY + 4 - hgt);
    }
    ctx.lineTo(W, horizonY + 12);
    ctx.closePath();
    ctx.fill();

    // 2. Pseudo-3D Scanline Road Projection (horizonY -> H)
    var scrollZ = t * 14; // 112 units per 8s exact -> stripe freq integer!
    var roadStrips = 84;
    var roadH = H - horizonY;
    var prevPts = null;

    // Base ground fill
    var groundG = ctx.createLinearGradient(0, horizonY, 0, H);
    groundG.addColorStop(0, '#1A2434');
    groundG.addColorStop(1, '#0D141F');
    ctx.fillStyle = groundG;
    ctx.fillRect(0, horizonY, W, roadH);

    // Store projected centerline & widths for placing gantries, rivals, and skid marks
    function projectZ(depth01) {
      // depth01: 0 at horizon, 1 at bottom of screen
      var persp = Math.pow(depth01, 1.55);
      var y = horizonY + persp * roadH;
      var zWorld = 1.0 / (0.045 + persp * 0.955);
      var roadW = lerp(18, 690, persp);
      var xCurve = curve * Math.pow(1 - persp, 2.2) * 235;
      var cx = W * 0.5 + xCurve;
      return { y: y, cx: cx, w: roadW, z: zWorld, persp: persp };
    }

    for (var i = 0; i <= roadStrips; i++) {
      var cur = projectZ(i / roadStrips);
      if (prevPts) {
        var band = Math.floor((cur.z * 0.85 + scrollZ) * 1.0) & 1;
        // Grass / shoulder contour stripes
        ctx.fillStyle = band ? '#152232' : '#101B29';
        ctx.fillRect(0, prevPts.y, W, cur.y - prevPts.y + 1);

        // Outer glowing barrier shoulder
        var kerbW0 = prevPts.w * 0.075, kerbW1 = cur.w * 0.075;
        ctx.fillStyle = band ? '#E11D48' : '#E2E8F0';
        // Left kerb
        ctx.beginPath();
        ctx.moveTo(prevPts.cx - prevPts.w * 0.5 - kerbW0, prevPts.y);
        ctx.lineTo(prevPts.cx - prevPts.w * 0.5, prevPts.y);
        ctx.lineTo(cur.cx - cur.w * 0.5, cur.y + 0.6);
        ctx.lineTo(cur.cx - cur.w * 0.5 - kerbW1, cur.y + 0.6);
        ctx.closePath();
        ctx.fill();
        // Right kerb
        ctx.beginPath();
        ctx.moveTo(prevPts.cx + prevPts.w * 0.5, prevPts.y);
        ctx.lineTo(prevPts.cx + prevPts.w * 0.5 + kerbW0, prevPts.y);
        ctx.lineTo(cur.cx + cur.w * 0.5 + kerbW1, cur.y + 0.6);
        ctx.lineTo(cur.cx + cur.w * 0.5, cur.y + 0.6);
        ctx.closePath();
        ctx.fill();

        // Wet reflective asphalt deck
        ctx.fillStyle = band ? '#1E293B' : '#192334';
        ctx.beginPath();
        ctx.moveTo(prevPts.cx - prevPts.w * 0.5, prevPts.y);
        ctx.lineTo(prevPts.cx + prevPts.w * 0.5, prevPts.y);
        ctx.lineTo(cur.cx + cur.w * 0.5, cur.y + 0.6);
        ctx.lineTo(cur.cx - cur.w * 0.5, cur.y + 0.6);
        ctx.closePath();
        ctx.fill();

        // Ideal apex racing-line sheen + lane dashes
        if (band) {
          ctx.fillStyle = 'rgba(226,232,240,0.42)';
          var lw0 = Math.max(1, prevPts.w * 0.012);
          var lw1 = Math.max(1.5, cur.w * 0.012);
          for (var ln = -1; ln <= 1; ln += 2) {
            ctx.beginPath();
            ctx.moveTo(prevPts.cx + ln * prevPts.w * 0.17 - lw0, prevPts.y);
            ctx.lineTo(prevPts.cx + ln * prevPts.w * 0.17 + lw0, prevPts.y);
            ctx.lineTo(cur.cx + ln * cur.w * 0.17 + lw1, cur.y + 0.6);
            ctx.lineTo(cur.cx + ln * cur.w * 0.17 - lw1, cur.y + 0.6);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      prevPts = cur;
    }

    // Sunset reflection sheen down wet center asphalt
    var sheen = ctx.createLinearGradient(0, horizonY, 0, H);
    sheen.addColorStop(0, 'rgba(255,168,108,0.22)');
    sheen.addColorStop(0.55, 'rgba(120,180,255,0.06)');
    sheen.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + curve * 220 - 16, horizonY);
    ctx.lineTo(W * 0.5 + curve * 220 + 16, horizonY);
    ctx.lineTo(W * 0.5 + 180, H);
    ctx.lineTo(W * 0.5 - 180, H);
    ctx.closePath();
    ctx.fill();

    // 3. Trackside Lighting Pylons & Corner Chevron Boards rushing toward camera
    var postCount = 6;
    for (var pi = 0; pi < postCount; pi++) {
      // Exact 8s period: 3 passes per post over 8s; clamp near camera so props never collide with corner HUD
      var u = ((pi / postCount) + (p * 3)) % 1;
      if (u > 0.86) continue;
      var pr = projectZ(u);
      var sc = 0.12 + pr.persp * 1.1;
      for (var side = -1; side <= 1; side += 2) {
        var px = pr.cx + side * (pr.w * 0.5 + 24 * sc);
        var ph = 95 * sc;
        ctx.strokeStyle = 'rgba(148,163,184,' + (0.28 + pr.persp * 0.5).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1.2, 4 * sc);
        ctx.beginPath();
        ctx.moveTo(px, pr.y);
        ctx.lineTo(px, pr.y - ph);
        ctx.lineTo(px - side * 26 * sc, pr.y - ph - 6 * sc);
        ctx.stroke();
        // Overhead lamp bloom
        drawGlow(ctx, px - side * 26 * sc, pr.y - ph - 6 * sc, 24 * sc, 'rgba(147,210,255,0.62)', 'rgba(56,189,248,0)', 'rgba(0,0,0,0)');
      }
      // Corner chevron marker on outside of bend
      if (Math.abs(curve) > 0.45 && pi % 2 === 0) {
        var outSide = curve > 0 ? -1 : 1;
        var bx = pr.cx + outSide * (pr.w * 0.5 + 34 * sc);
        var bw = 22 * sc, bh = 18 * sc;
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(bx - bw * 0.5, pr.y - bh - 8 * sc, bw, bh);
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = Math.max(1.2, 2.6 * sc);
        ctx.beginPath();
        ctx.moveTo(bx - outSide * 4 * sc, pr.y - bh - 4 * sc);
        ctx.lineTo(bx + outSide * 4 * sc, pr.y - bh * 0.5 - 8 * sc);
        ctx.lineTo(bx - outSide * 4 * sc, pr.y - 12 * sc);
        ctx.stroke();
      }
    }

    // 4. Rival Sport Coupe ahead on the outside racing line!
    var rivalDepth = 0.34 + 0.14 * Math.sin(p * TAU + 0.6);
    var rProj = projectZ(rivalDepth);
    var rLane = -0.22 * Math.cos(p * TAU);
    var rx = rProj.cx + rLane * rProj.w;
    var ry = rProj.y;
    var rsc = 0.25 + rProj.persp * 0.72;
    drawCoupe(ctx, rx, ry, rsc, -curve * 0.08, '#E2E8F0', '#F43F5E', false, 0, t);

    // 5. Player Sport Coupe (dynamic drift slip angle, tire skid ribbons, sparks & nitro!)
    var carX = W * 0.5 + driftSign * driftMag * 28;
    var carY = 468;
    var slipAngle = driftSign * driftMag * 0.16;

    // Dual curved rubber tire-skid marks on asphalt during drift!
    if (driftMag > 0.12) {
      ctx.save();
      ctx.strokeStyle = 'rgba(7,10,18,' + (driftMag * 0.52).toFixed(3) + ')';
      ctx.lineWidth = 7;
      for (var tw = -42; tw <= 42; tw += 84) {
        ctx.beginPath();
        ctx.moveTo(carX + tw, carY - 2);
        ctx.quadraticCurveTo(carX + tw - driftSign * 24, carY + 34, carX + tw - driftSign * 64, H + 8);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawCoupe(ctx, carX, carY, 1.0, slipAngle, '#263650', '#38BDF8', true, boost, t);

    // Amber drift sparks shearing off rear outer tire!
    if (driftMag > 0.14) {
      var sparkX = carX - driftSign * 44;
      var sparkY = carY - 3;
      drawGlow(ctx, sparkX, sparkY, 26 * driftMag, 'rgba(251,146,60,0.42)', 'rgba(249,115,22,0)', 'rgba(0,0,0,0)');
      for (var si = 0; si < 22; si++) {
        var su = ((t * 3.5 + hash(si * 4.7)) % 1);
        var sx = sparkX - driftSign * (14 + su * 105) + (hash(si * 9.1) - 0.5) * 26;
        var sy = sparkY - su * (22 + hash(si * 6.3) * 44) + su * su * 38;
        ctx.strokeStyle = 'rgba(254,215,140,' + ((1 - su) * clamp(driftMag * 1.25, 0, 1)).toFixed(3) + ')';
        ctx.lineWidth = 2.6 * (1 - su * 0.5);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + driftSign * 12, sy + 3.5);
        ctx.stroke();
      }
    }

    // Peripheral radial speed lines during nitro boost
    if (boost > 0.08) {
      ctx.save();
      ctx.strokeStyle = 'rgba(186,230,253,' + (boost * 0.34).toFixed(3) + ')';
      ctx.lineWidth = 1.6;
      for (var sl = 0; sl < 18; sl++) {
        var a = (sl / 18) * TAU + 0.12;
        var r0 = 260 + ((t * 420 + sl * 47) % 160);
        var r1 = r0 + 75 * boost;
        ctx.beginPath();
        ctx.moveTo(W * 0.5 + Math.cos(a) * r0, H * 0.48 + Math.sin(a) * r0 * 0.65);
        ctx.lineTo(W * 0.5 + Math.cos(a) * r1, H * 0.48 + Math.sin(a) * r1 * 0.65);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6. Diegetic Minimalist Track Circuit Map (bottom-left) & Boost Arc (bottom-right) — ZERO TEXT!
    ctx.save();
    ctx.translate(82, 462);
    ctx.strokeStyle = 'rgba(148,184,220,0.34)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (var ti = 0; ti <= 48; ti++) {
      var ta = (ti / 48) * TAU;
      var tx = Math.cos(ta) * 42 + Math.sin(ta * 2) * 10;
      var ty = Math.sin(ta) * 26 + Math.cos(ta * 3) * 6;
      if (ti === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
    }
    ctx.closePath();
    ctx.stroke();
    // Moving player & rival markers on circuit
    var pa = p * TAU;
    var ptx = Math.cos(pa) * 42 + Math.sin(pa * 2) * 10;
    var pty = Math.sin(pa) * 26 + Math.cos(pa * 3) * 6;
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath(); ctx.arc(ptx, pty, 4.8, 0, TAU); ctx.fill();
    var ra = (p + 0.08) * TAU;
    ctx.fillStyle = '#FB7185';
    ctx.beginPath(); ctx.arc(Math.cos(ra) * 42 + Math.sin(ra * 2) * 10, Math.sin(ra) * 26 + Math.cos(ra * 3) * 6, 3.6, 0, TAU); ctx.fill();
    ctx.restore();

    // Curved RPM / Boost arc meter (bottom-right, pure geometric arcs)
    ctx.save();
    ctx.translate(876, 474);
    var rpm = 0.62 + boost * 0.32 + Math.sin(p * TAU * 4) * 0.05;
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 38, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
    ctx.strokeStyle = boost > 0.35 ? '#38BDF8' : '#FBBF24';
    ctx.beginPath(); ctx.arc(0, 0, 38, Math.PI * 0.85, Math.PI * 0.85 + Math.PI * 1.3 * rpm); ctx.stroke();
    ctx.restore();

    drawVignette(ctx, 0.38);
  }

  function drawCoupe(ctx, cx, cy, s, yaw, bodyCol, accentCol, isPlayer, boost, t) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.rotate(yaw);

    // Grounded contact shadow + wet asphalt tail-light reflection
    ctx.fillStyle = 'rgba(2,5,12,0.68)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 72, 16, 0, 0, TAU);
    ctx.fill();
    drawGlow(ctx, -34, 16, 28, 'rgba(244,63,94,0.22)', 'rgba(244,63,94,0)', 'rgba(0,0,0,0)');
    drawGlow(ctx, 34, 16, 28, 'rgba(244,63,94,0.22)', 'rgba(244,63,94,0)', 'rgba(0,0,0,0)');

    // Wide rear tires
    ctx.fillStyle = '#090D16';
    roundRect(ctx, -64, -18, 22, 24, 5); ctx.fill();
    roundRect(ctx, 42, -18, 22, 24, 5); ctx.fill();

    // Sculpted rear aerodynamic body
    var bg = ctx.createLinearGradient(0, -54, 0, 2);
    bg.addColorStop(0, isPlayer ? '#496387' : '#F8FAFC');
    bg.addColorStop(0.5, bodyCol);
    bg.addColorStop(1, '#0F172A');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-64, -12);
    ctx.lineTo(-56, -34);
    ctx.lineTo(-34, -52);
    ctx.lineTo(34, -52);
    ctx.lineTo(56, -34);
    ctx.lineTo(64, -12);
    ctx.lineTo(56, -2);
    ctx.lineTo(-56, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(226,232,240,0.34)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Tinted rear windshield
    ctx.fillStyle = '#0B1322';
    ctx.beginPath();
    ctx.moveTo(-36, -34);
    ctx.lineTo(-26, -48);
    ctx.lineTo(26, -48);
    ctx.lineTo(36, -34);
    ctx.closePath();
    ctx.fill();

    // Carbon rear spoiler wing
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, -56, -37, 112, 5, 2); ctx.fill();
    ctx.fillStyle = accentCol;
    ctx.fillRect(-52, -37, 104, 1.8);

    // Signature LED crimson tail-light bar + bloom
    drawGlow(ctx, -38, -22, 22, 'rgba(244,63,94,0.65)', 'rgba(244,63,94,0)', 'rgba(0,0,0,0)');
    drawGlow(ctx, 38, -22, 22, 'rgba(244,63,94,0.65)', 'rgba(244,63,94,0)', 'rgba(0,0,0,0)');
    ctx.fillStyle = '#FB7185';
    roundRect(ctx, -52, -25, 32, 6, 3); ctx.fill();
    roundRect(ctx, 20, -25, 32, 6, 3); ctx.fill();
    ctx.fillStyle = '#FFF1F2';
    ctx.fillRect(-48, -23.5, 24, 2.5);
    ctx.fillRect(24, -23.5, 24, 2.5);

    // Dual rear diffuser exhausts + cerulean nitro flame burst
    for (var ex = -20; ex <= 20; ex += 40) {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath(); ctx.arc(ex, -8, 5, 0, TAU); ctx.fill();
      if (isPlayer && boost > 0.05) {
        var fl = 14 + boost * 34 + Math.sin(t * 48 + ex) * 5;
        var ng = ctx.createLinearGradient(ex, -8, ex, -8 + fl);
        ng.addColorStop(0, '#FFFFFF');
        ng.addColorStop(0.4, '#38BDF8');
        ng.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.moveTo(ex - 4.5, -8);
        ctx.lineTo(ex, -8 + fl);
        ctx.lineTo(ex + 4.5, -8);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ *
   * 7. RHYTHM — Harmonic Highway (Exact 120 BPM / 16-beat loop,
   *    4-lane perspective glass deck, taps, chords, hold ribbons,
   *    beat-synced shockwave blooms & timing-offset needle arc)
   * ------------------------------------------------------------------ */
  // 16-beat musical chart (120 BPM => 2 beats/sec => 8.0s exact loop)
  // { b: beat in [0,16), lane: 0..3, len: hold beats, chord: bool }
  var RH_CHART = [
    { b: 0.0, lane: 0, len: 0, chord: true },
    { b: 0.0, lane: 3, len: 0, chord: true },
    { b: 0.0, lane: 2, len: 1.5, chord: false },
    { b: 1.0, lane: 1, len: 0, chord: false },
    { b: 2.0, lane: 0, len: 0, chord: false },
    { b: 2.5, lane: 1, len: 0, chord: false },
    { b: 3.0, lane: 2, len: 0, chord: false },
    { b: 3.5, lane: 3, len: 0, chord: false },
    { b: 4.0, lane: 1, len: 0, chord: true },
    { b: 4.0, lane: 2, len: 0, chord: true },
    { b: 5.0, lane: 0, len: 1.5, chord: false },
    { b: 5.5, lane: 3, len: 0, chord: false },
    { b: 6.5, lane: 2, len: 0, chord: false },
    { b: 7.0, lane: 1, len: 0, chord: false },
    { b: 8.0, lane: 0, len: 0, chord: true },
    { b: 8.0, lane: 2, len: 0, chord: true },
    { b: 8.5, lane: 3, len: 1.5, chord: false },
    { b: 9.5, lane: 1, len: 0, chord: false },
    { b: 10.5, lane: 0, len: 0, chord: false },
    { b: 11.0, lane: 2, len: 0, chord: false },
    { b: 11.5, lane: 1, len: 0, chord: false },
    { b: 12.0, lane: 1, len: 0, chord: true },
    { b: 12.0, lane: 3, len: 0, chord: true },
    { b: 13.0, lane: 2, len: 0, chord: false },
    { b: 13.5, lane: 0, len: 1.2, chord: false },
    { b: 14.5, lane: 3, len: 0, chord: false },
    { b: 15.0, lane: 2, len: 0, chord: false },
    { b: 15.5, lane: 1, len: 0, chord: false }
  ];
  var RH_COLS = ['#38BDF8', '#818CF8', '#FBBF24', '#FB7185'];

  function drawRhythm(ctx, t) {
    var p = t / LOOP;
    var beat = t * 2; // 0..16 exact
    var beatFrac = beat - Math.floor(beat);
    var beatKick = Math.pow(1 - beatFrac, 3);

    // 1. Concert-hall deep stage gradient
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#050814');
    bg.addColorStop(0.55, '#0C142B');
    bg.addColorStop(1, '#141B36');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Volumetric overhead concert spotlights swaying on rhythm
    for (var s = 0; s < 4; s++) {
      var topX = 160 + s * 213;
      var sway = Math.sin(p * TAU + s * 1.4) * 90;
      var sg = ctx.createLinearGradient(topX, 0, topX + sway, H);
      sg.addColorStop(0, s % 2 === 0 ? 'rgba(56,189,248,0.14)' : 'rgba(167,139,250,0.12)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(topX - 14, 0);
      ctx.lineTo(topX + 14, 0);
      ctx.lineTo(topX + sway + 95, H);
      ctx.lineTo(topX + sway - 95, H);
      ctx.closePath();
      ctx.fill();
    }

    // Symmetrical backdrop equalizer pillars synced to 120 BPM
    for (var eq = 0; eq < 24; eq++) {
      var ex = 44 + eq * 38;
      var distMid = Math.abs(eq - 11.5) / 11.5;
      var h = (26 + (1 - distMid) * 65) * (0.45 + 0.55 * beatKick) + Math.sin(p * TAU * 4 + eq * 0.7) * 14;
      ctx.fillStyle = eq % 2 === 0 ? 'rgba(56,189,248,0.14)' : 'rgba(129,140,248,0.14)';
      h = Math.max(1, h);
      roundRect(ctx, ex, 240 - h, 14, h, 4);
      ctx.fill();
    }

    // 2. Perspective 4-Lane Smoked-Glass Highway
    var topY = 66, botY = 496, judgeY = 434;
    var topW = 148, botW = 548;
    var judgeU = (judgeY - topY) / (botY - topY);

    function lanePos(u, laneEdge) {
      // Non-linear perspective depth mapping: u in [0..1] (0=horizon spawn, judgeU=hit line)
      var persp = Math.pow(clamp(u, 0, 1.15), 1.65);
      var y = topY + persp * (botY - topY);
      var w = lerp(topW, botW, persp);
      var x = W * 0.5 + (laneEdge - 2) * (w * 0.25);
      return { x: x, y: y, w: w * 0.25, persp: persp };
    }

    // Glass deck backing
    var deckG = ctx.createLinearGradient(0, topY, 0, botY);
    deckG.addColorStop(0, 'rgba(8,14,28,0.55)');
    deckG.addColorStop(0.5, 'rgba(13,22,42,0.86)');
    deckG.addColorStop(1, 'rgba(18,28,54,0.95)');
    ctx.fillStyle = deckG;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - topW * 0.5, topY);
    ctx.lineTo(W * 0.5 + topW * 0.5, topY);
    ctx.lineTo(W * 0.5 + botW * 0.5, botY);
    ctx.lineTo(W * 0.5 - botW * 0.5, botY);
    ctx.closePath();
    ctx.fill();

    // Active receptor lane illumination pillars when hit or held!
    var laneEnergy = [0, 0, 0, 0];
    for (var ni = 0; ni < RH_CHART.length; ni++) {
      var n = RH_CHART[ni];
      var since = (beat - n.b + 16) % 16;
      if (since < 0.45) laneEnergy[n.lane] = Math.max(laneEnergy[n.lane], 1 - since / 0.45);
      if (n.len > 0 && since >= 0 && since <= n.len) laneEnergy[n.lane] = Math.max(laneEnergy[n.lane], 0.85);
    }

    for (var ln = 0; ln < 4; ln++) {
      if (laneEnergy[ln] > 0.02) {
        var tL = lanePos(0, ln), tR = lanePos(0, ln + 1);
        var bL = lanePos(judgeU, ln), bR = lanePos(judgeU, ln + 1);
        var lg = ctx.createLinearGradient(0, topY, 0, judgeY);
        lg.addColorStop(0, 'rgba(0,0,0,0)');
        lg.addColorStop(1, RH_COLS[ln]);
        ctx.save();
        ctx.globalAlpha = laneEnergy[ln] * 0.28;
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(tL.x, tL.y); ctx.lineTo(tR.x, tR.y);
        ctx.lineTo(bR.x, bR.y); ctx.lineTo(bL.x, bL.y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Metallic highway rails & dividers
    for (var e = 0; e <= 4; e++) {
      var p0 = lanePos(0, e), p1 = lanePos(1, e);
      ctx.strokeStyle = (e === 0 || e === 4) ? 'rgba(148,204,255,0.45)' : 'rgba(148,184,230,0.16)';
      ctx.lineWidth = (e === 0 || e === 4) ? 2.4 : 1.2;
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    }

    // Beat grid lines scrolling strictly synced to 120 BPM (visible window = 4.0 beats)
    var VIS_BEATS = 4.0;
    for (var gb = 0; gb < 5; gb++) {
      var deltaB = gb - beatFrac; // beats remaining until judgment line
      if (deltaB < -0.3 || deltaB > VIS_BEATS) continue;
      var uLine = Math.pow(clamp(1 - deltaB / VIS_BEATS, 0, 1.08), 1 / 1.65);
      // Directly map linear travel in perspective screen ratio
      var uLinear = 1 - deltaB / VIS_BEATS;
      var lp = lanePos(Math.pow(clamp(uLinear, 0, 1.05), 0.72), 0);
      var rp = lanePos(Math.pow(clamp(uLinear, 0, 1.05), 0.72), 4);
      var isMeasure = ((Math.floor(beat) + gb) % 4) === 0;
      ctx.strokeStyle = isMeasure ? 'rgba(186,230,253,0.34)' : 'rgba(148,184,230,0.13)';
      ctx.lineWidth = isMeasure ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(lp.x, lp.y); ctx.lineTo(rp.x, rp.y); ctx.stroke();
    }

    // Helper mapping beat delta (0 at judgment line, VIS_BEATS at top) to perspective u
    function beatDeltaToU(db) {
      var lin = clamp(1 - db / VIS_BEATS, 0, 1.06);
      return lin * judgeU;
    }

    // 3. Draw approaching Notes (Hold ribbons, Chord sync bars, Tap glass bars)
    // First: Chord horizontal sync connector bars matched to exact lane pairs!
    var chordPairs = [[0, 0, 3], [4, 1, 2], [8, 0, 2], [12, 1, 3]];
    for (var ci = 0; ci < chordPairs.length; ci++) {
      var cdb = (chordPairs[ci][0] - beat + 16) % 16;
      if (cdb > 0.02 && cdb < VIS_BEATS) {
        var cu = beatDeltaToU(cdb);
        var cl = lanePos(cu, chordPairs[ci][1] + 0.5), cr = lanePos(cu, chordPairs[ci][2] + 0.5);
        ctx.strokeStyle = 'rgba(255,255,255,0.58)';
        ctx.lineWidth = 2.2 * (0.4 + cl.persp);
        ctx.beginPath(); ctx.moveTo(cl.x, cl.y); ctx.lineTo(cr.x, cr.y); ctx.stroke();
      }
    }

    // Second: Hold ribbons & Note heads
    for (var i = 0; i < RH_CHART.length; i++) {
      var note = RH_CHART[i];
      var db = (note.b - beat + 16) % 16;
      if (db > 14) db -= 16; // handle active hold tail right across 0/16 wrap!
      var col = RH_COLS[note.lane];

      // Draw hold-note translucent energy ribbon
      if (note.len > 0) {
        var headDb = Math.max(0, db);
        var tailDb = db + note.len;
        if (tailDb > 0 && headDb < VIS_BEATS) {
          var uH = beatDeltaToU(clamp(headDb, 0, VIS_BEATS));
          var uT = beatDeltaToU(clamp(tailDb, 0, VIS_BEATS));
          var hL = lanePos(uH, note.lane + 0.24), hR = lanePos(uH, note.lane + 0.76);
          var tL = lanePos(uT, note.lane + 0.24), tR = lanePos(uT, note.lane + 0.76);
          ctx.save();
          ctx.globalAlpha = 0.52;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(tL.x, tL.y); ctx.lineTo(tR.x, tR.y);
          ctx.lineTo(hR.x, hR.y); ctx.lineTo(hL.x, hL.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw tap / hold head note bar approaching judgment line
      if (db >= -0.04 && db < VIS_BEATS) {
        var nu = beatDeltaToU(Math.max(0, db));
        var np = lanePos(nu, note.lane + 0.5);
        var nw = np.w * 0.78;
        var nh = 6 + np.persp * 11;
        drawGlow(ctx, np.x, np.y, nw * 0.52, col + '55', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)');
        roundRect(ctx, np.x - nw * 0.5, np.y - nh * 0.5, nw, nh, 4);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, np.x - nw * 0.42, np.y - nh * 0.24, nw * 0.84, nh * 0.36, 2);
        ctx.fill();
      }
    }

    // 4. Judgment Line + 4 Glass Receptors + Impact Shockwaves!
    var jlL = lanePos(judgeU, 0), jlR = lanePos(judgeU, 4);
    ctx.strokeStyle = 'rgba(224,242,254,0.88)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(jlL.x - 10, jlL.y); ctx.lineTo(jlR.x + 10, jlR.y); ctx.stroke();

    for (var rl = 0; rl < 4; rl++) {
      var rp = lanePos(judgeU, rl + 0.5);
      var en = laneEnergy[rl];
      var rw = rp.w * 0.80, rh = 18;
      roundRect(ctx, rp.x - rw * 0.5, rp.y - rh * 0.5, rw, rh, 5);
      ctx.fillStyle = en > 0.15 ? RH_COLS[rl] : 'rgba(15,23,42,0.88)';
      ctx.fill();
      ctx.strokeStyle = en > 0.15 ? '#FFFFFF' : RH_COLS[rl];
      ctx.lineWidth = 2;
      ctx.stroke();

      // Impact concentric ring + rising diamond sparks on active hit!
      if (en > 0.08) {
        var inv = 1 - en;
        drawGlow(ctx, rp.x, rp.y, 56 * en, 'rgba(255,255,255,0.72)', RH_COLS[rl] + '55', 'rgba(0,0,0,0)');
        ctx.strokeStyle = RH_COLS[rl];
        ctx.globalAlpha = en * 0.9;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, 22 + inv * 48, 8 + inv * 17, 0, 0, TAU);
        ctx.stroke();
        // Rising harmonic sparks
        for (var sk = 0; sk < 5; sk++) {
          var sx = rp.x + (sk - 2) * (10 + inv * 14);
          var sy = rp.y - 10 - inv * (38 + (sk % 3) * 14);
          ctx.fillStyle = '#FFFFFF';
          polygon(ctx, sx, sy, 3.2 * en, 4, 0);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    // 5. Left Harmonic Sync Bar & Right Precision Timing Needle Arc (zero text!)
    // Left pulse meter
    ctx.save();
    roundRect(ctx, 74, 152, 22, 236, 11);
    ctx.fillStyle = 'rgba(15,23,42,0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,184,230,0.22)';
    ctx.stroke();
    var fillH = 148 + beatKick * 54;
    var mg = ctx.createLinearGradient(0, 388 - fillH, 0, 388);
    mg.addColorStop(0, '#FBBF24');
    mg.addColorStop(0.5, '#38BDF8');
    mg.addColorStop(1, '#818CF8');
    roundRect(ctx, 79, 384 - fillH, 12, fillH, 6);
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.restore();

    // Right precision timing offset dial (architectural semicircular early/on-beat/late oscilloscope)
    ctx.save();
    ctx.translate(852, 294);
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 50, -Math.PI * 0.88, -Math.PI * 0.12); ctx.stroke();
    // Subtle precision graduation ticks
    for (var tk = -4; tk <= 4; tk++) {
      var ta = -Math.PI * 0.5 + tk * 0.25;
      ctx.strokeStyle = tk === 0 ? 'rgba(52,211,153,0.9)' : 'rgba(148,184,230,0.34)';
      ctx.lineWidth = tk === 0 ? 2.4 : 1.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ta) * 41, Math.sin(ta) * 41);
      ctx.lineTo(Math.cos(ta) * 56, Math.sin(ta) * 56);
      ctx.stroke();
    }
    // Tight sweet-spot emerald-cyan center band
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.arc(0, 0, 50, -Math.PI * 0.57, -Math.PI * 0.43); ctx.stroke();
    // Live synced precision needle quivering cleanly in sweet spot on every hit!
    var needleAng = -Math.PI * 0.5 + Math.sin(p * TAU * 8) * 0.08 * (1 - beatKick * 0.7);
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(needleAng) * 46, Math.sin(needleAng) * 46);
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, TAU); ctx.fill();
    // Upper semicircular tempo pulse arc around dial
    ctx.strokeStyle = 'rgba(56,189,248,' + (beatKick * 0.58).toFixed(3) + ')';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, 58 + (1 - beatKick) * 14, -Math.PI * 0.88, -Math.PI * 0.12); ctx.stroke();
    ctx.restore();

    drawVignette(ctx, 0.44);
  }

  /* ------------------------------------------------------------------ *
   * 8. STRATEGY — Hex Dominion (Isometric elevated hex island, Dijkstra
   *    reachable overlay, A* curved path, cover shields, turn-based strike)
   * ------------------------------------------------------------------ */
  // 8x6 hex terrain: 0=water, 1=plain, 2=highland, 3=ridge obstacle, 4=stone bridge
  var ST_GRID = [
    [0, 1, 2, 2, 0, 1, 2, 0],
    [1, 1, 2, 1, 0, 1, 2, 2],
    [1, 2, 3, 1, 4, 1, 1, 2],
    [1, 1, 1, 1, 0, 1, 3, 1],
    [0, 1, 1, 2, 0, 2, 1, 1],
    [0, 0, 1, 1, 0, 1, 1, 0]
  ];
  var ST_HEX_RX = 51, ST_HEX_RY = 30;

  function hexCenter(col, row, elev) {
    var x = 204 + col * (ST_HEX_RX * 1.54);
    var y = 114 + row * (ST_HEX_RY * 1.92) + (col % 2 === 1 ? ST_HEX_RY * 0.96 : 0);
    return { x: x, y: y - (elev || 0) * 11 };
  }

  function hexPoly(ctx, cx, cy, rx, ry) {
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * TAU;
      var px = cx + Math.cos(a) * rx;
      var py = cy + Math.sin(a) * ry;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawIsoHexTile(ctx, col, row, type, t) {
    var elev = type === 0 ? -0.3 : type === 2 ? 1.1 : type === 3 ? 1.8 : type === 4 ? 0.5 : 0.4;
    var c = hexCenter(col, row, elev);
    var depth = type === 0 ? 8 : (14 + elev * 10);

    var topCol, sideL, sideR, strokeCol;
    if (type === 0) {
      topCol = '#0E2438'; sideL = '#091827'; sideR = '#07121E'; strokeCol = 'rgba(56,189,248,0.16)';
    } else if (type === 1) {
      topCol = '#1F3542'; sideL = '#152530'; sideR = '#101C26'; strokeCol = 'rgba(148,196,225,0.22)';
    } else if (type === 2) {
      topCol = '#264440'; sideL = '#19302E'; sideR = '#122423'; strokeCol = 'rgba(110,231,183,0.24)';
    } else if (type === 3) {
      topCol = '#3A475C'; sideL = '#263142'; sideR = '#1A2331'; strokeCol = 'rgba(203,213,225,0.34)';
    } else {
      topCol = '#364454'; sideL = '#222D3A'; sideR = '#18202B'; strokeCol = 'rgba(251,191,36,0.35)';
    }

    // Extruded bottom 3D bevel walls (visible front 3 edges: vertices 0->1->2->3)
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * TAU;
      pts.push([c.x + Math.cos(a) * ST_HEX_RX, c.y + Math.sin(a) * ST_HEX_RY]);
    }
    for (var e = 0; e < 3; e++) {
      ctx.fillStyle = e === 0 ? sideR : e === 1 ? sideL : sideR;
      ctx.beginPath();
      ctx.moveTo(pts[e][0], pts[e][1]);
      ctx.lineTo(pts[e + 1][0], pts[e + 1][1]);
      ctx.lineTo(pts[e + 1][0], pts[e + 1][1] + depth);
      ctx.lineTo(pts[e][0], pts[e][1] + depth);
      ctx.closePath();
      ctx.fill();
    }

    // Top hex face
    hexPoly(ctx, c.x, c.y, ST_HEX_RX, ST_HEX_RY);
    ctx.fillStyle = topCol;
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Subtle water shimmer or stone ridge monolith detail
    if (type === 0) {
      var sh = Math.sin((t / LOOP) * TAU * 2 + col * 1.1 + row * 1.7) * 0.5 + 0.5;
      ctx.strokeStyle = 'rgba(125,211,252,' + (0.06 + sh * 0.14).toFixed(3) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(c.x - 14, c.y); ctx.lineTo(c.x + 14, c.y);
      ctx.stroke();
    } else if (type === 3) {
      // Faceted basalt cover monolith
      ctx.fillStyle = '#4A5B73';
      ctx.beginPath();
      ctx.moveTo(c.x, c.y - 26);
      ctx.lineTo(c.x + 18, c.y - 6);
      ctx.lineTo(c.x + 12, c.y + 8);
      ctx.lineTo(c.x - 15, c.y + 6);
      ctx.lineTo(c.x - 18, c.y - 9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(226,232,240,0.42)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (type === 4) {
      // Fortified stone bridge planks & warm amber beacon rails over river chokepoint
      ctx.strokeStyle = 'rgba(251,191,36,0.58)';
      ctx.lineWidth = 1.6;
      for (var bp = -18; bp <= 18; bp += 9) {
        ctx.beginPath();
        ctx.moveTo(c.x + bp, c.y - 14);
        ctx.lineTo(c.x + bp, c.y + 14);
        ctx.stroke();
      }
    }
    return c;
  }

  function drawTacticsPiece(ctx, x, y, team, archetype, hp, maxHp, selected) {
    ctx.save();
    ctx.translate(x, y);
    var pri = team === 0 ? '#38BDF8' : '#FB7185';
    var hi = team === 0 ? '#E0F2FE' : '#FFE4E6';
    var dark = team === 0 ? '#163A59' : '#4C1728';

    if (selected) {
      drawGlow(ctx, 0, -6, 36, 'rgba(56,189,248,0.45)', 'rgba(56,189,248,0)', 'rgba(0,0,0,0)');
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 12, 0, 0, TAU);
      ctx.stroke();
    }

    // Weighted tabletop base plinth
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath(); ctx.ellipse(0, 5, 18, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.ellipse(0, 1, 16, 8.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = pri;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Sculpted chess-like architectural tactical figure (distinct per archetype!)
    if (archetype === 'recon') {
      // Sleek forward-angled chevron lance piece
      ctx.fillStyle = pri;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(11, -10);
      ctx.lineTo(6, 0);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-11, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hi;
      ctx.beginPath();
      ctx.moveTo(0, -30); ctx.lineTo(5, -14); ctx.lineTo(0, -10); ctx.lineTo(-5, -14);
      ctx.closePath();
      ctx.fill();
    } else if (archetype === 'vanguard') {
      // Heavy twin-shouldered shield tower piece
      ctx.fillStyle = pri;
      roundRect(ctx, -11, -28, 22, 27, 4); ctx.fill();
      ctx.fillStyle = hi;
      roundRect(ctx, -6, -24, 12, 10, 2); ctx.fill();
    } else {
      // Long-range tripod / turret piece
      ctx.fillStyle = pri;
      ctx.beginPath();
      ctx.moveTo(-12, 0); ctx.lineTo(-7, -24); ctx.lineTo(7, -24); ctx.lineTo(12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hi;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(team === 0 ? 15 : -15, -30); ctx.stroke();
    }

    // Diegetic strength pips above piece
    drawPipBar(ctx, 0, -44, maxHp, hp, 6.5, 3, 2, pri, 'rgba(15,23,42,0.85)');
    ctx.restore();
  }

  function drawStrategy(ctx, t) {
    var p = t / LOOP;

    // 1. Tactical war-room architectural table backdrop
    var bg = ctx.createRadialGradient(480, 250, 60, 480, 270, 560);
    bg.addColorStop(0, '#132136');
    bg.addColorStop(0.65, '#0B1322');
    bg.addColorStop(1, '#060A13');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle polar tactical compass arcs on table surface
    ctx.strokeStyle = 'rgba(125,211,252,0.06)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(480, 286, 420, 215, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(480, 286, 360, 180, 0, 0, TAU); ctx.stroke();

    // 2. Render isometric hex archipelago (back-to-front by row, then col parity!)
    var tileCenters = [];
    for (var r = 0; r < 6; r++) {
      tileCenters[r] = [];
      for (var pass = 0; pass < 2; pass++) {
        for (var c = 0; c < 8; c++) {
          if (c % 2 !== pass) continue;
          tileCenters[r][c] = drawIsoHexTile(ctx, c, r, ST_GRID[r][c], t);
        }
      }
    }

    // Helper for tile center lookup
    function tc(col, row) { return tileCenters[row][col]; }

    // 3. Tactical Overlays: Dijkstra Reachable Movement Range + Enemy Threat Zone!
    // Planning phase active prominently at t=0..2.1s and gently returning at t=6.9..8.0s
    var planAlpha = t < 2.1 ? (t < 1.75 ? 1 : 1 - (t - 1.75) / 0.35) : (t > 6.9 ? (t - 6.9) / 1.1 : 0.14);
    var reachable = [[1,3],[2,3],[3,3],[3,2],[2,4],[3,4],[1,2],[1,4],[4,2]];
    var overlayPulse = 0.72 + 0.28 * Math.sin(p * TAU * 4);

    ctx.save();
    for (var ri = 0; ri < reachable.length; ri++) {
      var rh = tc(reachable[ri][0], reachable[ri][1]);
      hexPoly(ctx, rh.x, rh.y, ST_HEX_RX * 0.88, ST_HEX_RY * 0.86);
      ctx.fillStyle = 'rgba(56,189,248,' + (0.19 * planAlpha * overlayPulse).toFixed(3) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(125,211,252,' + (0.58 * planAlpha).toFixed(3) + ')';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Enemy crimson overwatch threat tiles around bridge & east flank
    var threat = [[4,2],[5,2],[5,1],[5,3]];
    for (var ti = 0; ti < threat.length; ti++) {
      var th = tc(threat[ti][0], threat[ti][1]);
      hexPoly(ctx, th.x, th.y, ST_HEX_RX * 0.84, ST_HEX_RY * 0.82);
      ctx.strokeStyle = 'rgba(251,113,133,' + (0.48 * (0.6 + 0.4 * Math.sin(p * TAU * 4))).toFixed(3) + ')';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Subtle geometric Cover Shield indicator on flanking high-ground hex (3,2) next to boulder (2,2)!
    var covH = tc(3, 2);
    ctx.save();
    ctx.translate(covH.x - 24, covH.y - 6);
    ctx.fillStyle = 'rgba(110,231,183,' + (0.35 + 0.35 * planAlpha).toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(8, -6); ctx.lineTo(6, 5); ctx.lineTo(0, 10); ctx.lineTo(-6, 5); ctx.lineTo(-8, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. A* Path Preview (curling around obstacle ridge (2,2) from (1,3) -> (2,3) -> (3,3) -> (3,2)!)
    var aStarPath = [tc(1, 3), tc(2, 3), tc(3, 3), tc(3, 2)];
    if (planAlpha > 0.25) {
      ctx.save();
      ctx.globalAlpha = planAlpha;
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = -t * 36;
      ctx.beginPath();
      ctx.moveTo(aStarPath[0].x, aStarPath[0].y);
      for (var ap = 1; ap < aStarPath.length; ap++) ctx.lineTo(aStarPath[ap].x, aStarPath[ap].y);
      ctx.stroke();
      ctx.setLineDash([]);
      // Waypoint hex rings & destination reticle
      for (var wp = 1; wp < aStarPath.length; wp++) {
        ctx.fillStyle = wp === aStarPath.length - 1 ? '#E0F2FE' : '#38BDF8';
        ctx.beginPath(); ctx.arc(aStarPath[wp].x, aStarPath[wp].y, wp === aStarPath.length - 1 ? 5.5 : 3.5, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    // 5. Animated Turn Choreography across 8 seconds
    // Recon piece moves along A* path during t=2.0..3.6, fires at t=3.7..4.8, returns smoothly at t=6.6..7.8
    function interpPath(path, u) {
      var segs = path.length - 1;
      var scaled = clamp(u, 0, 1) * segs;
      var idx = Math.min(segs - 1, Math.floor(scaled));
      var frac = easeInOutCubic(scaled - idx);
      return {
        x: lerp(path[idx].x, path[idx + 1].x, frac),
        y: lerp(path[idx].y, path[idx + 1].y, frac) - Math.sin(frac * Math.PI) * 10
      };
    }

    var reconPos;
    if (t < 2.0) reconPos = aStarPath[0];
    else if (t < 3.6) reconPos = interpPath(aStarPath, (t - 2.0) / 1.6);
    else if (t < 6.6) reconPos = aStarPath[3];
    else if (t < 7.8) reconPos = interpPath(aStarPath, 1 - (t - 6.6) / 1.2);
    else reconPos = aStarPath[0];

    // Enemy Raider counter-flanks along southern highland (6,4) <-> (5,4) during enemy turn (t=5.0..6.5)
    var raiderA = tc(6, 4), raiderB = tc(5, 4);
    var rU = t < 5.0 ? 0 : (t < 5.7 ? easeInOutCubic((t - 5.0) / 0.7) : (t < 6.8 ? 1 : 1 - easeInOutCubic(clamp((t - 6.8) / 1.0, 0, 1))));
    var raiderPos = { x: lerp(raiderA.x, raiderB.x, rU), y: lerp(raiderA.y, raiderB.y, rU) };

    var pVanguard = tc(2, 1);
    var pArty = tc(1, 1);
    var eBastion = tc(5, 2);
    var eCommand = tc(6, 1);

    // Enemy Bastion HP drops from 3 -> 2 right when Azure strike lands (t=4.2..7.2)
    var bastionHp = (t >= 4.25 && t < 7.3) ? 2 : 3;

    // Draw all tactical pieces sorted by Y for crisp isometric depth
    var units = [
      { x: pArty.x, y: pArty.y, team: 0, arch: 'artillery', hp: 3, max: 3, sel: false },
      { x: pVanguard.x, y: pVanguard.y, team: 0, arch: 'vanguard', hp: 3, max: 3, sel: false },
      { x: eCommand.x, y: eCommand.y, team: 1, arch: 'artillery', hp: 3, max: 3, sel: false },
      { x: eBastion.x, y: eBastion.y, team: 1, arch: 'vanguard', hp: bastionHp, max: 3, sel: false },
      { x: reconPos.x, y: reconPos.y, team: 0, arch: 'recon', hp: 3, max: 3, sel: t < 5.0 || t > 7.2 },
      { x: raiderPos.x, y: raiderPos.y, team: 1, arch: 'recon', hp: 3, max: 3, sel: t >= 5.0 && t <= 6.8 }
    ];
    units.sort(function (a, b) { return a.y - b.y; });
    for (var ui = 0; ui < units.length; ui++) {
      var u = units[ui];
      drawTacticsPiece(ctx, u.x, u.y, u.team, u.arch, u.hp, u.max, u.sel);
    }

    // 6. Tactical Strike Arc (Azure Recon -> Vermilion Bastion, t=3.7..4.85)
    if (t >= 3.7 && t < 4.85) {
      var su = (t - 3.7) / 1.15;
      var sx0 = reconPos.x, sy0 = reconPos.y - 22;
      var sx1 = eBastion.x, sy1 = eBastion.y - 18;
      // High-ground targeting arc
      ctx.strokeStyle = 'rgba(125,211,252,0.45)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.quadraticCurveTo((sx0 + sx1) * 0.5, Math.min(sy0, sy1) - 68, sx1, sy1);
      ctx.stroke();
      ctx.setLineDash([]);

      if (su < 0.55) {
        var bu = su / 0.55;
        var bx = lerp(sx0, sx1, bu);
        var by = lerp(sy0, sy1, bu) - 4 * 34 * bu * (1 - bu);
        drawGlow(ctx, bx, by, 20, 'rgba(186,242,255,0.9)', 'rgba(56,189,248,0)', 'rgba(0,0,0,0)');
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, TAU); ctx.fill();
      } else {
        var iu = (su - 0.55) / 0.45;
        drawGlow(ctx, sx1, sy1, 24 + iu * 28, 'rgba(125,211,252,' + ((1 - iu) * 0.72).toFixed(3) + ')', 'rgba(56,189,248,0)', 'rgba(0,0,0,0)');
        ctx.strokeStyle = 'rgba(224,242,254,' + ((1 - iu) * 0.9).toFixed(3) + ')';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(sx1, sy1, 8 + iu * 34, 0, TAU); ctx.stroke();
      }
    }

    // Enemy counter-fire deflected by Azure hexagonal barrier (t=5.7..6.7)
    if (t >= 5.7 && t < 6.7) {
      var cu = (t - 5.7) / 1.0;
      var cx0 = raiderPos.x, cy0 = raiderPos.y - 20;
      var cx1 = reconPos.x, cy1 = reconPos.y - 16;
      if (cu < 0.55) {
        var cbu = cu / 0.55;
        var pbx = lerp(cx0, cx1, cbu), pby = lerp(cy0, cy1, cbu) - 4 * 26 * cbu * (1 - cbu);
        drawGlow(ctx, pbx, pby, 16, 'rgba(251,113,133,0.85)', 'rgba(244,63,94,0)', 'rgba(0,0,0,0)');
      } else {
        var shU = (cu - 0.55) / 0.45;
        ctx.strokeStyle = 'rgba(110,231,183,' + ((1 - shU) * 0.9).toFixed(3) + ')';
        ctx.lineWidth = 2.6;
        polygon(ctx, cx1 + 12, cy1, 18 + shU * 10, 6, 0);
        ctx.stroke();
      }
    }

    // 7. Diegetic Top Turn-Phase Pip Indicator (Azure Turn vs Vermilion Turn — zero text!)
    var isEnemyTurn = t >= 5.0 && t < 6.9;
    ctx.save();
    roundRect(ctx, W * 0.5 - 64, 24, 128, 16, 8);
    ctx.fillStyle = 'rgba(10,16,30,0.75)';
    ctx.fill();
    ctx.strokeStyle = isEnemyTurn ? 'rgba(251,113,133,0.48)' : 'rgba(56,189,248,0.48)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Phase progress dots (4 azure phases, 2 vermilion phases)
    var phaseIdx = Math.min(5, Math.floor((t / LOOP) * 6));
    for (var pd = 0; pd < 6; pd++) {
      var dx = W * 0.5 - 45 + pd * 18;
      var isRed = pd >= 4;
      ctx.fillStyle = pd === phaseIdx
        ? (isRed ? '#FB7185' : '#38BDF8')
        : pd < phaseIdx
          ? (isRed ? 'rgba(251,113,133,0.45)' : 'rgba(56,189,248,0.45)')
          : 'rgba(148,163,184,0.22)';
      ctx.beginPath();
      ctx.arc(dx, 32, pd === phaseIdx ? 4.4 : 3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    drawVignette(ctx, 0.42);
  }

  /* ------------------------------------------------------------------ *
   * Dispatcher & Global Registration
   * ------------------------------------------------------------------ */
  var RENDERERS = {
    platformer: drawPlatformer,
    shooter: drawShooter,
    defense: drawDefense,
    puzzle: drawPuzzle,
    roguelike: drawRoguelike,
    racing: drawRacing,
    rhythm: drawRhythm,
    strategy: drawStrategy
  };

  function PX_GENRE_DRAW(ctx, id, t) {
    if (!ctx) return;
    var raw = typeof t === 'number' && isFinite(t) ? t : 0;
    var time = ((raw % LOOP) + LOOP) % LOOP;
    var fn = RENDERERS[id] || RENDERERS.platformer;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    fn(ctx, time);
    ctx.restore();
  }

  global.PX_GENRE_DRAW = PX_GENRE_DRAW;
})(typeof window !== 'undefined' ? window : globalThis);
