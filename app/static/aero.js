(function () {
  const field = document.getElementById("aero-leaf-field");
  if (!field) return;
  const diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- gradien & filter SVG untuk daun melayang ----------
  const defs = document.createElement("div");
  defs.setAttribute("aria-hidden", "true");
  defs.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  function grad(id, c0, c1, c2) {
    return (
      '<linearGradient id="' + id + '" x1="0" y1="1" x2="1" y2="0">' +
      '<stop offset="0" stop-color="' + c0 + '"/>' +
      '<stop offset=".5" stop-color="' + c1 + '"/>' +
      '<stop offset="1" stop-color="' + c2 + '"/>' +
      "</linearGradient>"
    );
  }
  defs.innerHTML =
    '<svg width="0" height="0"><defs>' +
    grad("gAtas0", "#f4ff9c", "#9be83e", "#38a822") +
    grad("gBawah0", "#c9f062", "#5dbb2a", "#1f7e18") +
    grad("gAtas1", "#d8f996", "#60cb4e", "#1b964e") +
    grad("gBawah1", "#a3e26e", "#35a740", "#106936") +
    grad("gAtas2", "#b8ea68", "#4cb032", "#16701d") +
    grad("gBawah2", "#88c84a", "#2e8928", "#0d5517") +
    '<linearGradient id="gSinar" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity=".34"/>' +
      '<stop offset=".55" stop-color="#e8faff" stop-opacity=".1"/>' +
      '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<linearGradient id="gKilau" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".75"/>' +
      '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
    "</linearGradient>" +
    '<radialGradient id="gTetes" cx=".5" cy=".42" r=".58">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".35"/>' +
      '<stop offset=".55" stop-color="#e9ffe0" stop-opacity=".14"/>' +
      '<stop offset=".82" stop-color="#06401c" stop-opacity=".55"/>' +
      '<stop offset="1" stop-color="#fff" stop-opacity=".62"/>' +
    "</radialGradient>" +
    '<clipPath id="cDaun"><path d="M14 96C24 52 100 14 192 16C168 74 80 112 14 96Z"/></clipPath>' +
    '<filter id="fSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="fTekstur" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 .05  0 0 0 0 .3  0 0 0 0 .05  0 0 0 .5 -.12" result="m"/>' +
      '<feComposite in="m" in2="SourceGraphic" operator="in"/>' +
    "</filter>" +
    "</defs></svg>";
  field.appendChild(defs);

  function acak(seed) {
    let x = seed * 9301 + 49297;
    return function () {
      x = (x * 9301 + 49297) % 233280;
      return x / 233280;
    };
  }

  // ---------- Sinar matahari lembut ----------
  const rays = document.createElement("div");
  rays.className = "aero-sunbeams";
  rays.innerHTML =
    '<svg viewBox="0 0 1000 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
    '<polygon points="0,0 260,0 640,700 320,700" fill="url(#gSinar)"/>' +
    '<polygon points="120,0 360,0 860,700 580,700" fill="url(#gSinar)" opacity=".7"/>' +
    '<polygon points="0,80 140,0 420,700 120,700" fill="url(#gSinar)" opacity=".55"/>' +
    "</svg>";
  field.appendChild(rays);

  // =========================================================================
  // RENDERER BOTANI REALISTIS BERBASIS CANVAS (KULIT KAYU, RANTING & KANOPI)
  // =========================================================================
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function gambarDaunCanvas(ctx, len, wid, light, hasDew) {
    ctx.save();
    ctx.shadowColor = "rgba(5, 32, 10, 0.34)";
    ctx.shadowBlur = len * 0.22;
    ctx.shadowOffsetX = len * 0.05;
    ctx.shadowOffsetY = len * 0.1;

    ctx.strokeStyle = light > 0.65 ? "#6b9928" : "#3a5c18";
    ctx.lineWidth = Math.max(1, len * 0.045);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-len * 0.12, 0);
    ctx.quadraticCurveTo(-len * 0.04, -wid * 0.04, 0, 0);
    ctx.stroke();

    let cTop0, cTop1, cBot0, cBot1, cVein;
    if (light < 0.34) {
      cTop0 = "#2d6319"; cTop1 = "#14380c";
      cBot0 = "#1f4911"; cBot1 = "#0b2406";
      cVein = "rgba(128, 185, 78, 0.32)";
    } else if (light < 0.68) {
      cTop0 = "#6ec42b"; cTop1 = "#267316";
      cBot0 = "#4a9920"; cBot1 = "#18520e";
      cVein = "rgba(210, 248, 140, 0.55)";
    } else {
      cTop0 = "#efff9e"; cTop1 = "#68cf28";
      cBot0 = "#b6f048"; cBot1 = "#3c9e1b";
      cVein = "rgba(255, 255, 224, 0.85)";
    }

    const gTop = ctx.createLinearGradient(0, -wid * 0.5, len, 0);
    gTop.addColorStop(0, cTop0);
    gTop.addColorStop(1, cTop1);
    ctx.fillStyle = gTop;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.24, -wid * 0.62, len * 0.68, -wid * 0.55, len, -wid * 0.04);
    ctx.quadraticCurveTo(len * 0.48, -wid * 0.08, 0, 0);
    ctx.fill();

    ctx.shadowColor = "transparent";

    const gBot = ctx.createLinearGradient(0, 0, len, wid * 0.45);
    gBot.addColorStop(0, cBot0);
    gBot.addColorStop(1, cBot1);
    ctx.fillStyle = gBot;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.48, -wid * 0.08, len, -wid * 0.04);
    ctx.bezierCurveTo(len * 0.72, wid * 0.52, len * 0.26, wid * 0.56, 0, 0);
    ctx.fill();

    if (light > 0.55) {
      const gSpec = ctx.createRadialGradient(len * 0.36, -wid * 0.22, 0, len * 0.36, -wid * 0.22, len * 0.34);
      gSpec.addColorStop(0, "rgba(255, 255, 235, " + ((light - 0.5) * 0.55).toFixed(2) + ")");
      gSpec.addColorStop(1, "rgba(255, 255, 235, 0)");
      ctx.fillStyle = gSpec;
      ctx.beginPath();
      ctx.ellipse(len * 0.38, -wid * 0.2, len * 0.28, wid * 0.16, -0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = cVein;
    ctx.lineWidth = Math.max(0.7, len * 0.026);
    ctx.beginPath();
    ctx.moveTo(len * 0.02, 0);
    ctx.quadraticCurveTo(len * 0.48, -wid * 0.07, len * 0.94, -wid * 0.04);
    ctx.stroke();

    ctx.lineWidth = Math.max(0.45, len * 0.013);
    for (let v = 1; v <= 4; v++) {
      const t = v * 0.19;
      const vx = len * t;
      const vy = -wid * 0.05 * Math.sin(t * Math.PI);
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx + len * 0.13, vy - wid * 0.24);
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx + len * 0.12, vy + wid * 0.22);
      ctx.stroke();
    }

    if (hasDew && light > 0.68) {
      const dx = len * 0.52;
      const dy = -wid * 0.16;
      const dr = Math.max(1.8, len * 0.075);
      ctx.fillStyle = "rgba(10, 55, 20, 0.38)";
      ctx.beginPath();
      ctx.ellipse(dx + dr * 0.2, dy + dr * 0.85, dr * 0.9, dr * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      const gDew = ctx.createRadialGradient(dx - dr * 0.3, dy - dr * 0.3, 0, dx, dy, dr);
      gDew.addColorStop(0, "rgba(255,255,255,0.95)");
      gDew.addColorStop(0.45, "rgba(235,255,220,0.35)");
      gDew.addColorStop(0.85, "rgba(20,90,30,0.5)");
      gDew.addColorStop(1, "rgba(255,255,255,0.85)");
      ctx.fillStyle = gDew;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function gambarDahanOrganik(ctx, R, pts, rStart, rEnd) {
    const steps = 42;
    function interp(t) {
      const u = 1 - t;
      return {
        x: u * u * pts[0].x + 2 * u * t * pts[1].x + t * t * pts[2].x,
        y: u * u * pts[0].y + 2 * u * t * pts[1].y + t * t * pts[2].y,
        r: rStart * u + rEnd * t
      };
    }

    const leftEdge = [];
    const rightEdge = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = interp(t);
      const p2 = interp(Math.min(1, t + 0.01));
      const ang = Math.atan2(p2.y - p.y, p2.x - p.x);
      const nx = -Math.sin(ang);
      const ny = Math.cos(ang);
      const wobble = Math.sin(t * 26 + R() * 0.3) * (p.r * 0.06);
      leftEdge.push({ x: p.x + nx * (p.r + wobble), y: p.y + ny * (p.r + wobble), p: p, nx: nx, ny: ny });
      rightEdge.push({ x: p.x - nx * (p.r - wobble), y: p.y - ny * (p.r - wobble) });
    }

    ctx.save();
    ctx.shadowColor = "rgba(8, 32, 12, 0.32)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 6;

    ctx.beginPath();
    ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
    for (let i = 1; i < leftEdge.length; i++) ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
    for (let i = rightEdge.length - 1; i >= 0; i--) ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
    ctx.closePath();

    const gBark = ctx.createLinearGradient(leftEdge[0].x, leftEdge[0].y, rightEdge[0].x, rightEdge[0].y);
    gBark.addColorStop(0, "#8f683a");
    gBark.addColorStop(0.35, "#5c3d1e");
    gBark.addColorStop(0.75, "#36210f");
    gBark.addColorStop(1, "#1f1207");
    ctx.fillStyle = gBark;
    ctx.fill();

    ctx.clip();
    ctx.shadowColor = "transparent";

    for (let f = 0; f < 22; f++) {
      const offsetRatio = (R() - 0.5) * 1.65;
      const t0 = R() * 0.65;
      const t1 = Math.min(1, t0 + 0.25 + R() * 0.35);
      ctx.strokeStyle = offsetRatio < -0.15
        ? "rgba(218, 184, 132, 0.26)"
        : "rgba(18, 9, 3, 0.44)";
      ctx.lineWidth = 0.7 + R() * 1.4;
      ctx.beginPath();
      for (let s = 0; s <= 12; s++) {
        const tt = t0 + (t1 - t0) * (s / 12);
        const idx = Math.min(steps, Math.floor(tt * steps));
        const item = leftEdge[idx];
        const px = item.p.x + item.nx * item.p.r * offsetRatio + Math.sin(tt * 34 + f) * 1.4;
        const py = item.p.y + item.ny * item.p.r * offsetRatio;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    for (let m = 0; m < 8; m++) {
      const idx = Math.floor(R() * steps * 0.85);
      const item = leftEdge[idx];
      const mx = item.p.x - item.nx * item.p.r * (0.45 + R() * 0.4);
      const my = item.p.y - item.ny * item.p.r * (0.45 + R() * 0.4);
      const mr = item.p.r * (0.35 + R() * 0.45);
      const gMoss = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
      gMoss.addColorStop(0, "rgba(74, 128, 38, 0.32)");
      gMoss.addColorStop(1, "rgba(74, 128, 38, 0)");
      ctx.fillStyle = gMoss;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function gambarRantingRekursif(ctx, R, x, y, ang, len, thick, depth) {
    if (depth <= 0) return;
    const cx = x + Math.cos(ang) * len * 0.5 + (R() - 0.5) * 6;
    const cy = y + Math.sin(ang) * len * 0.5 + (R() - 0.5) * 6;
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;

    ctx.strokeStyle = depth > 2 ? "#472e16" : "#566b22";
    ctx.lineWidth = thick;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();

    if (depth > 1) {
      gambarRantingRekursif(ctx, R, cx, cy, ang - 0.38 - R() * 0.25, len * 0.72, thick * 0.64, depth - 1);
      gambarRantingRekursif(ctx, R, ex, ey, ang + 0.32 + R() * 0.25, len * 0.74, thick * 0.62, depth - 1);
    }
  }

  function buatLayerKanopi(width, height, seed, renderFn, blurPx) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" +
      (blurPx ? "filter:blur(" + blurPx + "px);" : "");
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    renderFn(ctx, acak(seed));
    return canvas;
  }

  function gambarRumpunDaunRealistis(ctx, R, cx, cy, count, rx, ry, dirAng, lightBias) {
    const leaves = [];
    for (let i = 0; i < count; i++) {
      const a = dirAng + (R() - 0.5) * 2.85;
      const dist = Math.pow(R(), 0.55);
      const lx = cx + Math.cos(a) * rx * dist;
      const ly = cy + Math.sin(a) * ry * dist;
      const upFactor = 1 - (ly - (cy - ry)) / (ry * 2 || 1);
      const light = Math.max(0, Math.min(1, upFactor * 0.58 + dist * 0.34 + lightBias + (R() - 0.5) * 0.32));
      leaves.push({
        x: lx,
        y: ly,
        rot: a + (R() - 0.5) * 0.75,
        len: 24 + R() * 24,
        wid: 11 + R() * 11,
        light: light,
        dew: R() < 0.16
      });
    }
    leaves.sort(function (a, b) { return a.light - b.light; });

    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.rot);
      gambarDaunCanvas(ctx, lf.len, lf.wid, lf.light, lf.dew);
      ctx.restore();
    }
  }

  const cabangPohon = [];

  function pasangPohon() {
    // 1. POHON UTAMA DI KIRI (CABANG & DAUN PENUH KIRI-KANAN)
    const leftWrap = document.createElement("div");
    leftWrap.className = "aero-tree aero-tree-left";
    const LW = 560, LH = 660;

    // Lapisan 0: Mahkota belakang jauh (kiri, tengah & kanan)
    const lBack = buatLayerKanopi(LW, LH, 101, function (ctx, R) {
      gambarRumpunDaunRealistis(ctx, R, 118, 225, 85, 130, 125, -2.55, -0.18);
      gambarRumpunDaunRealistis(ctx, R, 235, 220, 95, 155, 135, -0.2, -0.22);
    }, 1.4);
    lBack.style.transformOrigin = "175px 380px";
    leftWrap.appendChild(lBack);

    // Lapisan 1: Batang utama di x=150, dahan menyebar ke KIRI dan ke KANAN
    const lTrunk = buatLayerKanopi(LW, LH, 202, function (ctx, R) {
      gambarDahanOrganik(ctx, R, [
        { x: 142, y: 665 },
        { x: 148, y: 425 },
        { x: 196, y: 155 }
      ], 34, 4.5);

      // Dahan-dahan sisi KIRI
      gambarDahanOrganik(ctx, R, [
        { x: 148, y: 390 },
        { x: 96, y: 345 },
        { x: 34, y: 315 }
      ], 16, 4.0);
      gambarDahanOrganik(ctx, R, [
        { x: 158, y: 295 },
        { x: 102, y: 242 },
        { x: 42, y: 198 }
      ], 14, 3.6);
      gambarDahanOrganik(ctx, R, [
        { x: 174, y: 215 },
        { x: 126, y: 162 },
        { x: 78, y: 118 }
      ], 11, 3.0);

      // Dahan-dahan sisi KANAN
      gambarDahanOrganik(ctx, R, [
        { x: 152, y: 382 },
        { x: 214, y: 336 },
        { x: 304, y: 298 }
      ], 17, 4.5);
      gambarDahanOrganik(ctx, R, [
        { x: 164, y: 294 },
        { x: 232, y: 240 },
        { x: 325, y: 198 }
      ], 14, 3.8);
      gambarDahanOrganik(ctx, R, [
        { x: 156, y: 374 },
        { x: 245, y: 356 },
        { x: 346, y: 370 }
      ], 12, 3.2);

      // Ranting halus puncak & sisi kiri
      gambarRantingRekursif(ctx, R, 195, 158, -1.25, 68, 3.8, 3);
      gambarRantingRekursif(ctx, R, 80, 120, -2.35, 62, 3.0, 3);
      gambarRantingRekursif(ctx, R, 45, 200, -2.75, 66, 3.4, 3);
      gambarRantingRekursif(ctx, R, 38, 316, 2.95, 64, 3.4, 3);

      // Ranting halus sisi kanan
      gambarRantingRekursif(ctx, R, 322, 200, -0.18, 68, 3.6, 3);
      gambarRantingRekursif(ctx, R, 302, 300, 0.14, 66, 3.6, 3);
      gambarRantingRekursif(ctx, R, 342, 369, 0.28, 60, 3.0, 3);
    }, 0);
    lTrunk.style.transformOrigin = "146px 650px";
    leftWrap.appendChild(lTrunk);

    // Lapisan 2: Gugusan kanopi atas & sisi kiri atas bermandi sinar matahari
    const lCanopyTop = buatLayerKanopi(LW, LH, 303, function (ctx, R) {
      gambarRumpunDaunRealistis(ctx, R, 112, 138, 95, 118, 96, -2.25, 0.2);
      gambarRumpunDaunRealistis(ctx, R, 232, 128, 120, 155, 108, -0.35, 0.18);
    }, 0);
    lCanopyTop.style.transformOrigin = "182px 185px";
    leftWrap.appendChild(lCanopyTop);

    // Lapisan 3: Gugusan kanopi tengah & bawah menjulur ke kiri dan ke kanan
    const lCanopyMid = buatLayerKanopi(LW, LH, 404, function (ctx, R) {
      gambarRumpunDaunRealistis(ctx, R, 76, 232, 90, 108, 94, -2.75, 0.14);
      gambarRumpunDaunRealistis(ctx, R, 72, 332, 75, 102, 82, 2.88, 0.08);
      gambarRumpunDaunRealistis(ctx, R, 326, 248, 105, 156, 102, 0.16, 0.12);
      gambarRumpunDaunRealistis(ctx, R, 306, 354, 80, 132, 84, 0.28, 0.06);
    }, 0);
    lCanopyMid.style.transformOrigin = "162px 305px";
    leftWrap.appendChild(lCanopyMid);

    field.appendChild(leftWrap);

    // 2. KANOPI MENJUNTAI DI POJOK KANAN ATAS (3 LAPIS KEDALAMAN)
    const topWrap = document.createElement("div");
    topWrap.className = "aero-tree aero-tree-top";
    const TW = 660, TH = 370;

    const tBack = buatLayerKanopi(TW, TH, 505, function (ctx, R) {
      gambarRumpunDaunRealistis(ctx, R, 465, 95, 95, 200, 92, 2.65, -0.14);
    }, 1.2);
    tBack.style.transformOrigin = "630px 10px";
    topWrap.appendChild(tBack);

    const tBranch = buatLayerKanopi(TW, TH, 606, function (ctx, R) {
      gambarDahanOrganik(ctx, R, [
        { x: 665, y: -8 },
        { x: 510, y: 42 },
        { x: 315, y: 74 }
      ], 18, 4.2);
      gambarDahanOrganik(ctx, R, [
        { x: 665, y: 28 },
        { x: 530, y: 92 },
        { x: 390, y: 142 }
      ], 15, 3.6);
      gambarRantingRekursif(ctx, R, 320, 74, 2.94, 72, 3.5, 3);
      gambarRantingRekursif(ctx, R, 394, 141, 2.64, 68, 3.2, 3);
      gambarRantingRekursif(ctx, R, 525, 96, 2.25, 64, 3.0, 3);
    }, 0);
    tBranch.style.transformOrigin = "645px 0px";
    topWrap.appendChild(tBranch);

    const tFront = buatLayerKanopi(TW, TH, 707, function (ctx, R) {
      gambarRumpunDaunRealistis(ctx, R, 355, 66, 105, 192, 78, 2.85, 0.22);
      gambarRumpunDaunRealistis(ctx, R, 480, 128, 110, 168, 92, 2.52, 0.18);
      gambarRumpunDaunRealistis(ctx, R, 565, 204, 85, 116, 98, 2.18, 0.14);
    }, 0);
    tFront.style.transformOrigin = "600px 24px";
    topWrap.appendChild(tFront);

    field.appendChild(topWrap);

    const layers = [
      { el: lBack,      lentur: 0.65, stiff: 0.042 },
      { el: lTrunk,     lentur: 0.24, stiff: 0.032 },
      { el: lCanopyTop, lentur: 1.15, stiff: 0.054 },
      { el: lCanopyMid, lentur: 1.32, stiff: 0.058 },
      { el: tBack,      lentur: 0.72, stiff: 0.044 },
      { el: tBranch,    lentur: 0.42, stiff: 0.038 },
      { el: tFront,     lentur: 1.38, stiff: 0.056 }
    ];
    layers.forEach(function (cfg, idx) {
      cabangPohon.push({
        el: cfg.el,
        fase: idx * 1.3 + Math.random() * 1.4,
        lentur: cfg.lentur,
        stiff: cfg.stiff,
        rot: 0,
        vr: 0
      });
    });
  }
  pasangPohon();

  // ---------- daun melayang SVG ----------
  function daunSVG(varian, jumlahTetes, seed) {
    const R = acak(seed + 3);
    const P0 = [14, 96], P1 = [98, 66], P2 = [192, 16];
    const OUT = "M14 96C24 52 100 14 192 16C168 74 80 112 14 96Z";
    function B(t) {
      const u = 1 - t;
      return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]];
    }
    function T(t) {
      const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
      const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
      const l = Math.hypot(dx, dy);
      return [dx / l, dy / l];
    }
    function lebar(t, sisi) {
      return (sisi < 0 ? 41 : 33) * Math.pow(Math.sin(Math.PI * (0.07 + 0.9 * t)), 0.8);
    }
    function Q(a, c, e, u) {
      return [
        (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * e[0],
        (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * e[1]
      ];
    }

    let urat = "", cabang = "";
    for (let sisi = -1; sisi <= 1; sisi += 2) {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const t = 0.1 + (0.78 * (i + (sisi > 0 ? 0.5 : 0))) / n + (R() - 0.5) * 0.02;
        const p = B(t), tg = T(t);
        const nm = [-tg[1] * sisi, tg[0] * sisi];
        const len = lebar(t, sisi) * (0.86 + R() * 0.1);
        const E = [p[0] + nm[0] * len * 0.85 + tg[0] * len * 0.75, p[1] + nm[1] * len * 0.85 + tg[1] * len * 0.75];
        const C = [p[0] + nm[0] * len * 0.6 + tg[0] * len * 0.1, p[1] + nm[1] * len * 0.6 + tg[1] * len * 0.1];
        const w = (1.7 * (1 - t) + 0.55).toFixed(2);
        const warna = sisi < 0 ? "rgba(240,255,176,.75)" : "rgba(214,246,140,.62)";
        urat += '<path d="M' + p[0].toFixed(1) + " " + p[1].toFixed(1) + "Q" + C[0].toFixed(1) + " " + C[1].toFixed(1) + " " + E[0].toFixed(1) + " " + E[1].toFixed(1) + '" stroke="' + warna + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>';
        for (let k = 0; k < 2; k++) {
          const u = 0.35 + k * 0.28;
          const q = Q(p, C, E, u);
          const bl = len * (0.3 - k * 0.06);
          const e2 = [q[0] + nm[0] * bl * 0.55 + tg[0] * bl * 0.8, q[1] + nm[1] * bl * 0.55 + tg[1] * bl * 0.8];
          cabang += '<path d="M' + q[0].toFixed(1) + " " + q[1].toFixed(1) + "L" + e2[0].toFixed(1) + " " + e2[1].toFixed(1) + '" stroke="rgba(236,255,170,.42)" stroke-width=".5" stroke-linecap="round" fill="none"/>';
        }
      }
    }

    let kiri = "", kanan = "";
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, p = B(t), tg = T(t), h = 2.4 * (1 - t) + 0.25;
      kiri += (i ? "L" : "M") + (p[0] - tg[1] * h).toFixed(1) + " " + (p[1] + tg[0] * h).toFixed(1);
      kanan = "L" + (p[0] + tg[1] * h).toFixed(1) + " " + (p[1] - tg[0] * h).toFixed(1) + kanan;
    }
    const tulang = kiri + kanan + "Z";

    let tetes = "";
    for (let i = 0; i < jumlahTetes; i++) {
      const t = 0.22 + R() * 0.55, sisi = R() < 0.5 ? -1 : 1;
      const p = B(t), tg = T(t), nm = [-tg[1] * sisi, tg[0] * sisi];
      const off = lebar(t, sisi) * (0.2 + R() * 0.45);
      const r = 3.2 + R() * 5.6, cx = p[0] + nm[0] * off, cy = p[1] + nm[1] * off;
      tetes +=
        '<ellipse cx="' + (cx + r * 0.15).toFixed(1) + '" cy="' + (cy + r * 0.95).toFixed(1) + '" rx="' + (r * 0.9).toFixed(1) + '" ry="' + (r * 0.3).toFixed(1) + '" fill="rgba(0,40,0,.4)" filter="url(#fSoft)"/>' +
        '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="url(#gTetes)" stroke="#fff" stroke-opacity=".75" stroke-width=".7"/>' +
        '<ellipse cx="' + (cx - r * 0.35).toFixed(1) + '" cy="' + (cy - r * 0.4).toFixed(1) + '" rx="' + (r * 0.4).toFixed(1) + '" ry="' + (r * 0.24).toFixed(1) + '" fill="#fff" transform="rotate(-35 ' + (cx - r * 0.35).toFixed(1) + " " + (cy - r * 0.4).toFixed(1) + ')"/>' +
        '<circle cx="' + (cx + r * 0.38).toFixed(1) + '" cy="' + (cy + r * 0.42).toFixed(1) + '" r="' + (r * 0.14).toFixed(1) + '" fill="#fff" fill-opacity=".75"/>';
    }

    const A = "url(#gAtas" + varian + ")", Bw = "url(#gBawah" + varian + ")";
    return (
      '<svg viewBox="-2 0 204 124" xmlns="http://www.w3.org/2000/svg" overflow="visible">' +
      '<path d="M16 95C10 101 5 106 -1 110" stroke="#5f8f2a" stroke-width="3.2" stroke-linecap="round" fill="none"/>' +
      '<path d="M16 94C10 99 6 103 1 106" stroke="#b6dd72" stroke-width="1" stroke-linecap="round" fill="none"/>' +
      '<path d="M14 96C24 52 100 14 192 16Q98 66 14 96Z" fill="' + A + '"/>' +
      '<path d="M14 96Q98 66 192 16C168 74 80 112 14 96Z" fill="' + Bw + '"/>' +
      '<g clip-path="url(#cDaun)">' +
        '<path d="' + OUT + '" fill="#fff" filter="url(#fTekstur)" opacity=".9"/>' +
        '<path d="M14 96Q98 66 192 16" stroke="rgba(0,50,0,.3)" stroke-width="5" fill="none" transform="translate(0 2.2)" filter="url(#fSoft)"/>' +
        urat + cabang +
        '<path d="' + tulang + '" fill="#f6ffd2"/>' +
        '<path d="' + OUT + '" fill="none" stroke="#f4ffb4" stroke-opacity=".65" stroke-width="5" filter="url(#fSoft)"/>' +
        '<path d="M22 80C52 44 104 26 176 20C124 38 72 54 22 80Z" fill="url(#gKilau)" opacity=".46"/>' +
      "</g>" +
      '<path d="' + OUT + '" fill="none" stroke="rgba(20,90,20,.45)" stroke-width="1.1" stroke-linejoin="round"/>' +
      tetes +
      "</svg>"
    );
  }

  // ---------- item interaktif ----------
  const items = [];

  function tambah(outer, inner, tipe, ukuran, rotAwal, rad, dorong, drag, sementara) {
    const W = window.innerWidth || 1280;
    const H = window.innerHeight || 800;
    const obj = {
      outer: outer,
      inner: inner,
      tipe: tipe,
      w: ukuran.w,
      h: ukuran.h,
      x: ukuran.px !== undefined ? ukuran.px : (ukuran.l / 100) * W,
      y: ukuran.py !== undefined ? ukuran.py : (ukuran.t / 100) * H,
      vx: ukuran.vx || 0,
      vy: ukuran.vy || 0,
      rot: rotAwal,
      vr: 0,
      rad: rad,
      push: dorong,
      drag: drag,
      fase: Math.random() * Math.PI * 2,
      flipFase: Math.random() * Math.PI * 2,
      sementara: !!sementara,
      hidup: true
    };
    items.push(obj);
    return obj;
  }

  function buatDaunTerbang(c, idx, sementara) {
    const outer = document.createElement("span");
    outer.className = "aero-real-leaf";
    const inner = document.createElement("span");
    inner.className = "aero-leaf-i";
    inner.innerHTML = daunSVG(c.v, c.tetes, idx + 1);
    outer.appendChild(inner);
    const h = Math.round(c.w * 0.6);
    outer.style.left = "0px";
    outer.style.top = "0px";
    outer.style.width = c.w + "px";
    outer.style.height = h + "px";
    if (c.blur) {
      outer.style.filter = "blur(" + c.blur + "px) drop-shadow(0 8px 14px rgba(8,70,24,.2))";
      outer.style.opacity = "0.82";
    }
    field.appendChild(outer);

    const kelincahan = 1.65 - c.w / 195;
    return tambah(
      outer,
      inner,
      "daun",
      { l: c.l, t: c.t, px: c.px, py: c.py, vx: c.vx, vy: c.vy, w: c.w, h: h },
      c.r,
      195,
      2.4,
      kelincahan,
      sementara
    );
  }

  const daun = [
    { l: 16, t: 16, w: 138, r: -24, v: 0, tetes: 4 },
    { l: 62, t: 14, w: 122, r: 18,  v: 1, tetes: 3 },
    { l: 24, t: 64, w: 152, r: -32, v: 2, tetes: 5 },
    { l: 80, t: 54, w: 112, r: 14,  v: 0, tetes: 2 },
    { l: 48, t: 82, w: 130, r: -18, v: 1, tetes: 4 },
    { l: 38, t: 26, w: 78,  r: 36,  v: 2, tetes: 0, blur: 2 },
    { l: 86, t: 38, w: 62,  r: -42, v: 0, tetes: 0, blur: 3 },
    { l: 55, t: 44, w: 54,  r: 25,  v: 1, tetes: 0, blur: 3.5 }
  ];
  daun.forEach(function (c, idx) {
    buatDaunTerbang(c, idx, false);
  });

  function gugurkanDaunDariPohon() {
    if (diam) return;
    const sementaraAktif = items.filter(function (it) { return it.sementara && it.hidup; }).length;
    if (sementaraAktif >= 4) return;
    const W = window.innerWidth || 1280;
    const H = window.innerHeight || 800;
    const dariKanan = Math.random() < 0.55;
    const w = 78 + Math.round(Math.random() * 46);
    buatDaunTerbang(
      {
        px: dariKanan ? W * (0.65 + Math.random() * 0.28) : W * (0.04 + Math.random() * 0.14),
        py: dariKanan ? H * (0.04 + Math.random() * 0.14) : H * (0.25 + Math.random() * 0.25),
        vx: dariKanan ? 1.4 : 2.6,
        vy: 0.9 + Math.random() * 0.8,
        w: w,
        r: (Math.random() - 0.5) * 60,
        v: Math.floor(Math.random() * 3),
        tetes: Math.random() < 0.5 ? 2 : 0
      },
      Math.floor(Math.random() * 50),
      true
    );
  }

  const gelembung = [
    { l: 16, t: 34, s: 46 }, { l: 26, t: 80, s: 88 },
    { l: 78, t: 30, s: 68 }, { l: 90, t: 72, s: 34 },
    { l: 46, t: 14, s: 28 }, { l: 62, t: 62, s: 54 },
    { l: 12, t: 90, s: 24 }, { l: 94, t: 22, s: 22 }
  ];
  gelembung.forEach(function (c) {
    const outer = document.createElement("span");
    outer.className = "aero-bubble";
    const inner = document.createElement("span");
    inner.className = "aero-bubble-i";
    outer.appendChild(inner);
    outer.style.left = "0px";
    outer.style.top = "0px";
    outer.style.width = outer.style.height = c.s + "px";
    field.appendChild(outer);

    const kelincahan = 1.55 - c.s / 95;
    tambah(outer, inner, "gelembung", { l: c.l, t: c.t, w: c.s, h: c.s }, 0, 155, 1.7, kelincahan, false);
  });

  const bokehList = [
    { l: 12, t: 18, s: 70 }, { l: 28, t: 10, s: 42 },
    { l: 42, t: 24, s: 95 }, { l: 72, t: 28, s: 58 },
    { l: 18, t: 54, s: 84 }, { l: 84, t: 68, s: 64 }
  ];
  bokehList.forEach(function (b, i) {
    const el = document.createElement("span");
    el.className = "aero-bokeh";
    el.style.left = b.l + "%";
    el.style.top = b.t + "%";
    el.style.width = el.style.height = b.s + "px";
    el.style.animationDelay = -(i * 2.3) + "s";
    el.style.animationDuration = 12 + (i % 4) * 3 + "s";
    field.appendChild(el);
  });

  // ---------- pointer ----------
  let mx = -9999, my = -9999, aktif = false, diamTimer;

  window.addEventListener("pointermove", function (e) {
    mx = e.clientX;
    my = e.clientY;
    aktif = true;
    clearTimeout(diamTimer);
    diamTimer = setTimeout(function () { aktif = false; }, 1200);
  }, { passive: true });
  document.addEventListener("pointerleave", function () { aktif = false; });

  // ---------- efek ----------
  function sebar(x, y, ukuran) {
    const ring = document.createElement("span");
    ring.className = "aero-ring";
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    ring.style.setProperty("--ring", Math.max(ukuran * 1.8, 70) + "px");
    field.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 600);
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * 2 * i) / 7 + Math.random() * 0.6;
      const j = ukuran * 0.55 + Math.random() * 22;
      const d = document.createElement("span");
      d.className = "aero-drop";
      d.style.left = x + "px";
      d.style.top = y + "px";
      d.style.setProperty("--tx", Math.cos(a) * j + "px");
      d.style.setProperty("--ty", Math.sin(a) * j + "px");
      field.appendChild(d);
      setTimeout(function () { d.remove(); }, 650);
    }
  }

  function naik(x, y) {
    for (let i = 0; i < 3; i++) {
      const b = document.createElement("span");
      const s = 10 + Math.random() * 16;
      b.className = "aero-rise";
      b.style.width = b.style.height = s + "px";
      b.style.left = x - s / 2 + (Math.random() * 40 - 20) + "px";
      b.style.top = y - s / 2 + "px";
      b.style.animationDelay = i * 0.12 + "s";
      field.appendChild(b);
      setTimeout(function () { b.remove(); }, 1900);
    }
  }

  function pecah(it, x, y, ukuran) {
    it.hidup = false;
    it.inner.classList.remove("muncul");
    it.inner.classList.add("pop");
    sebar(x, y, ukuran);
    setTimeout(function () {
      const W = window.innerWidth || 1280;
      const H = window.innerHeight || 800;
      it.x = Math.random() < 0.65 ? -it.w - 10 : Math.random() * (W * 0.7);
      it.y = H * (0.15 + Math.random() * 0.78);
      it.vx = 0.8 + Math.random() * 1.2;
      it.vy = -0.4 - Math.random() * 0.5;
      it.inner.classList.remove("pop");
      it.inner.classList.add("muncul");
      it.hidup = true;
    }, 2000 + Math.random() * 1400);
  }

  const lewati = "a,button,input,select,textarea,label,.aero-panel,.kartu,.sidebar,.aero-glass-card,.tabel-wrap,.struk,.stat,.pengguna";

  window.addEventListener("pointerdown", function (e) {
    if (e.target.closest && e.target.closest(lewati)) return;
    let kena = null, jarak = 1e9;
    items.forEach(function (it) {
      if (!it.hidup) return;
      const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
      const d = Math.hypot(e.clientX - cx, e.clientY - cy);
      const batas = it.tipe === "gelembung" ? it.w / 2 + 8 : Math.min(it.w, it.h) / 2 + 12;
      if (d < batas && d < jarak) { kena = { it: it, cx: cx, cy: cy, w: it.w }; jarak = d; }
    });
    if (kena && kena.it.tipe === "gelembung") {
      pecah(kena.it, kena.cx, kena.cy, kena.w);
    } else if (kena) {
      const dx = kena.cx - e.clientX, dy = kena.cy - e.clientY, d = Math.hypot(dx, dy) || 1;
      kena.it.vx += (dx / d) * 11 + 3.5;
      kena.it.vy += (dy / d) * 10 - 5.5;
      kena.it.vr += (dx >= 0 ? 1 : -1) * 18;
    } else {
      mulaiGust(1.15);
      gugurkanDaunDariPohon();
      naik(e.clientX, e.clientY);
    }
  }, { passive: true });

  // ---------- angin realistis (hembusan berlapis & asimetris) ----------
  const detik = function () { return performance.now() / 1000; };
  let gustAwal = -1e9, gustDur = 3.4, gustKuat = 0;

  function amplopGust(u) {
    if (u <= 0 || u >= 1) return 0;
    const naik = Math.pow(Math.min(u / 0.26, 1), 1.55);
    const turun = Math.pow(1 - Math.max((u - 0.26) / 0.74, 0), 1.5);
    return naik * turun * 1.55;
  }

  function angin(t) {
    const sepoi =
      0.24 +
      0.11 * Math.sin(t * 0.42 + 0.5) +
      0.06 * Math.sin(t * 1.13 + 2.1) +
      0.03 * Math.cos(t * 2.41 + 1.1);

    const u = (t - gustAwal) / gustDur;
    const gust = gustKuat * amplopGust(u);
    return Math.max(0.08, sepoi + gust);
  }

  function garisAngin(delay, kekuatanGust) {
    const skala = 0.65 + Math.random() * 0.95;
    const dur = 1.65 + Math.random() * 1.25;
    const driftY = (Math.random() - 0.55) * 44 * (0.6 + (kekuatanGust || 0.8) * 0.5);
    const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("class", "aero-angin");
    el.setAttribute("viewBox", "0 0 280 42");
    el.setAttribute("width", Math.round(280 * skala));
    el.setAttribute("height", Math.round(42 * skala));
    el.innerHTML =
      '<path d="M4 24C44 9 78 34 122 19C162 6 198 28 242 15c13-4 22 2 28 7"/>' +
      '<path class="tipis" d="M22 31C64 19 98 37 144 26C182 17 216 32 256 23"/>';
    el.style.top = 5 + Math.random() * 86 + "%";
    el.style.setProperty("--dur", dur + "s");
    el.style.setProperty("--dl", delay + "s");
    el.style.setProperty("--dy", driftY.toFixed(1) + "px");
    field.appendChild(el);
    setTimeout(function () { el.remove(); }, (dur + delay) * 1000 + 150);
  }

  function mulaiGust(kuat) {
    if (diam) return;
    gustAwal = detik();
    gustDur = 2.9 + Math.random() * 1.9;
    gustKuat = kuat || 0.7 + Math.random() * 0.65;
    const n = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const jeda = i === 0 ? Math.random() * 0.1 : i * 0.22 + Math.random() * 0.28;
      garisAngin(jeda, gustKuat);
    }
    if (gustKuat > 0.9 && Math.random() < 0.65) {
      setTimeout(gugurkanDaunDariPohon, 350);
    }
  }

  function jadwalGust() {
    setTimeout(function () {
      mulaiGust();
      jadwalGust();
    }, 4800 + Math.random() * 4600);
  }
  if (!diam) {
    setTimeout(function () { mulaiGust(0.95); }, 900);
    jadwalGust();
  }

  // ---------- fisika aerodinamika pohon, daun & gelembung ----------
  let lastT = detik();

  function frame() {
    const now = detik();
    const dt = Math.min(0.05, Math.max(0.008, now - lastT));
    lastT = now;
    const step = dt * 60;

    const W = window.innerWidth || 1280;
    const H = window.innerHeight || 800;
    const w = diam ? 0 : angin(now);

    if (!diam) {
      for (let c = 0; c < cabangPohon.length; c++) {
        const cb = cabangPohon[c];
        const goyangAlami =
          Math.sin(now * 1.1 + cb.fase) * 1.35 +
          Math.sin(now * 2.85 + cb.fase * 1.45) * 0.6 +
          Math.cos(now * 4.6 + cb.fase * 0.8) * 0.25;
        const dorongGust = w * 4.4 * cb.lentur;
        const targetRot = (dorongGust + goyangAlami * (0.7 + w * 0.7)) * cb.lentur;

        cb.vr += (targetRot - cb.rot) * cb.stiff * step;
        cb.vr *= Math.pow(0.86, step);
        cb.rot += cb.vr * step;

        cb.el.style.transform = "rotate(" + cb.rot.toFixed(2) + "deg)";
      }
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (!it.hidup) continue;

      if (diam) {
        it.outer.style.transform =
          "translate3d(" + it.x.toFixed(1) + "px," + it.y.toFixed(1) + "px,0) rotate(" + it.rot.toFixed(1) + "deg)";
        continue;
      }

      const eddyX = Math.sin(now * 1.15 + it.fase) * 0.45 + Math.cos(now * 2.3 + it.fase * 1.4) * 0.2;
      const eddyY = Math.cos(now * 1.45 + it.fase) * 0.55 + Math.sin(now * 2.9 + it.fase * 0.8) * 0.25;

      if (it.tipe === "daun") {
        const ayun = Math.sin(now * 2.6 + it.fase) * 0.85 + Math.sin(now * 5.4 + it.fase * 1.7) * 0.35;
        const gayaX = (w * 0.27 + eddyX * 0.085) * it.drag;
        const gayaY = (0.044 - w * 0.056 + eddyY * 0.11 + ayun * 0.045) * it.drag;

        it.vx += gayaX * step;
        it.vy += gayaY * step;

        const targetVr = (ayun * (0.48 + w * 0.98) + it.vx * 0.085) * it.drag;
        it.vr += (targetVr - it.vr) * 0.08 * step;
      } else {
        const goyang = Math.sin(now * 1.9 + it.fase) * 0.45;
        const gayaX = (w * 0.21 + eddyX * 0.07 + goyang * 0.03) * it.drag;
        const gayaY = (-0.042 - w * 0.025 + eddyY * 0.075) * it.drag;

        it.vx += gayaX * step;
        it.vy += gayaY * step;
        it.vr += (goyang * 0.15 - it.rot * 0.03) * step;
      }

      if (aktif) {
        const cx = it.x + it.w / 2;
        const cy = it.y + it.h / 2;
        const dx = cx - mx;
        const dy = cy - my;
        const d = Math.hypot(dx, dy) || 1;
        if (d < it.rad) {
          const f = Math.pow(1 - d / it.rad, 1.35) * it.push * 0.45;
          it.vx += (dx / d) * f * step;
          it.vy += (dy / d) * f * step;
          it.vr += (dx / d) * f * (it.tipe === "daun" ? 1.1 : 0.15) * step;
        }
      }

      const hambat = it.tipe === "daun" ? Math.pow(0.945, step) : Math.pow(0.955, step);
      it.vx *= hambat;
      it.vy *= hambat;
      it.vr *= Math.pow(0.92, step);

      it.x += it.vx * step;
      it.y += it.vy * step;
      it.rot += it.vr * step;

      const marginX = it.w + 45;
      const marginY = it.h + 45;
      if (it.x > W + marginX || it.y > H + marginY || it.y < -marginY - 40) {
        if (it.sementara) {
          it.outer.remove();
          items.splice(i, 1);
          continue;
        }
        if (it.x > W + marginX) {
          it.x = -marginX;
          it.y = H * (0.06 + Math.random() * 0.85);
        } else if (it.y > H + marginY) {
          it.y = -marginY;
          it.x = W * (Math.random() * 0.85);
        } else {
          it.y = H + marginY;
          it.x = W * (Math.random() * 0.85);
        }
      } else if (it.x < -marginX - 35) {
        it.x = W + marginX;
      }

      let scaleY = 1;
      let skewX = 0;
      if (it.tipe === "daun") {
        const tilt = Math.sin(now * 2.2 + it.flipFase + it.x * 0.008) * (0.14 + Math.min(0.22, w * 0.14));
        scaleY = 1 - Math.abs(tilt);
        skewX = Math.cos(now * 1.9 + it.flipFase) * (3.5 + Math.min(6, w * 4));
      }

      it.outer.style.transform =
        "translate3d(" +
        it.x.toFixed(1) + "px," +
        it.y.toFixed(1) + "px,0) rotate(" +
        it.rot.toFixed(1) + "deg) skewX(" +
        skewX.toFixed(1) + "deg) scaleY(" +
        scaleY.toFixed(3) + ")";
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();