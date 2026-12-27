/* ============================================================
   Tam Quốc Béo - V3.0 Shaded Chibi Engine (js/art.js)
   Data-driven bespoke rendering for all 36 unique heroes,
   8 companion Pets on battlefield, multi-layer parallax arena,
   high-res glowing portraits, and full ornate SVG icon suite.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};
  const DATA = window.TQB.DATA;
  const portraitCache = {};

  // Manifest of real hand-painted-style WebP assets (zero 404s for remaining heroes)
  const REAL_HERO_SPRITES = new Set([
    "luu_bi", "quan_vu", "truong_phi", "trieu_van", "ma_sieu", "hoang_trung"
  ]);
  const heroImgCache = {};
  const bgImgCache = {};
  function preloadAssets() {
    for (let i = 0; i < 4; i++) {
      const img = new Image();
      img.src = `./assets/bg/bg_${i}.webp`;
      bgImgCache[i] = img;
    }
    REAL_HERO_SPRITES.forEach((id) => {
      const img = new Image();
      img.src = `./assets/heroes/${id}.webp`;
      heroImgCache[id] = img;
    });
  }
  if (typeof Image !== "undefined") preloadAssets();

  function shadeHex(hex, amt) {
    if (!hex || hex[0] !== "#") return hex || "#555";
    let num = parseInt(hex.slice(1), 16);
    let r = Math.min(255, Math.max(0, (num >> 16) + amt));
    let g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amt));
    let b = Math.min(255, Math.max(0, (num & 0xff) + amt));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function strokeCol(ctx, col, w) {
    ctx.strokeStyle = col || "#362015";
    ctx.lineWidth = w || 1.7;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  }

  function linGrad(ctx, x0, y0, x1, y1, c0, c1, c2) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, c0);
    if (c2) { g.addColorStop(0.52, c1); g.addColorStop(1, c2); }
    else g.addColorStop(1, c1);
    return g;
  }

  function radGrad(ctx, x, y, r, inner, outer) {
    const g = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.08, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    return g;
  }

  function rrect(ctx, x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath();
    const rr = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== null) { strokeCol(ctx, stroke || "#362015", lw || 1.6); ctx.stroke(); }
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, lw, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== null) { strokeCol(ctx, stroke || "#362015", lw || 1.6); ctx.stroke(); }
    ctx.restore();
  }

  // --- Expressive Face by Style Recipe ---
  function drawFace(ctx, h, expr, t) {
    const st = h.style || {};
    const skinCol = h.palette.skin;
    const inkFace = shadeHex(skinCol, -110);

    const headGrad = radGrad(ctx, -3, -8, 28, shadeHex(skinCol, 22), shadeHex(skinCol, -16));
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.bezierCurveTo(19, -21, 24, -8, 22.5, 5);
    ctx.bezierCurveTo(21.5, 16, 12, 20.5, 0, 20.5);
    ctx.bezierCurveTo(-12, 20.5, -21.5, 16, -22.5, 5);
    ctx.bezierCurveTo(-24, -8, -19, -21, 0, -21);
    ctx.closePath();
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.fillStyle = "rgba(255,245,220,0.28)";
    ctx.beginPath(); ctx.ellipse(0, 15, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    strokeCol(ctx, shadeHex(inkFace, -18), 1.8); ctx.stroke();

    const blushCol = st.eye === "sparkle" ? "rgba(255,95,140,0.56)" : h.id === "quan_vu" ? "rgba(255,190,170,0.3)" : "rgba(255,112,124,0.36)";
    [-13.5, 13.5].forEach((bx) => {
      const bg = ctx.createRadialGradient(bx, 6, 0.5, bx, 6, 7.5);
      bg.addColorStop(0, blushCol); bg.addColorStop(1, "rgba(255,112,124,0)");
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(bx, 6, 7.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "rgba(130,65,45,0.26)";
    ctx.beginPath(); ctx.ellipse(1.5, 4.5, 2.0, 1.3, 0, 0, Math.PI * 2); ctx.fill();

    if (expr === "dead") {
      strokeCol(ctx, "#2c1914", 2.3);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath(); ctx.moveTo(ex - 4, -5); ctx.lineTo(ex + 4, 2.5); ctx.moveTo(ex + 4, -5); ctx.lineTo(ex - 4, 2.5); ctx.stroke();
      });
      oval(ctx, 2, 13, 4.2, 5.2, "#ff758f", "#5e1e2b", 1.5, 0.2);
      return;
    }
    if (expr === "hurt") {
      strokeCol(ctx, "#361d14", 2.2);
      ctx.beginPath();
      ctx.moveTo(-13, -5); ctx.lineTo(-5, -1); ctx.lineTo(-13, 3);
      ctx.moveTo(13, -5); ctx.lineTo(5, -1); ctx.lineTo(13, 3); ctx.stroke();
      oval(ctx, 0, 12, 5.2, 3.6, "#6e2228", "#361d14", 1.5);
      return;
    }

    const eye = st.eye || "sharp";
    if (eye === "smile" || eye === "sage") {
      strokeCol(ctx, "#2e1a12", 2.2);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath();
        if (eye === "smile") ctx.arc(ex, 1, 5.2, Math.PI * 1.12, Math.PI * 1.88);
        else { ctx.moveTo(ex - 5.5, -1); ctx.quadraticCurveTo(ex, 3.2, ex + 5.5, -1); }
        ctx.stroke();
      });
      strokeCol(ctx, "#2e1a12", 1.8);
      ctx.beginPath(); ctx.moveTo(-14, -7); ctx.quadraticCurveTo(-8.5, -10.5, -4, -7.2); ctx.moveTo(4, -7.2); ctx.quadraticCurveTo(8.5, -10.5, 14, -7); ctx.stroke();
    } else if (eye === "phoenix") {
      [-8.5, 8.5].forEach((ex, i) => {
        const s = i === 0 ? 1 : -1;
        ctx.save(); ctx.translate(ex, -1.5); ctx.rotate(s * 0.24);
        oval(ctx, 0, 0, 5.5, 3.2, "#fffdf7", "#24130f", 1.7);
        ctx.fillStyle = "#1c1614"; ctx.beginPath(); ctx.arc(s * 0.6, 0, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s * 0.1 - 0.8, -0.9, 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      ctx.fillStyle = "#1c1512";
      ctx.beginPath(); ctx.moveTo(-15, -9); ctx.quadraticCurveTo(-7, -11, -3, -6); ctx.lineTo(-4, -4.5); ctx.quadraticCurveTo(-9, -8, -14, -7); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(15, -9); ctx.quadraticCurveTo(7, -11, 3, -6); ctx.lineTo(4, -4.5); ctx.quadraticCurveTo(9, -8, 14, -7); ctx.closePath(); ctx.fill();
    } else if (eye === "bulge") {
      [-8.8, 8.8].forEach((ex, i) => {
        oval(ctx, ex, -2, 6.2, 6.6, "#ffffff", "#241510", 2.0);
        ctx.fillStyle = "#1c1412"; ctx.beginPath(); ctx.arc(ex + 0.8, -1.5, 2.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex - 0.6, -3.1, 1.3, 0, Math.PI * 2); ctx.fill();
        strokeCol(ctx, "#1b1311", 3.0);
        ctx.beginPath();
        if (i === 0) { ctx.moveTo(ex - 7, -10.5); ctx.lineTo(ex + 5.5, -7); } else { ctx.moveTo(ex - 5.5, -7); ctx.lineTo(ex + 7, -10.5); }
        ctx.stroke();
      });
    } else if (eye === "fierce") {
      [-8.5, 8.5].forEach((ex, i) => {
        const s = i === 0 ? 1 : -1;
        ctx.save(); ctx.translate(ex, -2); ctx.rotate(s * 0.16);
        oval(ctx, 0, 0, 5.7, 4.0, "#fff5eb", "#2b0c12", 1.9);
        ctx.fillStyle = radGrad(ctx, 0.5, 0, 3.2, h.palette.accent || "#ff5757", "#6e0f1c");
        ctx.beginPath(); ctx.arc(0.5, 0.2, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-0.9, -1.2, 1.1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        strokeCol(ctx, "#240e12", 2.6);
        ctx.beginPath(); if (i === 0) { ctx.moveTo(-15, -9); ctx.lineTo(-3, -6); } else { ctx.moveTo(3, -6); ctx.lineTo(15, -9); } ctx.stroke();
      });
    } else if (eye === "sparkle") {
      [-8.5, 8.5].forEach((ex, i) => {
        const eg = linGrad(ctx, ex, -7, ex, 5, "#1f1224", h.palette.dark || "#7a2c6e", h.palette.primary || "#f783b8");
        oval(ctx, ex, -1, 5.6, 6.4, eg, "#241321", 1.7);
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ex - 1.9, -3.5, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 1.8, 1.6, 1.1, 0, Math.PI * 2); ctx.fill();
        strokeCol(ctx, "#241321", 1.9); const dir = i === 0 ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(ex + dir * 4.5, -4); ctx.lineTo(ex + dir * 7.5, -6.5); ctx.stroke();
      });
    } else if (eye === "glasses") {
      strokeCol(ctx, "#3b2316", 1.8);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath(); ctx.arc(ex, 0.5, 4.0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        oval(ctx, ex, -1, 6.2, 6.2, "rgba(225,255,245,0.34)", "#c9972c", 2.0);
        ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(ex - 1.2, -1.6, 3.2, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(-2.3, -1); ctx.lineTo(2.3, -1); strokeCol(ctx, "#c9972c", 1.9); ctx.stroke();
    } else if (eye === "sly" || eye === "narrow") {
      [-8.5, 8.5].forEach((ex, i) => {
        if (eye === "narrow") {
          strokeCol(ctx, "#1d1833", 2.3); ctx.beginPath(); ctx.moveTo(ex - 5.5, -1); ctx.quadraticCurveTo(ex, 2.6, ex + 5.5, -2); ctx.stroke();
          ctx.fillStyle = "#96f2a2"; ctx.beginPath(); ctx.arc(ex + 0.5, 0.2, 1.5, 0, Math.PI * 2); ctx.fill();
        } else {
          const s = i === 0 ? 1 : -1;
          ctx.save(); ctx.translate(ex, -1.5); ctx.rotate(s * 0.2);
          oval(ctx, 0, 0, 5.4, 3.4, "#fffdf5", "#241321", 1.7);
          ctx.fillStyle = "#3b1c54"; ctx.beginPath(); ctx.arc(0.8, 0.2, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffdd57"; ctx.beginPath(); ctx.arc(0.8, 0.2, 0.9, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          strokeCol(ctx, "#1e1226", 2.1); ctx.beginPath(); if (i === 0) { ctx.moveTo(-14, -8); ctx.lineTo(-3, -6); } else { ctx.moveTo(3, -6); ctx.lineTo(14, -8); } ctx.stroke();
        }
      });
    } else if (eye === "eyepatch") {
      strokeCol(ctx, "#1c181d", 2.2); ctx.beginPath(); ctx.moveTo(-19, -9); ctx.lineTo(19, 1); ctx.stroke();
      oval(ctx, -8.5, -1.5, 6.2, 5.4, "#1e1d24", "#0e0d12", 1.8, -0.1);
      oval(ctx, 9, -1.5, 5.2, 4.4, "#fffdf7", "#1e1820", 1.8);
      ctx.fillStyle = "#2b3a67"; ctx.beginPath(); ctx.arc(9.8, -1.3, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(8.8, -2.3, 1.0, 0, Math.PI * 2); ctx.fill();
    } else if (eye === "monocle") {
      oval(ctx, -8.5, -1.5, 4.6, 4.2, "#fffdf7", "#2b1b12", 1.6);
      ctx.fillStyle = "#2b1b12"; ctx.beginPath(); ctx.arc(-7.6, -1.4, 2.1, 0, Math.PI * 2); ctx.fill();
      oval(ctx, 9, -1.5, 6.4, 6.2, "rgba(255,244,170,0.34)", "#d99d1c", 2.1);
      ctx.fillStyle = "#2b1b12"; ctx.beginPath(); ctx.arc(9.4, -1.2, 2.1, 0, Math.PI * 2); ctx.fill();
      strokeCol(ctx, "#e0a91f", 1.3); ctx.beginPath(); ctx.moveTo(15, 0.5); ctx.quadraticCurveTo(18, 9, 12, 16); ctx.stroke();
    } else {
      const iris = h.palette.dark || "#2b3a67";
      [-8.5, 8.5].forEach((ex) => {
        oval(ctx, ex, -1.5, 5.3, 5.5, "#fffdf7", "#291812", 1.7);
        ctx.fillStyle = radGrad(ctx, ex + 0.4, -0.8, 3.3, shadeHex(iris, 60), iris);
        ctx.beginPath(); ctx.arc(ex + 0.6, -0.9, 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1a1110"; ctx.beginPath(); ctx.arc(ex + 0.7, -0.8, 1.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ex - 0.8, -2.5, 1.2, 0, Math.PI * 2); ctx.fill();
      });
      strokeCol(ctx, "#2e1b13", eye === "angry" ? 2.6 : 1.9);
      if (eye === "angry") { ctx.beginPath(); ctx.moveTo(-14, -9.5); ctx.lineTo(-4, -7); ctx.moveTo(4, -7); ctx.lineTo(14, -9.5); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(-13, -8.5); ctx.quadraticCurveTo(-8.5, -10.5, -4, -8); ctx.moveTo(4, -8); ctx.quadraticCurveTo(8.5, -10.5, 13, -8.5); ctx.stroke(); }
    }

    // Mouths
    const mouth = st.mouth || "smirk";
    if (mouth === "scream") {
      ctx.beginPath(); ctx.arc(0, 10, 7.2, 0, Math.PI); ctx.closePath();
      ctx.fillStyle = "#6b1521"; ctx.fill(); strokeCol(ctx, "#2b1314", 1.7); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(-5.2, 10.2, 10.4, 2.2);
      oval(ctx, 0, 14.3, 4.0, 2.2, "#ff7c94", null);
    } else if (mouth === "laugh") {
      ctx.beginPath(); ctx.moveTo(-7, 9); ctx.quadraticCurveTo(0, 17, 8, 8); ctx.closePath();
      ctx.fillStyle = "#7a1a29"; ctx.fill(); strokeCol(ctx, "#2b1314", 1.6); ctx.stroke();
      ctx.fillStyle = "#ff8598"; ctx.beginPath(); ctx.ellipse(0, 13, 3.6, 1.9, 0, 0, Math.PI * 2); ctx.fill();
    } else if (mouth === "cute") {
      strokeCol(ctx, "#a8385c", 1.7);
      ctx.beginPath(); ctx.arc(-2.6, 10, 2.6, 0.1, Math.PI - 0.1); ctx.arc(2.6, 10, 2.6, 0.1, Math.PI - 0.1); ctx.stroke();
    } else if (mouth === "drool") {
      oval(ctx, 0, 11, 5.2, 3.8, "#7d2028", "#361a14", 1.5);
      ctx.fillStyle = "#91e6ff"; ctx.beginPath(); ctx.ellipse(4.8, 15.2, 2.0, 3.8, 0.18, 0, Math.PI * 2); ctx.fill(); strokeCol(ctx, "#276985", 1.1); ctx.stroke();
    } else if (mouth === "grin") {
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-6.5, 9.5); ctx.quadraticCurveTo(0, 16, 7.5, 8.5); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#361d14", 1.5); ctx.stroke();
    } else {
      strokeCol(ctx, "#361d14", 1.8); ctx.beginPath(); ctx.moveTo(-5, 11); ctx.quadraticCurveTo(2, 13.5, 8, 8.5); ctx.stroke();
    }

    if (st.beard === "stache") {
      strokeCol(ctx, "#1e1624", 2.4);
      ctx.beginPath();
      ctx.moveTo(0, 6.2); ctx.bezierCurveTo(-7, 4, -13, 9.5, -16, 4);
      ctx.moveTo(0, 6.2); ctx.bezierCurveTo(7, 4, 13, 9.5, 16, 4); ctx.stroke();
    }
  }

  // --- Ornate Shaded Weapons ---
  function drawWeaponV2(ctx, type, accent, swing, t) {
    ctx.save(); ctx.translate(21, -21); ctx.rotate(-0.5 + (swing || 0) * 1.55);
    if (type === "halberd") {
      rrect(ctx, -2.5, -56, 5, 78, 2, linGrad(ctx, -2, 0, 3, 0, "#4a2b18", "#9c623b", "#4a2b18"), "#2b160d", 1.6);
      ctx.fillStyle = radGrad(ctx, 4, -48, 26, "rgba(255,100,60,0.45)", "rgba(255,60,30,0)");
      ctx.beginPath(); ctx.arc(4, -48, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = linGrad(ctx, -4, -72, 6, -40, "#fff8eb", "#cfd9e6", "#7a8699");
      ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(6.5, -44); ctx.lineTo(-5.5, -44); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#232a36", 1.6); ctx.stroke();
      ctx.fillStyle = linGrad(ctx, 2, -52, 22, -24, "#fff2e0", "#ff8b4a", "#c92030");
      ctx.beginPath(); ctx.moveTo(2, -50); ctx.bezierCurveTo(22, -50, 24, -26, 12, -20); ctx.quadraticCurveTo(10, -34, 2, -34); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#4a0f18", 1.6); ctx.stroke();
      rrect(ctx, -5, -44, 10, 6, 2, "#ffe680", "#4a2c05", 1.4);
      ctx.fillStyle = "#e82c42"; ctx.beginPath(); ctx.moveTo(-4, -39); ctx.quadraticCurveTo(-12, -30, -7, -20 + Math.sin(t * 7) * 2); ctx.quadraticCurveTo(-1, -28, -2, -39); ctx.closePath(); ctx.fill();
    } else if (type === "guan_dao") {
      rrect(ctx, -2.5, -50, 5, 72, 2, linGrad(ctx, -2, 0, 3, 0, "#3b2314", "#8a5733", "#3b2314"), "#26140c", 1.6);
      ctx.fillStyle = radGrad(ctx, 8, -50, 22, "rgba(70,240,140,0.38)", "rgba(30,180,90,0)");
      ctx.beginPath(); ctx.arc(8, -50, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = linGrad(ctx, -2, -34, 20, -68, "#e6fff2", "#7be3a8", "#1d7a47");
      ctx.beginPath(); ctx.moveTo(-2, -34); ctx.bezierCurveTo(18, -40, 22, -56, 12, -70); ctx.lineTo(2, -52); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#103b23", 1.6); ctx.stroke();
      rrect(ctx, -5, -37, 10, 7, 2, "#ffe47a", "#4a2e08", 1.4);
    } else if (type === "serpent_spear") {
      rrect(ctx, -2.6, -46, 5.2, 68, 2, "#4d3426", "#1f140f", 1.6);
      ctx.fillStyle = linGrad(ctx, -6, -68, 9, -38, "#ffffff", "#b8c7d4", "#5c6c7d");
      ctx.beginPath(); ctx.moveTo(0, -72); ctx.quadraticCurveTo(10, -60, -4, -53); ctx.quadraticCurveTo(10, -45, -2, -37);
      ctx.lineTo(3, -37); ctx.quadraticCurveTo(13, -46, -1, -53); ctx.quadraticCurveTo(13, -60, 0, -72);
      ctx.fill(); strokeCol(ctx, "#1d242e", 1.6); ctx.stroke();
      rrect(ctx, -5.5, -38, 11, 5.5, 2, "#f0be3e", "#4a2e08", 1.4);
    } else if (type === "silver_spear") {
      rrect(ctx, -2, -50, 4, 72, 2, "#d0e1ed", "#293947", 1.5);
      ctx.fillStyle = linGrad(ctx, -6, -70, 6, -46, "#ffffff", "#d9edff", "#6ba0d6");
      ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(7, -46); ctx.lineTo(0, -50); ctx.lineTo(-7, -46); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#1f3a59", 1.5); ctx.stroke();
      ctx.fillStyle = accent || "#4c91ed"; ctx.beginPath(); ctx.moveTo(-2, -45); ctx.quadraticCurveTo(-12, -36, -6, -25); ctx.quadraticCurveTo(-2, -35, -1, -45); ctx.fill();
    } else if (type === "fan_white" || type === "fan_fire" || type === "fan_dark" || type === "fan_silk") {
      const c1 = type === "fan_fire" ? "#ffe680" : type === "fan_dark" ? "#b88cff" : type === "fan_silk" ? "#fff0f6" : "#ffffff";
      const c2 = type === "fan_fire" ? "#e04826" : type === "fan_dark" ? "#3b2369" : type === "fan_silk" ? "#ff85b3" : "#cde8db";
      const edge = type === "fan_fire" ? "#6e1a0a" : type === "fan_dark" ? "#231245" : type === "fan_silk" ? "#8c2b52" : "#386353";
      ctx.fillStyle = linGrad(ctx, -18, -36, 14, -4, c1, c2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-17, -24); ctx.quadraticCurveTo(-11, -39, 1, -36); ctx.quadraticCurveTo(15, -34, 15, -15); ctx.closePath();
      ctx.fill(); strokeCol(ctx, edge, 1.5); ctx.stroke();
      strokeCol(ctx, shadeHex(edge, 40), 1.1); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, -28); ctx.moveTo(0, 0); ctx.lineTo(2, -31); ctx.moveTo(0, 0); ctx.lineTo(9, -23); ctx.stroke();
      rrect(ctx, -2, -3, 4, 10, 1.5, "#8a5a32", "#362015", 1.2);
    } else if (type === "twin_swords" || type === "sword_star" || type === "sword") {
      ctx.fillStyle = linGrad(ctx, -3, -46, 3, -8, "#ffffff", type === "twin_swords" ? "#b0ffd0" : "#dbe7f5", "#7f95ab");
      ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(4, -40); ctx.lineTo(3.2, -9); ctx.lineTo(-3.2, -9); ctx.lineTo(-4, -40); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#203040", 1.4); ctx.stroke();
      rrect(ctx, -9, -11, 18, 5, 2, "#ffe680", "#4a2e08", 1.4);
      rrect(ctx, -2.5, -6, 5, 11, 2, "#6e4326", "#2b160d", 1.3);
      if (type === "twin_swords") {
        ctx.save(); ctx.translate(-9, 7); ctx.rotate(-0.42);
        ctx.fillStyle = linGrad(ctx, -2, -38, 2, -6, "#ffffff", "#a8f7c7", "#52b87c");
        ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(3, -30); ctx.lineTo(2.5, -6); ctx.lineTo(-2.5, -6); ctx.lineTo(-3, -30); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#164f2f", 1.3); ctx.stroke();
        rrect(ctx, -7, -7, 14, 4, 1.5, "#f0be3e", "#4a2e08", 1.2); ctx.restore();
      }
    } else if (type === "med_staff") {
      rrect(ctx, -2.4, -48, 4.8, 70, 2, "#7d5130", "#2e1a0d", 1.5);
      oval(ctx, 0, -54, 8, 8, radGrad(ctx, -2, -56, 8, "#d9ffe6", accent || "#2eb863"), "#14592d", 1.6);
      oval(ctx, -7, -45, 5, 2.5, "#69e88c", "#14592d", 1.1, -0.5); oval(ctx, 7, -45, 5, 2.5, "#69e88c", "#14592d", 1.1, 0.5);
    } else if (type === "hammer") {
      rrect(ctx, -2.5, -36, 5, 54, 2, "#6e472b", "#26150c", 1.5);
      rrect(ctx, -14, -54, 28, 20, 6, linGrad(ctx, -14, -54, 14, -34, "#8593a3", "#4c5663", "#2d3540"), "#1b2026", 1.8);
    } else if (type === "cleaver") {
      rrect(ctx, -2.4, -14, 4.8, 24, 2, "#613e25", "#29160c", 1.5);
      ctx.fillStyle = linGrad(ctx, -4, -50, 18, -12, "#ffffff", "#c2ccd6", "#647280");
      ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(12, -12); ctx.lineTo(19, -54); ctx.lineTo(-2, -48); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#202833", 1.6); ctx.stroke();
    } else if (type === "oar") {
      rrect(ctx, -2.4, -26, 4.8, 46, 2, "#6e4226", "#2b160d", 1.5);
      rrect(ctx, -9, -54, 18, 30, 7, linGrad(ctx, -9, -54, 9, -24, "#e06d2e", "#8a2b14"), "#3d1208", 1.6);
      ctx.fillStyle = "#ffae2b"; ctx.beginPath(); ctx.moveTo(-9, -46); ctx.quadraticCurveTo(-6, -64, 0, -56); ctx.quadraticCurveTo(6, -68, 9, -46); ctx.closePath(); ctx.fill();
    } else if (type === "drumstick") {
      rrect(ctx, -3, -24, 6, 30, 2, "#fff5e6", "#5c3b28", 1.5);
      oval(ctx, -3, 6, 4, 3.8, "#fff5e6", "#5c3b28", 1.4); oval(ctx, 3, 6, 4, 3.8, "#fff5e6", "#5c3b28", 1.4);
      oval(ctx, 0, -34, 13, 17, radGrad(ctx, -3, -40, 17, "#f0903c", "#9e3e14"), "#4a1b08", 1.7, 0.14);
    } else if (type === "banner") {
      rrect(ctx, -2, -56, 4, 74, 2, "#f0be3e", "#4a2e08", 1.4);
      rrect(ctx, 2, -54, 23, 28, 3, "#ffe875", "#6e4706", 1.6);
      oval(ctx, 13.5, -40, 7, 7, "#c98b16", "#593805", 1.3);
    } else if (type === "bow") {
      strokeCol(ctx, "#784922", 4.0); ctx.beginPath(); ctx.arc(-4, -22, 20, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
      strokeCol(ctx, "#f7f3e6", 1.4); ctx.beginPath(); ctx.moveTo(-1, -42); ctx.lineTo(-1, -2); ctx.stroke();
    } else if (type === "hoe") {
      rrect(ctx, -2, -40, 4, 60, 2, "#734e30", "#2e1c0f", 1.4);
      rrect(ctx, -2, -42, 18, 7.5, 2, "#b8c7d4", "#222a33", 1.4);
    } else if (type === "club") {
      ctx.fillStyle = linGrad(ctx, -8, -42, 8, 12, "#8c6140", "#4d311d");
      ctx.beginPath(); ctx.moveTo(-2, 12); ctx.lineTo(2, 12); ctx.lineTo(10, -44); ctx.lineTo(-10, -44); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#26160c", 1.5); ctx.stroke();
    } else {
      rrect(ctx, -2.4, -48, 4.8, 68, 2, "#614026", "#29160c", 1.5);
      oval(ctx, 0, -52, 8.5, 8.5, radGrad(ctx, -2, -54, 9, "#fff6ad", accent || "#e0a91f"), "#4a2e08", 1.5);
    }
    ctx.restore();
  }

  // --- Data-Driven Chibi Hero Renderer for ALL 36 Heroes ---
  function drawHero(ctx, heroId, x, y, scale, opts) {
    const o = opts || {};
    const h = DATA.HERO_MAP[heroId] || DATA.HEROES[0];
    const p = h.palette;
    const st = h.style || {};
    const ink = p.dark || "#2e1a12";
    const t = o.time || 0;
    const phase = o.phase || 0;
    const bob = o.dead ? 0 : Math.sin(t * 4.6 + phase) * 2.1;
    const squash = o.dead ? 1 : 1 + Math.sin(t * 4.6 + phase) * 0.025;
    const swing = o.attackAnim || 0;
    const isHurt = !o.dead && (o.hitFlash || 0) > 0.25;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale((o.flip ? -1 : 1) * (scale || 1), scale || 1);

    if (!o.noShadow) {
      const sg = ctx.createRadialGradient(0, 2, 4, 0, 2, 26);
      sg.addColorStop(0, "rgba(43,26,18,0.34)"); sg.addColorStop(1, "rgba(43,26,18,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(0, 2, 26, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (isHurt) { ctx.translate(-4 * o.hitFlash, 0); ctx.rotate(-0.08 * o.hitFlash); }
    if (o.dead) { ctx.translate(0, -13); ctx.rotate(-Math.PI * 0.48); }
    ctx.translate(0, bob);
    if (o.lunge) ctx.translate(o.lunge * 17, 0);
    ctx.scale(squash, 2 - squash);

    // Real transparent WebP sprite renderer (falls back seamlessly to procedural below)
    const realImg = heroImgCache[heroId];
    if (realImg && realImg.complete && realImg.naturalWidth > 0) {
      if (o.hasShield) {
        ctx.fillStyle = radGrad(ctx, 0, -34, 40, "rgba(130,225,255,0.12)", "rgba(65,185,255,0.34)");
        ctx.beginPath(); ctx.ellipse(0, -34, 36, 40, 0, 0, Math.PI * 2); ctx.fill(); strokeCol(ctx, "#66d9ff", 2.0); ctx.stroke();
      }
      ctx.save();
      if (swing > 0.1) ctx.rotate(swing * 0.22);
      const dw = 84, dh = 84;
      ctx.drawImage(realImg, -dw / 2, -dh + 4, dw, dh);
      ctx.restore();
      if (swing > 0.35 && !o.dead) {
        ctx.save(); ctx.translate(22, -28);
        const sa = Math.min(1, (swing - 0.3) * 1.4);
        ctx.globalAlpha = sa * 0.85;
        strokeCol(ctx, p.accent || "#ffe680", 7 * sa); ctx.beginPath(); ctx.arc(0, 0, 34, -Math.PI * 0.55, Math.PI * 0.35); ctx.stroke();
        strokeCol(ctx, "#ffffff", 3 * sa); ctx.beginPath(); ctx.arc(0, 0, 34, -Math.PI * 0.45, Math.PI * 0.25); ctx.stroke();
        ctx.restore();
      }
      if (o.hitFlash && o.hitFlash > 0 && !o.dead) {
        ctx.fillStyle = radGrad(ctx, 0, -36, 38, `rgba(255,255,245,${Math.min(0.58, o.hitFlash * 0.65)})`, "rgba(255,255,245,0)");
        ctx.beginPath(); ctx.ellipse(0, -36, 34, 40, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (o.hasShield) {
      ctx.fillStyle = radGrad(ctx, 0, -32, 38, "rgba(130,225,255,0.12)", "rgba(65,185,255,0.34)");
      ctx.beginPath(); ctx.ellipse(0, -32, 34, 39, 0, 0, Math.PI * 2); ctx.fill(); strokeCol(ctx, "#66d9ff", 2.0); ctx.stroke();
    }

    // Back cape / ribbons / gourd
    if (st.cape) {
      const sway = Math.sin(t * 5.5 + phase) * 4;
      ctx.fillStyle = linGrad(ctx, 0, -38, -14, -4, shadeHex(p.primary, 16), shadeHex(p.primary, -50));
      ctx.beginPath(); ctx.moveTo(-14, -36); ctx.bezierCurveTo(-28, -22, -31 + sway, -10, -25 + sway, -3);
      ctx.quadraticCurveTo(-4, -9, 14, -5); ctx.lineTo(10, -36); ctx.closePath();
      ctx.fill(); strokeCol(ctx, shadeHex(ink, -20), 1.5); ctx.stroke();
    }
    if (st.ribbon) {
      const rw = Math.sin(t * 4.5) * 6;
      strokeCol(ctx, "rgba(255,140,185,0.75)", 5.2);
      ctx.beginPath(); ctx.moveTo(-10, -35); ctx.bezierCurveTo(-34, -46 + rw, -38, -10 - rw, -24, -4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -35); ctx.bezierCurveTo(32, -48 - rw, 36, -14 + rw, 22, -5); ctx.stroke();
    }
    if (st.gourd) {
      oval(ctx, -18, -20, 10.5, 11, radGrad(ctx, -20, -24, 12, "#ffe082", "#c77d1c"), "#5c350a", 1.6);
      oval(ctx, -20, -33, 6.8, 7.2, radGrad(ctx, -22, -35, 8, "#ffeba3", "#d48d24"), "#5c350a", 1.5);
      rrect(ctx, -23.5, -42, 7, 4.5, 1.5, "#a63a24", "#4a170c", 1.3);
    }

    // Boots
    oval(ctx, -9.5, -3.5, 7.8, 4.8, "#472f22", "#1f120d", 1.5);
    oval(ctx, 9.5, -3.5, 7.8, 4.8, "#472f22", "#1f120d", 1.5);

    // Chubby body
    const bw = st.belly ? 26 : st.eye === "sparkle" ? 19.5 : 22;
    const bh = st.belly ? 21 : 19;
    const bodyGrad = radGrad(ctx, -2, -23, bw + 4, shadeHex(p.primary, 38), shadeHex(p.primary, -36));
    oval(ctx, 0, -19.5, bw, bh, bodyGrad, ink, 1.8);

    // Collar
    ctx.fillStyle = linGrad(ctx, -10, -37, 10, -25, shadeHex(p.secondary, 25), shadeHex(p.secondary, -20));
    ctx.beginPath(); ctx.moveTo(-11, -35); ctx.lineTo(0, -24); ctx.lineTo(11, -35); ctx.lineTo(6, -37); ctx.lineTo(0, -29); ctx.lineTo(-6, -37); ctx.closePath();
    ctx.fill(); strokeCol(ctx, shadeHex(ink, -10), 1.3); ctx.stroke();

    if (st.belly) {
      oval(ctx, 2, -17.5, 15.5, 12.5, radGrad(ctx, 2, -20, 17, shadeHex(p.skin, 18), shadeHex(p.skin, -28)), shadeHex(p.skin, -90), 1.5);
      strokeCol(ctx, shadeHex(p.skin, -90), 1.4); ctx.beginPath(); ctx.arc(3, -14.5, 2.0, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      rrect(ctx, -bw + 3.5, -14.5, (bw - 3.5) * 2, 6.2, 3, p.secondary, shadeHex(ink, -10), 1.4);
      rrect(ctx, -3.5, -15.5, 9, 8.2, 2.5, "#ffe680", "#4a2c05", 1.3);
      oval(ctx, 1, -11.4, 2.3, 2.3, p.accent || "#52f28f", null);
    }

    // Shoulders & back hand
    const shGrad = radGrad(ctx, -18, -32, 9, shadeHex(p.secondary, 30), shadeHex(p.secondary, -35));
    oval(ctx, -19, -29.5, 8.2, 6.2, h.role === "tank" || h.role === "dps" ? shGrad : bodyGrad, ink, 1.5, -0.3);
    oval(ctx, -20.5, -22, 5.2, 5.0, p.skin, shadeHex(p.skin, -100), 1.4);

    drawWeaponV2(ctx, st.weapon || "sword", p.accent, swing, t);
    oval(ctx, 19.5, -21, 5.6, 5.2, p.skin, shadeHex(p.skin, -100), 1.4);

    // --- HEAD ---
    ctx.save(); ctx.translate(0, -49.5);
    if (st.ears === "long") {
      oval(ctx, -23.5, 11, 6.2, 16, p.skin, shadeHex(p.skin, -100), 1.5, 0.14);
      oval(ctx, 23.5, 11, 6.2, 16, p.skin, shadeHex(p.skin, -100), 1.5, -0.14);
    }
    if (st.hat === "buns_pink" || st.hat === "buns_blue") {
      const bc = st.hat === "buns_blue" ? "#4c91ed" : "#ff7aa8";
      oval(ctx, -19.5, -14.5, 8.8, 8.8, "#2d1d26", "#1a0e16", 1.5);
      oval(ctx, 19.5, -14.5, 8.8, 8.8, "#2d1d26", "#1a0e16", 1.5);
      oval(ctx, -19.5, -14.5, 3.5, 3.5, bc, null); oval(ctx, 19.5, -14.5, 3.5, 3.5, bc, null);
    }
    if (st.hat === "lu_bo") {
      const sw = Math.sin(t * 5.8) * 5;
      [-1, 1].forEach((dir) => {
        strokeCol(ctx, "#3d2207", 5.6);
        ctx.beginPath(); ctx.moveTo(dir * 6, -24); ctx.bezierCurveTo(dir * 26, -54, dir * 48, -32 + sw * dir, dir * 56, -58 + sw); ctx.stroke();
        strokeCol(ctx, "#e8b438", 3.4);
        ctx.beginPath(); ctx.moveTo(dir * 6, -24); ctx.bezierCurveTo(dir * 26, -54, dir * 48, -32 + sw * dir, dir * 56, -58 + sw); ctx.stroke();
        oval(ctx, dir * 56, -58 + sw, 6.0, 3.2, "#e82c42", "#3d0f18", 1.2, dir * 0.4);
      });
    }

    drawFace(ctx, h, o.dead ? "dead" : isHurt ? "hurt" : "normal", t);

    // Beards
    if (st.beard === "quan_vu") {
      const bs = Math.sin(t * 4.2) * 2.5;
      [-8, 0, 8].forEach((bx, idx) => {
        const len = idx === 1 ? 52 : 39;
        ctx.fillStyle = "#1c1816";
        ctx.beginPath(); ctx.moveTo(bx - 4.8, 10); ctx.quadraticCurveTo(bx - 6 + bs * 0.5, len * 0.55, bx + bs, len); ctx.quadraticCurveTo(bx + 6 + bs * 0.5, len * 0.55, bx + 4.8, 10); ctx.closePath();
        ctx.fill(); strokeCol(ctx, "#0e0b0a", 1.2); ctx.stroke();
      });
    } else if (st.beard === "wild") {
      ctx.fillStyle = "#1f1a18";
      ctx.beginPath(); ctx.moveTo(-20, 4); ctx.lineTo(-27, 11); ctx.lineTo(-19, 16); ctx.lineTo(-23, 25); ctx.lineTo(-8, 22); ctx.lineTo(0, 30); ctx.lineTo(8, 22); ctx.lineTo(23, 25); ctx.lineTo(19, 16); ctx.lineTo(27, 11); ctx.lineTo(20, 4); ctx.quadraticCurveTo(0, 17, -20, 4); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#0d0a09", 1.4); ctx.stroke();
    } else if (st.beard === "white_long") {
      ctx.fillStyle = "#f2f5f7";
      ctx.beginPath(); ctx.moveTo(-10, 12); ctx.quadraticCurveTo(0, 38, 10, 12); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#6b737a", 1.3); ctx.stroke();
    } else if (st.beard === "white_fluff") {
      oval(ctx, 0, 18, 12.5, 8.8, "#f7f9fa", "#6b737a", 1.3);
    } else if (st.beard === "red") {
      ctx.fillStyle = "#b84a1f"; ctx.beginPath(); ctx.moveTo(-9, 11); ctx.quadraticCurveTo(0, 29, 9, 11); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#4a1906", 1.2); ctx.stroke();
    } else if (st.beard === "fan") {
      ctx.fillStyle = "#291e21"; ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(-20, 22); ctx.lineTo(-8, 26); ctx.lineTo(0, 20); ctx.lineTo(8, 26); ctx.lineTo(20, 22); ctx.lineTo(16, 10); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#140d0f", 1.3); ctx.stroke();
    } else if (st.beard === "goatee") {
      ctx.fillStyle = "#2b221e"; ctx.beginPath(); ctx.moveTo(-4, 15); ctx.quadraticCurveTo(0, 28, 4, 15); ctx.closePath(); ctx.fill();
    } else if (st.beard === "short") {
      ctx.fillStyle = "#2b201c"; ctx.beginPath(); ctx.moveTo(-10, 14); ctx.quadraticCurveTo(0, 22, 10, 14); ctx.closePath(); ctx.fill();
    }

    // Hats / Helmets / Hair
    const hat = st.hat || "iron_helm";
    if (hat === "lu_bo") {
      rrect(ctx, -19, -27, 38, 13, 5, "#f5c542", "#4a2704", 1.6); oval(ctx, 0, -21, 5.2, 5.2, "#e82c42", "#4a0810", 1.3);
    } else if (hat === "quan_vu") {
      rrect(ctx, -21.5, -24, 43, 13, 6, p.primary, "#0e3b20", 1.6); rrect(ctx, -14, -29, 28, 8, 4, "#f5c542", "#4a2e08", 1.3);
    } else if (hat === "bagua_cap") {
      ctx.fillStyle = p.secondary;
      ctx.beginPath(); ctx.moveTo(-19.5, -12); ctx.lineTo(-15, -35); ctx.quadraticCurveTo(0, -39, 15, -35); ctx.lineTo(19.5, -12); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#0e2b22", 1.5); ctx.stroke();
      rrect(ctx, -20.5, -16, 41, 6.5, 3, "#f5fff9", "#1b4537", 1.3); oval(ctx, 0, -25, 4.5, 4.5, "#f0be3e", "#4a2e08", 1.2);
    } else if (hat === "emperor_cap") {
      rrect(ctx, -19, -29, 38, 16, 5, p.primary, "#160a26", 1.6); rrect(ctx, -12, -33, 24, 6, 3, "#ffe680", "#4a2e08", 1.3); oval(ctx, 0, -21, 4.5, 4.5, "#f0be3e", "#4a2e08", 1.2);
    } else if (hat === "luu_bi") {
      rrect(ctx, -19, -28, 38, 15, 6, p.primary, "#0e3b20", 1.6); strokeCol(ctx, "#ffe680", 2.8); ctx.beginPath(); ctx.moveTo(-24, -22); ctx.lineTo(24, -22); ctx.stroke(); oval(ctx, 0, -21, 4.5, 4.5, "#f5c542", "#4a2e08", 1.2);
    } else if (hat === "plume_helm" || hat === "lion_helm") {
      ctx.fillStyle = hat === "lion_helm" ? "#f5c542" : "#dce9f2";
      ctx.beginPath(); ctx.arc(0, -12, 19.5, Math.PI, 0); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#2e4661", 1.5); ctx.stroke();
      oval(ctx, 0, -29, 5.2, 9.5, "#ffffff", p.secondary, 1.3); oval(ctx, 0, -16, 4.2, 4.2, p.accent || "#3b87d6", null);
    } else if (hat === "spiky_band" || hat === "spiky") {
      ctx.fillStyle = "#26201f";
      ctx.beginPath(); ctx.moveTo(-21, -8); ctx.lineTo(-24, -23); ctx.lineTo(-10, -29); ctx.lineTo(0, -20); ctx.lineTo(10, -30); ctx.lineTo(24, -21); ctx.lineTo(21, -8); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#0e0b0a", 1.4); ctx.stroke();
      if (hat === "spiky_band") rrect(ctx, -21.5, -15, 43, 6.2, 2.5, "#d9383a", "#4a0b11", 1.3);
    } else if (hat === "hood_cap") {
      ctx.fillStyle = p.primary; ctx.beginPath(); ctx.arc(0, -10, 21.5, Math.PI * 0.96, Math.PI * 0.04); ctx.lineTo(0, -35); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#121b33", 1.5); ctx.stroke();
      oval(ctx, 0, -18, 4.2, 4.2, p.secondary, "#341459", 1.2);
    } else if (hat === "topknot") {
      oval(ctx, 0, -24, 7.5, 6.8, "#2e221e", "#17110e", 1.4); rrect(ctx, -20.5, -16, 41, 6, 2.5, "#e04f3e", "#5c160e", 1.3);
    } else if (hat === "chu_du" || hat === "bandana_gold") {
      ctx.fillStyle = "#2b2024"; ctx.beginPath(); ctx.arc(0, -11, 20, Math.PI, 0); ctx.fill();
      rrect(ctx, -21, -16, 42, 7, 3, p.secondary, "#4d1108", 1.3); oval(ctx, 0, -12.5, 4, 4, "#ffe066", "#5e3e06", 1.2);
    } else if (hat === "jade_crown") {
      rrect(ctx, -19.5, -24.5, 39, 12.5, 4.5, "#f5c542", "#4a2e08", 1.5); oval(ctx, 0, -18, 4.6, 4.6, "#3cd07d", "#145430", 1.2);
    } else if (hat === "pirate") {
      ctx.fillStyle = p.primary; ctx.beginPath(); ctx.arc(0, -10, 21, Math.PI, 0); ctx.fill(); strokeCol(ctx, "#4a1e04", 1.5); ctx.stroke(); oval(ctx, 18.5, -14, 4.6, 4.6, "#ffe066", "#5e3e06", 1.2);
    } else if (hat === "bald_band") {
      oval(ctx, -8, -13, 5.5, 2.6, "rgba(255,255,255,0.65)", null, 0, -0.38);
      rrect(ctx, 4, -18.5, 12.5, 7, 2, "#fff5eb", "#6e503d", 1.2);
      strokeCol(ctx, "#d9383a", 1.5); ctx.beginPath(); ctx.moveTo(8, -15); ctx.lineTo(12.5, -15); ctx.moveTo(10.2, -17.2); ctx.lineTo(10.2, -12.8); ctx.stroke();
    } else if (hat === "bald") {
      oval(ctx, -6, -13, 5.5, 2.5, "rgba(255,255,255,0.5)", null, 0, -0.35);
    } else if (hat === "buns_pink" || hat === "buns_blue") {
      ctx.fillStyle = "#2d1d26"; ctx.beginPath(); ctx.arc(0, -10, 21, Math.PI, 0); ctx.fill(); strokeCol(ctx, "#1a0e16", 1.4); ctx.stroke();
      oval(ctx, -9, -16, 4.6, 4.6, hat === "buns_blue" ? "#6ebeff" : "#ff7aa8", "#4a1a36", 1.2);
    } else if (hat === "med_cap") {
      rrect(ctx, -17, -26, 34, 13, 5, p.primary, "#241047", 1.5); oval(ctx, 0, -19.5, 5.2, 5.2, "#f0fff5", "#1e6e3c", 1.2);
      strokeCol(ctx, "#2eb863", 2.0); ctx.beginPath(); ctx.moveTo(-2.8, -19.5); ctx.lineTo(2.8, -19.5); ctx.moveTo(0, -22.3); ctx.lineTo(0, -16.7); ctx.stroke();
    } else if (hat === "tyrant_crown") {
      ctx.fillStyle = "#f5c542"; ctx.beginPath(); ctx.moveTo(-16, -15); ctx.lineTo(-19, -29); ctx.lineTo(-7, -21); ctx.lineTo(0, -33); ctx.lineTo(7, -21); ctx.lineTo(19, -29); ctx.lineTo(16, -15); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#4a2e08", 1.5); ctx.stroke();
    } else if (hat === "tall_crown") {
      rrect(ctx, -14, -40, 28, 26, 4, "#f5c542", "#4a2e08", 1.5); rrect(ctx, -20.5, -19, 41, 7, 2, "#7c32b5", "#341052", 1.4); oval(ctx, 0, -29, 4.8, 4.8, "#e32636", null);
    } else if (hat === "scholar_cap") {
      rrect(ctx, -17, -28, 34, 14, 5, p.primary, ink, 1.5); rrect(ctx, -21, -17, 42, 5, 2, p.secondary, ink, 1.3);
    } else {
      ctx.fillStyle = linGrad(ctx, -20, -26, 20, -10, shadeHex(p.primary, 20), p.dark);
      ctx.beginPath(); ctx.arc(0, -11, 20, Math.PI, 0); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#1f1c1b", 1.5); ctx.stroke();
      rrect(ctx, -21, -16, 42, 6, 2.5, p.secondary, "#3d2210", 1.3);
    }

    ctx.restore(); // head

    // Slash arc
    if (swing > 0.35 && !o.dead) {
      ctx.save(); ctx.translate(22, -26);
      const sa = Math.min(1, (swing - 0.3) * 1.4);
      ctx.globalAlpha = sa * 0.85;
      strokeCol(ctx, p.accent || "#ffe680", 7 * sa); ctx.beginPath(); ctx.arc(0, 0, 32, -Math.PI * 0.55, Math.PI * 0.35); ctx.stroke();
      strokeCol(ctx, "#ffffff", 3 * sa); ctx.beginPath(); ctx.arc(0, 0, 32, -Math.PI * 0.45, Math.PI * 0.25); ctx.stroke();
      ctx.restore();
    }

    if (o.hitFlash && o.hitFlash > 0 && !o.dead) {
      ctx.fillStyle = radGrad(ctx, 0, -34, 34, `rgba(255,255,245,${Math.min(0.55, o.hitFlash * 0.6)})`, "rgba(255,255,245,0)");
      ctx.beginPath(); ctx.ellipse(0, -34, 30, 38, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // --- Draw Active Companion Pet Floating Beside Team ---
  function drawPetOnCanvas(ctx, petId, x, y, t) {
    const pet = DATA.PETS.find((p) => p.id === petId);
    if (!pet) return;
    const bob = Math.sin(t * 4) * 5;
    ctx.save(); ctx.translate(x, y + bob);
    // Soft glow
    ctx.fillStyle = radGrad(ctx, 0, 0, 26, shadeHex(pet.color, 60) + "aa", "rgba(255,255,255,0)");
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    // Cute round chibi spirit beast orb
    oval(ctx, 0, 0, 15, 13, radGrad(ctx, -4, -4, 16, shadeHex(pet.color, 45), pet.color), "#361e10", 1.8);
    // Ears
    oval(ctx, -9, -12, 4.5, 6.5, pet.color, "#361e10", 1.5, -0.3);
    oval(ctx, 9, -12, 4.5, 6.5, pet.color, "#361e10", 1.5, 0.3);
    // Sparkling eyes
    oval(ctx, -5, -1, 2.5, 2.8, "#2b160e", null); oval(ctx, 5, -1, 2.5, 2.8, "#2b160e", null);
    oval(ctx, -5.8, -2, 1.0, 1.0, "#fff", null); oval(ctx, 4.2, -2, 1.0, 1.0, "#fff", null);
    // Mini tag
    ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#ffe885";
    ctx.strokeStyle = "#2b160e"; ctx.lineWidth = 2.4; ctx.strokeText(pet.name, 0, 23); ctx.fillText(pet.name, 0, 23);
    ctx.restore();
  }

  // --- Enemies & Bosses ---
  function drawEnemy(ctx, enemy, x, y, scale, opts) {
    const o = opts || {};
    const t = o.time || 0;
    const isBoss = !!enemy.isBoss;
    const s = (scale || 1) * (isBoss ? 1.24 : 1);

    if (isBoss && enemy.heroLike && DATA.HERO_MAP[enemy.heroLike]) {
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = radGrad(ctx, 0, 2, 38 * s, "rgba(227,38,54,0.42)", "rgba(227,38,54,0)");
      ctx.beginPath(); ctx.ellipse(0, 2, 38 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawHero(ctx, enemy.heroLike, x, y, s, { flip: true, time: t, phase: o.phase, attackAnim: o.attackAnim, lunge: o.lunge, hitFlash: o.hitFlash, dead: o.dead, noShadow: true });
      return;
    }

    const bob = o.dead ? 0 : Math.sin(t * 5 + (o.phase || 0)) * 2.0;
    const bodyCol = enemy.color || "#dfb024";
    const darkCol = enemy.dark || shadeHex(bodyCol, -65);
    const isHurt = !o.dead && (o.hitFlash || 0) > 0.25;

    ctx.save(); ctx.translate(x, y); ctx.scale(-s, s);
    ctx.fillStyle = "rgba(43,26,18,0.28)"; ctx.beginPath(); ctx.ellipse(0, 2, isBoss ? 30 : 22, isBoss ? 8.5 : 6.5, 0, 0, Math.PI * 2); ctx.fill();
    if (isHurt) { ctx.translate(-4 * o.hitFlash, 0); ctx.rotate(-0.08 * o.hitFlash); }
    if (o.dead) { ctx.translate(0, -13); ctx.rotate(-Math.PI * 0.48); }
    ctx.translate(0, bob); if (o.lunge) ctx.translate(o.lunge * 16, 0);

    oval(ctx, -9, -3.5, 7.2, 4.5, "#3b261c", "#1c120d", 1.5); oval(ctx, 9, -3.5, 7.2, 4.5, "#3b261c", "#1c120d", 1.5);
    oval(ctx, 0, -19, isBoss ? 24 : 20, isBoss ? 20 : 17.5, radGrad(ctx, -2, -23, 24, shadeHex(bodyCol, 32), darkCol), shadeHex(darkCol, -25), 1.8);
    rrect(ctx, -17.5, -14.5, 35, 5.5, 2.5, "#3d261a", "#1f120c", 1.4); oval(ctx, 1, -11.7, 3.6, 3.6, isBoss ? "#ffe066" : "#d9c282", "#4a2e08", 1.2);
    drawWeaponV2(ctx, enemy.weapon || "hoe", bodyCol, o.attackAnim || 0, t);
    oval(ctx, 18.5, -20, 5.2, 4.8, "#f5c7a3", "#6e4226", 1.4);

    ctx.save(); ctx.translate(0, -46);
    oval(ctx, 0, 0, 20, 18.5, radGrad(ctx, -2, -6, 25, "#ffdfc4", "#e3ad88"), "#593522", 1.7);
    if (o.dead) {
      strokeCol(ctx, "#2c1914", 2.1); [-7.5, 8].forEach((ex) => { ctx.beginPath(); ctx.moveTo(ex - 3.5, -4); ctx.lineTo(ex + 3.5, 2.5); ctx.moveTo(ex + 3.5, -4); ctx.lineTo(ex - 3.5, 2.5); ctx.stroke(); });
    } else if (isHurt) {
      strokeCol(ctx, "#361d14", 2.0); ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(-4, -1); ctx.lineTo(-11, 2.5); ctx.moveTo(11, -5); ctx.lineTo(4, -1); ctx.lineTo(11, 2.5); ctx.stroke();
    } else {
      [-7.5, 8].forEach((ex) => { oval(ctx, ex, -1.5, 4.6, 4.8, "#fffdf7", "#2b1a12", 1.6); ctx.fillStyle = isBoss ? "#c92a2a" : "#2b1a12"; ctx.beginPath(); ctx.arc(ex + 0.8, -1, 2.1, 0, Math.PI * 2); ctx.fill(); });
      strokeCol(ctx, "#2b1a12", 2.0); ctx.beginPath(); ctx.moveTo(-13, isBoss ? -9 : -6); ctx.lineTo(-3.5, -6.5); ctx.moveTo(3.5, -6.5); ctx.lineTo(13, isBoss ? -9 : -6); ctx.stroke();
      if (isBoss) { ctx.beginPath(); ctx.moveTo(-6, 9); ctx.quadraticCurveTo(0, 14, 7, 8); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(-5, 8.5); ctx.quadraticCurveTo(0, 12, 5, 8.5); ctx.stroke(); rrect(ctx, -2.5, 8.8, 5, 4.2, 1, "#ffffff", "#3d2217", 1.2); }
    }
    if (isBoss) {
      ctx.fillStyle = "#f5c542"; ctx.beginPath(); ctx.moveTo(-19, -12); ctx.lineTo(-21, -29); ctx.lineTo(-8, -21); ctx.lineTo(0, -34); ctx.lineTo(8, -21); ctx.lineTo(21, -29); ctx.lineTo(19, -12); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#4a2e08", 1.5); ctx.stroke();
    } else {
      ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(0, -9.5, 20.5, Math.PI, 0); ctx.fill(); strokeCol(ctx, shadeHex(darkCol, -25), 1.5); ctx.stroke();
      rrect(ctx, -20.5, -14.5, 41, 5.5, 2, bodyCol, shadeHex(darkCol, -25), 1.4);
    }
    ctx.restore();
    if (o.hitFlash && o.hitFlash > 0 && !o.dead) {
      ctx.fillStyle = radGrad(ctx, 0, -34, 30, `rgba(255,255,245,${Math.min(0.55, o.hitFlash * 0.6)})`, "rgba(255,255,245,0)");
      ctx.beginPath(); ctx.ellipse(0, -34, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // --- Parallax Battlefield ---
  function drawPeachTree(ctx, x, y, s, type, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sway = Math.sin(t * 2.2 + x * 0.05) * 2.4;
    ctx.fillStyle = "#5c3923"; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-3, -18, -2, -32); ctx.lineTo(3, -32); ctx.quadraticCurveTo(4, -18, 6, 0); ctx.closePath(); ctx.fill();
    const c1 = type === "peach" ? "#ff9ec2" : type === "autumn" ? "#ff9b42" : type === "ember" ? "#d94e2b" : "#3a7d52";
    const c2 = type === "peach" ? "#ffd4e4" : type === "autumn" ? "#ffd470" : type === "ember" ? "#ff9e42" : "#64ad75";
    [[-14, -32, 14], [14, -31, 13], [0, -40, 17]].forEach(([cx, cy, r]) => oval(ctx, cx + sway * 0.6, cy, r, r * 0.85, radGrad(ctx, cx - 3, cy - 4, r, c2, c1), shadeHex(c1, -75), 1.1));
    ctx.restore();
  }

  function drawBackground(ctx, w, h, theme, time) {
    const t = time || 0;
    const tIdx = Math.max(0, DATA.ARENA_THEMES.indexOf(theme));
    const bgImg = bgImgCache[tIdx];
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      const ir = bgImg.naturalWidth / bgImg.naturalHeight;
      const cr = w / h;
      let dw, dh, dx, dy;
      if (cr > ir) { dw = w; dh = w / ir; dx = 0; dy = (h - dh) * 0.62; }
      else { dh = h; dw = h * ir; dx = (w - dw) * 0.5; dy = 0; }
      ctx.drawImage(bgImg, dx, dy, dw, dh);
      // Subtle live ambient petals / embers floating over painted art
      for (let i = 0; i < 8; i++) {
        const fx = (w * ((i * 0.17 + t * 0.032 + Math.sin(t * 0.9 + i) * 0.015) % 1));
        const fy = ((i * 38 + t * 18) % (h * 0.9));
        oval(ctx, fx, fy, 3.2, 1.9, theme.petal || "#ffb0c8", null, 0, t * 2.4 + i);
      }
      return;
    }
    const horizon = h * 0.54;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, theme.skyTop); sky.addColorStop(0.58, theme.skyMid || theme.skyTop); sky.addColorStop(1, theme.skyBot);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    const sunX = w * 0.52, sunY = h * 0.22;
    ctx.save(); ctx.translate(sunX, sunY); ctx.rotate(t * 0.05); ctx.fillStyle = "rgba(255,250,210,0.16)";
    for (let i = 0; i < 10; i++) { ctx.rotate(Math.PI / 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -w); ctx.lineTo(14, -w); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = radGrad(ctx, sunX, sunY, 54, "rgba(255,248,200,0.85)", "rgba(255,235,160,0)");
    ctx.beginPath(); ctx.arc(sunX, sunY, 54, 0, Math.PI * 2); ctx.fill();
    oval(ctx, sunX, sunY, 21, 21, "#fff8d6", null);

    for (let i = 0; i < 4; i++) {
      const cx = ((w + 180) * ((i * 0.29 + t * 0.014) % 1)) - 90, cy = 28 + (i % 3) * 24;
      ctx.fillStyle = "rgba(255,252,245,0.82)";
      ctx.beginPath(); ctx.ellipse(cx, cy, 24, 11, 0, 0, Math.PI * 2); ctx.ellipse(cx + 20, cy - 5, 22, 13, 0, 0, Math.PI * 2); ctx.ellipse(cx + 40, cy, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = theme.farMtn || theme.hill1;
    ctx.beginPath(); ctx.moveTo(0, horizon); ctx.lineTo(0, h * 0.42); ctx.quadraticCurveTo(w * 0.14, h * 0.27, w * 0.28, h * 0.40); ctx.quadraticCurveTo(w * 0.46, h * 0.25, w * 0.65, h * 0.39); ctx.quadraticCurveTo(w * 0.84, h * 0.24, w, h * 0.38); ctx.lineTo(w, horizon); ctx.closePath(); ctx.fill();

    const fx = w * 0.72, fy = h * 0.46;
    ctx.fillStyle = shadeHex(theme.midMtn || theme.hill2, -25); ctx.fillRect(fx - 38, fy - 16, 76, 22);
    for (let i = -36; i <= 30; i += 10) ctx.fillRect(fx + i, fy - 20, 6, 5);
    ctx.fillStyle = "#5c3329";
    ctx.beginPath(); ctx.moveTo(fx - 26, fy - 18); ctx.quadraticCurveTo(fx, fy - 34, fx + 26, fy - 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx - 19, fy - 28); ctx.quadraticCurveTo(fx, fy - 43, fx + 19, fy - 28); ctx.closePath(); ctx.fill();

    ctx.fillStyle = linGrad(ctx, 0, h * 0.44, 0, h * 0.62, theme.hill1, theme.hill2);
    ctx.beginPath(); ctx.moveTo(0, h * 0.59); ctx.quadraticCurveTo(w * 0.25, h * 0.44, w * 0.52, h * 0.54); ctx.quadraticCurveTo(w * 0.78, h * 0.45, w, h * 0.56); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

    drawPeachTree(ctx, w * 0.08, h * 0.58, 0.86, theme.treeType || "peach", t);
    drawPeachTree(ctx, w * 0.41, h * 0.57, 0.72, theme.treeType || "peach", t);
    drawPeachTree(ctx, w * 0.94, h * 0.58, 0.82, theme.treeType || "peach", t);

    [w * 0.14, w * 0.79].forEach((bx, idx) => {
      const by = h * 0.57; rrect(ctx, bx - 1.8, by - 42, 3.6, 46, 1.5, "#6e472b", "#2e1a0e", 1.2);
      const wave = Math.sin(t * 4.2 + idx) * 3.5;
      ctx.fillStyle = idx === 0 ? theme.flag : "#c42e2e";
      ctx.beginPath(); ctx.moveTo(bx + 2, by - 40); ctx.quadraticCurveTo(bx + 15, by - 42 + wave, bx + 26, by - 33 + wave); ctx.lineTo(bx + 20, by - 25 + wave * 0.6); ctx.lineTo(bx + 2, by - 23); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#3d1e12", 1.2); ctx.stroke();
    });

    const gTop = h * 0.575;
    strokeCol(ctx, "#6e472b", 2.0); ctx.beginPath(); ctx.moveTo(0, gTop - 4); ctx.lineTo(w, gTop - 4); ctx.stroke();
    for (let px = 14; px < w; px += 28) rrect(ctx, px, gTop - 9, 4, 11, 1.5, "#875938", "#3d2414", 1.0);

    const gg = ctx.createLinearGradient(0, gTop, 0, h);
    gg.addColorStop(0, theme.groundTop || theme.ground); gg.addColorStop(0.55, theme.groundMid || theme.ground); gg.addColorStop(1, theme.groundDark);
    ctx.fillStyle = gg; ctx.fillRect(0, gTop, w, h - gTop);
    ctx.fillStyle = theme.grass || "#59ab3f";
    for (let gx = 0; gx < w; gx += 18) { ctx.beginPath(); ctx.moveTo(gx, gTop + 2); ctx.quadraticCurveTo(gx + 5, gTop - 6, gx + 9, gTop + 2); ctx.quadraticCurveTo(gx + 13, gTop - 4, gx + 18, gTop + 2); ctx.fill(); }
    for (let i = 0; i < 7; i++) {
      oval(ctx, (w * ((i * 0.17 + t * 0.036) % 1)), ((i * 42 + t * 18) % (h * 0.85)), 3.4, 2.0, theme.petal || "#ffb0c8", null, 0, t * 2.4 + i);
    }
  }

  function getHeroPortrait(heroId) {
    if (REAL_HERO_SPRITES.has(heroId)) return `./assets/heroes/${heroId}.webp`;
    if (portraitCache[heroId]) return portraitCache[heroId];
    const cv = document.createElement("canvas"); cv.width = 200; cv.height = 200;
    const c = cv.getContext("2d");
    const h = DATA.HERO_MAP[heroId] || DATA.HEROES[0];
    const r = DATA.RARITIES[h.rarity]; const f = DATA.FACTIONS[h.faction];
    const g = c.createRadialGradient(100, 88, 12, 100, 100, 120);
    g.addColorStop(0, "#fffdf5"); g.addColorStop(0.55, f.bg); g.addColorStop(1, shadeHex(r.color, 60));
    c.fillStyle = g; c.fillRect(0, 0, 200, 200);
    if (h.rarity >= 2) {
      c.save(); c.translate(100, 98); c.fillStyle = "rgba(255,255,255,0.22)";
      for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(-14, -140); c.lineTo(14, -140); c.closePath(); c.fill(); }
      c.restore();
    }
    drawHero(c, heroId, 98, 186, 1.9, { time: 0.35, noShadow: true });
    const url = cv.toDataURL("image/png"); portraitCache[heroId] = url; return url;
  }

  function iconSVG(type, size) {
    const s = size || 20;
    const icons = {
      gold: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><circle cx="14" cy="14" r="11" fill="#ffd43b" stroke="#4a2e08" stroke-width="2"/><rect x="10.5" y="10.5" width="7" height="7" rx="1" fill="#b8740e" stroke="#4a2e08" stroke-width="1.3"/></svg>`,
      baozi: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><path d="M4 18c0-6 4.2-11 10-11s10 5 10 11c0 3.5-3.8 5.8-10 5.8S4 21.5 4 18z" fill="#fff7e6" stroke="#4a311e" stroke-width="2"/><circle cx="10.8" cy="16.5" r="1.1" fill="#3d2416"/><circle cx="17.2" cy="16.5" r="1.1" fill="#3d2416"/></svg>`,
      jade: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><polygon points="14,2 24,10 19.5,24.5 8.5,24.5 4,10" fill="#2bd1ad" stroke="#0e4539" stroke-width="2" stroke-linejoin="round"/><polygon points="14,5.5 19.8,10.5 14,20 8.2,10.5" fill="#d9fff6" opacity=".65"/></svg>`,
      ticket: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><rect x="3" y="5.5" width="22" height="17" rx="3" fill="#e63946" stroke="#4a0f14" stroke-width="2"/><rect x="6.5" y="9" width="15" height="10" rx="1.5" fill="#ffe680"/><circle cx="14" cy="14" r="2.6" fill="#c92a2a"/></svg>`,
      stone: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><polygon points="14,3 23,11 19,24 9,24 5,11" fill="#a855f7" stroke="#3b0764" stroke-width="2"/><polygon points="14,6 19,11 14,20 9,11" fill="#e9d5ff" opacity=".7"/></svg>`,
      refine: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><polygon points="14,3 24,14 14,25 4,14" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2"/><circle cx="14" cy="14" r="3.5" fill="#e0f2fe"/></svg>`,
      medal: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><circle cx="14" cy="16" r="8.5" fill="#f59e0b" stroke="#451a03" stroke-width="2"/><path d="M9 3h10l-3 6h-4z" fill="#ef4444" stroke="#450a0a" stroke-width="1.5"/><text x="14" y="19.5" font-size="10" text-anchor="middle" fill="#fff" font-weight="900">★</text></svg>`,
      drum: `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><ellipse cx="20" cy="21" rx="16.5" ry="14" fill="#c92428" stroke="#3d1010" stroke-width="2.4"/><ellipse cx="20" cy="18.5" rx="12.5" ry="10.2" fill="#fff3d1" stroke="#5c2810" stroke-width="2"/><circle cx="20" cy="18.5" r="4.5" fill="#c92428"/></svg>`,
      sword: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 19l4-4M14 3.5l6.5 6.5-9.5 9.5-6.5-6.5z" fill="#e8f3ff" stroke="#243040" stroke-width="2" stroke-linejoin="round"/><path d="M7 13l4 4" stroke="#f0be3e" stroke-width="2.5"/></svg>`,
      armor: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M6 5l6-2 6 2 3 4-3 3v8H6v-8L3 9z" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2" stroke-linejoin="round"/></svg>`,
      helm: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 14a7 7 0 0114 0v5H5z" fill="#f59e0b" stroke="#451a03" stroke-width="2"/><path d="M12 2v5" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/></svg>`,
      boots: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M7 4h6v10l5 2v4H6V4z" fill="#10b981" stroke="#064e3b" stroke-width="2" stroke-linejoin="round"/></svg>`,
      hero: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="4.8" fill="#ffdfc4" stroke="#3d2214" stroke-width="1.9"/><path d="M4.2 20c0-4.5 3.4-7.5 7.8-7.5s7.8 3 7.8 7.5z" fill="#228b4d" stroke="#164d2b" stroke-width="1.9"/></svg>`,
      gacha: `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><path d="M5 17h30c0 12-5.5 18-15 18S5 29 5 17z" fill="#c9361e" stroke="#3d1008" stroke-width="2.3"/><ellipse cx="20" cy="17" rx="15" ry="5.5" fill="#ffd43b" stroke="#5c2806" stroke-width="2"/></svg>`,
      tower: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><path d="M7.5 24V11h13v13z" fill="#f5e3c3" stroke="#4a2e16" stroke-width="1.9"/><path d="M3.5 12l10.5-8 10.5 8z" fill="#d94326" stroke="#4a160c" stroke-width="1.9"/></svg>`,
      bag: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5.5 9h13l1.5 11.5h-16z" fill="#c98632" stroke="#4a2a0b" stroke-width="1.9"/><path d="M9 9V6a3 3 0 016 0v3" fill="none" stroke="#4a2a0b" stroke-width="1.9"/></svg>`,
      chest: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><rect x="3" y="9" width="22" height="14" rx="2.5" fill="#eb6f0e" stroke="#4a2406" stroke-width="2"/><path d="M3 15h22" stroke="#4a2406" stroke-width="1.8"/><rect x="11.5" y="12.5" width="5" height="6" rx="1" fill="#ffe680" stroke="#4a2e08" stroke-width="1.4"/></svg>`,
      rice: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><path d="M14 24V5M14 10l-6-3.5M14 12.5l6-3.5M14 16l-6-2.5M14 18.5l6-2.5" stroke="#f0be24" stroke-width="3.2" stroke-linecap="round"/></svg>`,
      peach: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><path d="M14 23.5c-7-2.2-9.5-8.5-7-13 1.8-3.4 5.2-3.4 7-1 1.8-2.4 5.2-2.4 7 1 2.5 4.5 0 10.8-7 13z" fill="#ff7aa8" stroke="#6e1a36" stroke-width="1.9"/><path d="M14 9.5c1.2-3.5 3.6-4.5 6-3.5-1.2 2.5-3.6 3.5-6 3.5z" fill="#4cc970"/></svg>`,
      pet: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="13" r="7" fill="#ef4444" stroke="#450a0a" stroke-width="2"/><circle cx="7" cy="7" r="2.5" fill="#ef4444" stroke="#450a0a" stroke-width="1.6"/><circle cx="17" cy="7" r="2.5" fill="#ef4444" stroke="#450a0a" stroke-width="1.6"/><circle cx="9.5" cy="12" r="1.2" fill="#fff"/><circle cx="14.5" cy="12" r="1.2" fill="#fff"/></svg>`,
      fish: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><ellipse cx="13" cy="14" rx="9" ry="6" fill="#f59e0b" stroke="#451a03" stroke-width="2"/><polygon points="21,14 26,9 26,19" fill="#f59e0b" stroke="#451a03" stroke-width="1.8"/><circle cx="9" cy="13" r="1.5" fill="#2b160e"/></svg>`,
      redbox: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><rect x="3" y="8" width="22" height="15" rx="3" fill="#dc2626" stroke="#450a0a" stroke-width="2"/><path d="M3 14h22" stroke="#ffe680" stroke-width="2.4"/><rect x="11" y="11" width="6" height="6" rx="1" fill="#ffe680" stroke="#78350f" stroke-width="1.4"/></svg>`
    };
    return icons[type] || icons.gold;
  }

  window.TQB.ART = { drawHero, drawEnemy, drawPetOnCanvas, drawBackground, getHeroPortrait, iconSVG };
})();
