/* ============================================================
   Tam Quốc Béo - V2.0 High-Craft Chibi Sprite & Parallax Engine
   Layered gradients, colored cel-shaded outlines, expressive faces,
   distinct armor/hair/beards/weapons for all 18 heroes, slash arcs,
   multi-layer parallax battlefield, and ornate shaded SVG icons.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};
  const DATA = window.TQB.DATA;
  const portraitCache = {};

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

  // --- Expressive Soulful Chibi Eyes & Brows ---
  function drawFace(ctx, heroId, skinCol, expr, t) {
    const inkFace = shadeHex(skinCol, -110);
    // Volumetric head base with soft cel shadow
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
    // Subtle chin bounce light
    ctx.fillStyle = "rgba(255,245,220,0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 15, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    strokeCol(ctx, shadeHex(inkFace, -18), 1.85);
    ctx.stroke();

    // Soft feathered cheek blush
    const blushCol = heroId === "dieu_thuyen" ? "rgba(255,95,140,0.58)"
      : heroId === "quan_vu" ? "rgba(255,190,170,0.32)"
      : "rgba(255,112,124,0.38)";
    [-13.5, 13.5].forEach((bx) => {
      const bg = ctx.createRadialGradient(bx, 6, 0.5, bx, 6, 7.5);
      bg.addColorStop(0, blushCol);
      bg.addColorStop(1, "rgba(255,112,124,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(bx, 6, 7.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cute tiny chibi nose shadow
    ctx.fillStyle = "rgba(130,65,45,0.28)";
    ctx.beginPath();
    ctx.ellipse(1.5, 4.5, 2.1, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dead dizzy X_X eyes
    if (expr === "dead") {
      strokeCol(ctx, "#2c1914", 2.3);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(ex - 4, -5); ctx.lineTo(ex + 4, 2.5);
        ctx.moveTo(ex + 4, -5); ctx.lineTo(ex - 4, 2.5);
        ctx.stroke();
      });
      // Dizzy tongue
      oval(ctx, 2, 13, 4.2, 5.2, "#ff758f", "#5e1e2b", 1.5, 0.2);
      ctx.beginPath(); ctx.moveTo(-4, 11); ctx.quadraticCurveTo(2, 9, 8, 12); strokeCol(ctx, "#3d1e15", 1.6); ctx.stroke();
      return;
    }

    // Hurt knockback >_< expression!
    if (expr === "hurt") {
      strokeCol(ctx, "#361d14", 2.2);
      ctx.beginPath();
      ctx.moveTo(-13, -5); ctx.lineTo(-5, -1); ctx.lineTo(-13, 3);
      ctx.moveTo(13, -5); ctx.lineTo(5, -1); ctx.lineTo(13, 3);
      ctx.stroke();
      oval(ctx, 0, 12, 5.5, 3.8, "#6e2228", "#361d14", 1.5);
      // Little sweat drop
      ctx.fillStyle = "#8ce0ff";
      ctx.beginPath();
      ctx.moveTo(-17, -9); ctx.quadraticCurveTo(-20, -3, -17, -1); ctx.quadraticCurveTo(-14, -3, -17, -9);
      ctx.fill(); strokeCol(ctx, "#235c7a", 1.0); ctx.stroke();
      return;
    }

    const blink = Math.sin(t * 2.1 + (heroId.charCodeAt(0) || 1)) > 0.985;
    if (blink && !["lu_bo", "truong_phi", "gia_cat_luong", "luu_bi"].includes(heroId)) {
      strokeCol(ctx, "#2f1b13", 2.0);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath(); ctx.moveTo(ex - 5, -1); ctx.quadraticCurveTo(ex, 2.5, ex + 5, -1); ctx.stroke();
      });
    } else if (heroId === "luu_bi") {
      // Sly smiling crescent eyes (gian mà hiền!)
      strokeCol(ctx, "#2e1a12", 2.3);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath(); ctx.arc(ex, 1, 5.2, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      });
      // Friendly brows
      strokeCol(ctx, "#2e1a12", 1.9);
      ctx.beginPath(); ctx.moveTo(-14, -7); ctx.quadraticCurveTo(-8.5, -10, -4, -7); ctx.moveTo(4, -7); ctx.quadraticCurveTo(8.5, -10, 14, -7); ctx.stroke();
    } else if (heroId === "gia_cat_luong") {
      // Wise half-closed smiling sage eyes + refined brows
      strokeCol(ctx, "#261a14", 2.2);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath(); ctx.moveTo(ex - 5.5, -1); ctx.quadraticCurveTo(ex, 3.2, ex + 5.5, -1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex - 5, -7); ctx.quadraticCurveTo(ex, -10.5, ex + 5, -7.5); ctx.stroke();
      });
      // Subtle twinkling sage glint
      ctx.fillStyle = "#fff8dc";
      ctx.beginPath(); ctx.arc(10, -2, 1.3, 0, Math.PI * 2); ctx.fill();
    } else if (heroId === "quan_vu") {
      // Slanted phoenix eyes (mắt phượng xếch)
      [-8.5, 8.5].forEach((ex, i) => {
        const s = i === 0 ? 1 : -1;
        ctx.save();
        ctx.translate(ex, -1.5);
        ctx.rotate(s * 0.24);
        ctx.fillStyle = "#fffdf7";
        ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        strokeCol(ctx, "#24130f", 1.8); ctx.stroke();
        ctx.fillStyle = "#1c1614";
        ctx.beginPath(); ctx.arc(s * 0.6, 0, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(s * 0.1 - 0.8, -0.9, 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      // Dramatic silkworm eyebrows
      ctx.fillStyle = "#1c1512";
      ctx.beginPath(); ctx.moveTo(-15, -9); ctx.quadraticCurveTo(-7, -11, -3, -6); ctx.lineTo(-4, -4.5); ctx.quadraticCurveTo(-9, -8, -14, -7); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(15, -9); ctx.quadraticCurveTo(7, -11, 3, -6); ctx.lineTo(4, -4.5); ctx.quadraticCurveTo(9, -8, 14, -7); ctx.closePath(); ctx.fill();
    } else if (heroId === "truong_phi") {
      // Hilariously huge round raging eyes
      [-8.8, 8.8].forEach((ex, i) => {
        oval(ctx, ex, -2, 6.2, 6.6, "#ffffff", "#241510", 2.0);
        ctx.fillStyle = "#1c1412";
        ctx.beginPath(); ctx.arc(ex + 0.8, -1.5, 2.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(ex - 0.6, -3.1, 1.3, 0, Math.PI * 2); ctx.fill();
        // Thick roaring brows
        strokeCol(ctx, "#1b1311", 3.1);
        ctx.beginPath();
        if (i === 0) { ctx.moveTo(ex - 7, -10.5); ctx.lineTo(ex + 5.5, -7); }
        else { ctx.moveTo(ex - 5.5, -7); ctx.lineTo(ex + 7, -10.5); }
        ctx.stroke();
      });
    } else if (heroId === "lu_bo") {
      // Fierce glowing warrior eyes!
      [-8.5, 8.5].forEach((ex, i) => {
        const s = i === 0 ? 1 : -1;
        ctx.save(); ctx.translate(ex, -2); ctx.rotate(s * 0.16);
        ctx.fillStyle = "#fff5eb";
        ctx.beginPath(); ctx.ellipse(0, 0, 5.8, 4.1, 0, 0, Math.PI * 2); ctx.fill();
        strokeCol(ctx, "#2b0c12", 2.0); ctx.stroke();
        const ig = radGrad(ctx, 0.5, 0, 3.2, "#ff5757", "#850e1c");
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.arc(0.5, 0.2, 2.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2b0c12"; ctx.beginPath(); ctx.arc(0.5, 0.2, 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(-0.9, -1.2, 1.1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        strokeCol(ctx, "#240e12", 2.7);
        ctx.beginPath();
        if (i === 0) { ctx.moveTo(-15, -9); ctx.lineTo(-3, -6); }
        else { ctx.moveTo(3, -6); ctx.lineTo(15, -9); }
        ctx.stroke();
      });
    } else if (heroId === "dieu_thuyen") {
      // Sparkling glossy anime-chibi eyes with eyelashes
      [-8.5, 8.5].forEach((ex, i) => {
        const eg = linGrad(ctx, ex, -7, ex, 5, "#1f1224", "#7a2c6e", "#f783b8");
        oval(ctx, ex, -1, 5.6, 6.4, eg, "#241321", 1.7);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex - 1.9, -3.5, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 1.8, 1.6, 1.1, 0, Math.PI * 2); ctx.fill();
        // Cute curved eyelash
        strokeCol(ctx, "#241321", 2.0);
        ctx.beginPath();
        const dir = i === 0 ? -1 : 1;
        ctx.moveTo(ex + dir * 4.5, -4); ctx.lineTo(ex + dir * 7.5, -6.5);
        ctx.stroke();
      });
      strokeCol(ctx, "#4a2433", 1.3);
      ctx.beginPath(); ctx.moveTo(-12, -10); ctx.quadraticCurveTo(-8, -12, -4.5, -10); ctx.moveTo(4.5, -10); ctx.quadraticCurveTo(8, -12, 12, -10); ctx.stroke();
    } else if (heroId === "hoa_da") {
      // Warm wise crinkled eyes behind round brass spectacles!
      strokeCol(ctx, "#3b2316", 1.8);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath(); ctx.arc(ex, 0.5, 4.0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        oval(ctx, ex, -1, 6.2, 6.2, "rgba(225,255,245,0.34)", "#c9972c", 2.1);
        ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(ex - 1.2, -1.6, 3.2, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(-2.3, -1); ctx.lineTo(2.3, -1); strokeCol(ctx, "#c9972c", 2.0); ctx.stroke();
    } else if (heroId === "tao_thao") {
      // Devious narrow amber-glint villain eyes
      [-8.5, 8.5].forEach((ex, i) => {
        const s = i === 0 ? 1 : -1;
        ctx.save(); ctx.translate(ex, -1.5); ctx.rotate(s * 0.2);
        oval(ctx, 0, 0, 5.4, 3.4, "#fffdf5", "#241321", 1.8);
        ctx.fillStyle = "#3b1c54"; ctx.beginPath(); ctx.arc(0.8, 0.2, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffdd57"; ctx.beginPath(); ctx.arc(0.8, 0.2, 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        strokeCol(ctx, "#1e1226", 2.2);
        ctx.beginPath();
        if (i === 0) { ctx.moveTo(-14, -8); ctx.lineTo(-3, -6); }
        else { ctx.moveTo(3, -6); ctx.lineTo(14, -8); }
        ctx.stroke();
      });
    } else if (heroId === "tu_ma_y") {
      // Sneaky narrow fox eyes glowing faint violet
      strokeCol(ctx, "#1d1833", 2.4);
      [-8.5, 8.5].forEach((ex) => {
        ctx.beginPath(); ctx.moveTo(ex - 5.5, -1); ctx.quadraticCurveTo(ex, 2.6, ex + 5.5, -2); ctx.stroke();
        ctx.fillStyle = "#96f2a2"; ctx.beginPath(); ctx.arc(ex + 0.5, 0.2, 1.5, 0, Math.PI * 2); ctx.fill();
      });
    } else if (heroId === "ha_hau_don") {
      // Cool leather eyepatch + sharp single eye
      strokeCol(ctx, "#1c181d", 2.2);
      ctx.beginPath(); ctx.moveTo(-19, -9); ctx.lineTo(19, 1); ctx.stroke();
      oval(ctx, -8.5, -1.5, 6.2, 5.4, "#1e1d24", "#0e0d12", 1.8, -0.1);
      oval(ctx, 9, -1.5, 5.2, 4.4, "#fffdf7", "#1e1820", 1.8);
      ctx.fillStyle = "#2b3a67"; ctx.beginPath(); ctx.arc(9.8, -1.3, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(8.8, -2.3, 1.0, 0, Math.PI * 2); ctx.fill();
    } else if (heroId === "vien_thieu") {
      // Fancy golden monocle
      oval(ctx, -8.5, -1.5, 4.6, 4.2, "#fffdf7", "#2b1b12", 1.7);
      ctx.fillStyle = "#2b1b12"; ctx.beginPath(); ctx.arc(-7.6, -1.4, 2.1, 0, Math.PI * 2); ctx.fill();
      oval(ctx, 9, -1.5, 6.4, 6.2, "rgba(255,244,170,0.34)", "#d99d1c", 2.2);
      ctx.fillStyle = "#2b1b12"; ctx.beginPath(); ctx.arc(9.4, -1.2, 2.1, 0, Math.PI * 2); ctx.fill();
      strokeCol(ctx, "#e0a91f", 1.4); ctx.beginPath(); ctx.moveTo(15, 0.5); ctx.quadraticCurveTo(18, 9, 12, 16); ctx.stroke();
    } else {
      // Expressive shaded chibi eyes (tailored per hero palette!)
      const irisColor = heroId === "trieu_van" ? "#2663a8"
        : heroId === "chu_du" ? "#a62b17"
        : heroId === "ton_quyen" ? "#2b7a5b"
        : heroId === "cam_ninh" ? "#7a3b14"
        : heroId === "dong_trac" ? "#5c2032"
        : "#33221a";
      [-8.5, 8.5].forEach((ex) => {
        oval(ctx, ex, -1.5, 5.4, 5.6, "#fffdf7", "#291812", 1.8);
        const ig = radGrad(ctx, ex + 0.4, -0.8, 3.3, shadeHex(irisColor, 55), irisColor);
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.arc(ex + 0.6, -0.9, 3.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1a1110";
        ctx.beginPath(); ctx.arc(ex + 0.7, -0.8, 1.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex - 0.8, -2.5, 1.25, 0, Math.PI * 2); ctx.fill();
      });
      // Unique brows
      strokeCol(ctx, "#2e1b13", heroId === "hoang_cai" ? 2.6 : 1.9);
      if (heroId === "hua_chu") {
        ctx.beginPath(); ctx.moveTo(-13, -9); ctx.lineTo(-4, -8); ctx.moveTo(4, -8); ctx.lineTo(13, -9); ctx.stroke();
      } else if (heroId === "dong_trac" || heroId === "cam_ninh" || heroId === "hoang_cai") {
        ctx.beginPath(); ctx.moveTo(-14, -9.5); ctx.lineTo(-4, -7); ctx.moveTo(4, -7); ctx.lineTo(14, -9.5); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-13, -8.5); ctx.quadraticCurveTo(-8.5, -10.5, -4, -8); ctx.moveTo(4, -8); ctx.quadraticCurveTo(8.5, -10.5, 13, -8.5); ctx.stroke();
      }
    }

    // Mouths tailored per character
    if (heroId === "truong_phi") {
      // Big roaring mouth with teeth & tongue
      ctx.beginPath();
      ctx.arc(0, 10, 7.6, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = "#6b1521"; ctx.fill(); strokeCol(ctx, "#2b1314", 1.8); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(-5.5, 10.2, 11, 2.4);
      oval(ctx, 0, 14.5, 4.2, 2.4, "#ff7c94", null);
    } else if (heroId === "tao_thao") {
      // Iconic laughing villain mouth + curling upturned mustache!
      ctx.beginPath();
      ctx.moveTo(-7, 9); ctx.quadraticCurveTo(0, 17, 8, 8); ctx.closePath();
      ctx.fillStyle = "#7a1a29"; ctx.fill(); strokeCol(ctx, "#2b1314", 1.6); ctx.stroke();
      ctx.fillStyle = "#ff8598"; ctx.beginPath(); ctx.ellipse(0, 13, 3.8, 2, 0, 0, Math.PI * 2); ctx.fill();
      strokeCol(ctx, "#1e1624", 2.4);
      ctx.beginPath();
      ctx.moveTo(0, 6.2); ctx.bezierCurveTo(-7, 4, -13, 9.5, -16, 4);
      ctx.moveTo(0, 6.2); ctx.bezierCurveTo(7, 4, 13, 9.5, 16, 4);
      ctx.stroke();
    } else if (heroId === "dong_trac") {
      // Greedy laughing mouth + chomped roasted mini bone!
      ctx.beginPath(); ctx.arc(0, 9.5, 6.8, 0, Math.PI); ctx.closePath();
      ctx.fillStyle = "#6e1b24"; ctx.fill(); strokeCol(ctx, "#2b1314", 1.6); ctx.stroke();
      ctx.fillStyle = "#ff8598"; ctx.beginPath(); ctx.ellipse(0, 13.5, 3.5, 1.9, 0, 0, Math.PI * 2); ctx.fill();
    } else if (heroId === "dieu_thuyen") {
      strokeCol(ctx, "#a8385c", 1.8);
      ctx.beginPath(); ctx.arc(-2.6, 10, 2.6, 0.1, Math.PI - 0.1); ctx.arc(2.6, 10, 2.6, 0.1, Math.PI - 0.1); ctx.stroke();
    } else if (heroId === "hua_chu") {
      // Cute goofy grin + shiny drool drop!
      oval(ctx, 0, 11, 5.2, 3.8, "#7d2028", "#361a14", 1.5);
      ctx.fillStyle = "#91e6ff";
      ctx.beginPath(); ctx.ellipse(4.8, 15.2, 2.0, 3.8, 0.18, 0, Math.PI * 2); ctx.fill(); strokeCol(ctx, "#276985", 1.1); ctx.stroke();
    } else if (heroId === "luu_bi" || heroId === "gia_cat_luong" || heroId === "hoa_da") {
      strokeCol(ctx, "#3d2217", 1.8);
      ctx.beginPath(); ctx.moveTo(-5.5, 10.5); ctx.quadraticCurveTo(0, 14.5, 5.5, 10.5); ctx.stroke();
    } else if (heroId === "lu_bo" || heroId === "trieu_van" || heroId === "chu_du" || heroId === "cam_ninh") {
      // Confident hero smirk
      strokeCol(ctx, "#361d14", 1.9);
      ctx.beginPath(); ctx.moveTo(-5, 11); ctx.quadraticCurveTo(2, 13.5, 8.5, 8.5); ctx.stroke();
    } else {
      strokeCol(ctx, "#361d14", 1.8);
      ctx.beginPath(); ctx.moveTo(-6, 10); ctx.quadraticCurveTo(0, 14, 6, 9.5); ctx.stroke();
    }
  }

  // --- Ornate Shaded Weapons with Metallic Highlights ---
  function drawWeaponV2(ctx, type, accent, swing, t) {
    ctx.save();
    ctx.translate(21, -21);
    ctx.rotate(-0.5 + (swing || 0) * 1.55);

    if (type === "halberd") {
      // Lữ Bố blazing Sky Piercer Halberd (Phương Thiên Họa Kích)
      rrect(ctx, -2.5, -56, 5, 78, 2, linGrad(ctx, -2, 0, 3, 0, "#4a2b18", "#9c623b", "#4a2b18"), "#2b160d", 1.6);
      // Glowing ember aura behind blade
      const aura = radGrad(ctx, 4, -48, 26, "rgba(255,100,60,0.48)", "rgba(255,60,30,0)");
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(4, -48, 26, 0, Math.PI * 2); ctx.fill();
      // Main spear tip
      ctx.fillStyle = linGrad(ctx, -4, -72, 6, -40, "#fff8eb", "#cfd9e6", "#7a8699");
      ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(6.5, -44); ctx.lineTo(-5.5, -44); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#232a36", 1.6); ctx.stroke();
      // Crescent side blade with fire trim
      ctx.fillStyle = linGrad(ctx, 2, -52, 22, -24, "#fff2e0", "#ff8b4a", "#c92030");
      ctx.beginPath(); ctx.moveTo(2, -50); ctx.bezierCurveTo(22, -50, 24, -26, 12, -20); ctx.quadraticCurveTo(10, -34, 2, -34); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#4a0f18", 1.6); ctx.stroke();
      // Gold dragon collar & crimson tassel
      rrect(ctx, -5, -44, 10, 6, 2, linGrad(ctx, -5, -44, 5, -38, "#ffe680", "#d49217"), "#4a2c05", 1.4);
      ctx.fillStyle = linGrad(ctx, -5, -40, -2, -22, "#ff4d5a", "#a31424");
      ctx.beginPath(); ctx.moveTo(-4, -39); ctx.quadraticCurveTo(-12, -30, -7, -20 + Math.sin(t * 7) * 2); ctx.quadraticCurveTo(-1, -28, -2, -39); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#4a0f18", 1.2); ctx.stroke();
    } else if (type === "guan_dao") {
      // Quan Vũ Green Dragon Crescent Blade
      rrect(ctx, -2.5, -50, 5, 72, 2, linGrad(ctx, -2, 0, 3, 0, "#3b2314", "#8a5733", "#3b2314"), "#26140c", 1.6);
      const glow = radGrad(ctx, 8, -50, 22, "rgba(70,240,140,0.4)", "rgba(30,180,90,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(8, -50, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = linGrad(ctx, -2, -34, 20, -68, "#e6fff2", "#7be3a8", "#1d7a47");
      ctx.beginPath(); ctx.moveTo(-2, -34); ctx.bezierCurveTo(18, -40, 22, -56, 12, -70); ctx.lineTo(2, -52); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#103b23", 1.6); ctx.stroke();
      // Gleaming edge highlight
      strokeCol(ctx, "#e8fff3", 1.6); ctx.beginPath(); ctx.moveTo(10, -65); ctx.quadraticCurveTo(16, -54, 11, -43); ctx.stroke();
      rrect(ctx, -5, -37, 10, 7, 2, linGrad(ctx, -5, -37, 5, -30, "#ffe47a", "#c98b16"), "#4a2e08", 1.4);
    } else if (type === "serpent_spear") {
      // Trương Phi wavy Bát Xà Mâu
      rrect(ctx, -2.6, -46, 5.2, 68, 2, linGrad(ctx, -2, 0, 3, 0, "#33221a", "#6e4d3a", "#33221a"), "#1f140f", 1.6);
      ctx.fillStyle = linGrad(ctx, -6, -68, 9, -38, "#ffffff", "#b8c7d4", "#5c6c7d");
      ctx.beginPath();
      ctx.moveTo(0, -72); ctx.quadraticCurveTo(10, -60, -4, -53); ctx.quadraticCurveTo(10, -45, -2, -37);
      ctx.lineTo(3, -37); ctx.quadraticCurveTo(13, -46, -1, -53); ctx.quadraticCurveTo(13, -60, 0, -72);
      ctx.fill(); strokeCol(ctx, "#1d242e", 1.6); ctx.stroke();
      rrect(ctx, -5.5, -38, 11, 5.5, 2, "#f0be3e", "#4a2e08", 1.4);
    } else if (type === "silver_spear") {
      rrect(ctx, -2, -50, 4, 72, 2, linGrad(ctx, -2, 0, 2, 0, "#9ab2c4", "#f0f7fc", "#7b91a3"), "#293947", 1.5);
      ctx.fillStyle = linGrad(ctx, -6, -70, 6, -46, "#ffffff", "#d9edff", "#6ba0d6");
      ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(7, -46); ctx.lineTo(0, -50); ctx.lineTo(-7, -46); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#1f3a59", 1.5); ctx.stroke();
      ctx.fillStyle = linGrad(ctx, -8, -46, -2, -26, "#4c91ed", "#1e4b8f");
      ctx.beginPath(); ctx.moveTo(-2, -45); ctx.quadraticCurveTo(-12, -36, -6, -25); ctx.quadraticCurveTo(-2, -35, -1, -45); ctx.fill();
    } else if (type === "fan_white" || type === "fan_fire" || type === "fan_dark" || type === "fan_silk") {
      const c1 = type === "fan_fire" ? "#ffe680" : type === "fan_dark" ? "#b88cff" : type === "fan_silk" ? "#fff0f6" : "#ffffff";
      const c2 = type === "fan_fire" ? "#e04826" : type === "fan_dark" ? "#3b2369" : type === "fan_silk" ? "#ff85b3" : "#cde8db";
      const edge = type === "fan_fire" ? "#6e1a0a" : type === "fan_dark" ? "#231245" : type === "fan_silk" ? "#8c2b52" : "#386353";
      // Soft swirl aura
      const auraCol = type === "fan_fire" ? "rgba(255,140,40,0.3)" : type === "fan_dark" ? "rgba(160,100,255,0.28)" : type === "fan_silk" ? "rgba(255,130,180,0.3)" : "rgba(110,230,180,0.28)";
      ctx.fillStyle = radGrad(ctx, -2, -20, 22, auraCol, "rgba(255,255,255,0)");
      ctx.beginPath(); ctx.arc(-2, -20, 22, 0, Math.PI * 2); ctx.fill();
      // Feather fan blades
      ctx.fillStyle = linGrad(ctx, -18, -36, 14, -4, c1, c2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-17, -24);
      ctx.quadraticCurveTo(-11, -39, 1, -36);
      ctx.quadraticCurveTo(15, -34, 15, -15);
      ctx.closePath();
      ctx.fill(); strokeCol(ctx, edge, 1.5); ctx.stroke();
      strokeCol(ctx, shadeHex(edge, 40), 1.2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, -28); ctx.moveTo(0, 0); ctx.lineTo(2, -31); ctx.moveTo(0, 0); ctx.lineTo(9, -23); ctx.stroke();
      rrect(ctx, -2, -3, 4, 10, 1.5, "#8a5a32", "#362015", 1.2);
    } else if (type === "twin_swords" || type === "sword_star" || type === "sword") {
      const glowC = type === "twin_swords" ? "rgba(70,230,130,0.42)" : type === "sword_star" ? "rgba(190,130,255,0.45)" : "rgba(255,220,120,0.35)";
      ctx.fillStyle = radGrad(ctx, 0, -28, 22, glowC, "rgba(255,255,255,0)");
      ctx.beginPath(); ctx.arc(0, -28, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = linGrad(ctx, -3, -46, 3, -8, "#ffffff", type === "twin_swords" ? "#b0ffd0" : "#dbe7f5", "#7f95ab");
      ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(4, -40); ctx.lineTo(3.2, -9); ctx.lineTo(-3.2, -9); ctx.lineTo(-4, -40); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#203040", 1.4); ctx.stroke();
      rrect(ctx, -9, -11, 18, 5, 2, linGrad(ctx, -9, -11, 9, -6, "#ffe680", "#c98b16"), "#4a2e08", 1.4);
      rrect(ctx, -2.5, -6, 5, 11, 2, "#6e4326", "#2b160d", 1.3);
      if (type === "sword_star") {
        // Tiny shining stars along blade
        ctx.fillStyle = "#fff8b8";
        [-38, -28, -19].forEach((sy) => { ctx.beginPath(); ctx.arc(0, sy, 1.8, 0, Math.PI * 2); ctx.fill(); });
      }
      if (type === "twin_swords") {
        ctx.save(); ctx.translate(-9, 7); ctx.rotate(-0.42);
        ctx.fillStyle = linGrad(ctx, -2, -38, 2, -6, "#ffffff", "#a8f7c7", "#52b87c");
        ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(3, -30); ctx.lineTo(2.5, -6); ctx.lineTo(-2.5, -6); ctx.lineTo(-3, -30); ctx.closePath();
        ctx.fill(); strokeCol(ctx, "#164f2f", 1.3); ctx.stroke();
        rrect(ctx, -7, -7, 14, 4, 1.5, "#f0be3e", "#4a2e08", 1.2);
        ctx.restore();
      }
    } else if (type === "med_staff") {
      // Hoa Đà glowing herbal staff
      rrect(ctx, -2.4, -48, 4.8, 70, 2, linGrad(ctx, -2, 0, 2, 0, "#5c3b20", "#a66d3e", "#5c3b20"), "#2e1a0d", 1.5);
      ctx.fillStyle = radGrad(ctx, 0, -54, 18, "rgba(80,245,140,0.55)", "rgba(50,200,110,0)");
      ctx.beginPath(); ctx.arc(0, -54, 18, 0, Math.PI * 2); ctx.fill();
      oval(ctx, 0, -54, 8, 8, radGrad(ctx, -2, -56, 8, "#d9ffe6", "#2eb863"), "#14592d", 1.6);
      // Leaf accents
      ctx.fillStyle = "#69e88c";
      oval(ctx, -7, -45, 5, 2.5, "#69e88c", "#14592d", 1.1, -0.5);
      oval(ctx, 7, -45, 5, 2.5, "#69e88c", "#14592d", 1.1, 0.5);
    } else if (type === "hammer") {
      rrect(ctx, -2.5, -36, 5, 54, 2, linGrad(ctx, -2, 0, 2, 0, "#4a2e1a", "#8a5a32"), "#26150c", 1.5);
      rrect(ctx, -14, -54, 28, 20, 6, linGrad(ctx, -14, -54, 14, -34, "#8593a3", "#4c5663", "#2d3540"), "#1b2026", 1.8);
      oval(ctx, -7, -44, 3, 3, "#d9e2ec", "#1b2026", 1.1);
      oval(ctx, 7, -44, 3, 3, "#d9e2ec", "#1b2026", 1.1);
    } else if (type === "cleaver") {
      rrect(ctx, -2.4, -14, 4.8, 24, 2, "#613e25", "#29160c", 1.5);
      ctx.fillStyle = linGrad(ctx, -4, -50, 18, -12, "#ffffff", "#c2ccd6", "#647280");
      ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(12, -12); ctx.lineTo(19, -54); ctx.lineTo(-2, -48); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#202833", 1.6); ctx.stroke();
      strokeCol(ctx, "#ffffff", 1.4); ctx.beginPath(); ctx.moveTo(11, -15); ctx.lineTo(16.5, -50); ctx.stroke();
    } else if (type === "oar") {
      rrect(ctx, -2.4, -26, 4.8, 46, 2, "#6e4226", "#2b160d", 1.5);
      rrect(ctx, -9, -54, 18, 30, 7, linGrad(ctx, -9, -54, 9, -24, "#e06d2e", "#8a2b14"), "#3d1208", 1.6);
      ctx.fillStyle = linGrad(ctx, 0, -64, 0, -40, "#fff07a", "#ff6a26");
      ctx.beginPath(); ctx.moveTo(-9, -46); ctx.quadraticCurveTo(-6, -64, 0, -56); ctx.quadraticCurveTo(6, -68, 9, -46); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#8c260d", 1.3); ctx.stroke();
    } else if (type === "drumstick") {
      // Giant glossy roasted meat drumstick!
      rrect(ctx, -3, -24, 6, 30, 2, "#fff5e6", "#5c3b28", 1.5);
      oval(ctx, -3, 6, 4, 3.8, "#fff5e6", "#5c3b28", 1.4);
      oval(ctx, 3, 6, 4, 3.8, "#fff5e6", "#5c3b28", 1.4);
      oval(ctx, 0, -34, 13, 17, radGrad(ctx, -3, -40, 17, "#f0903c", "#9e3e14"), "#4a1b08", 1.7, 0.14);
      oval(ctx, -4, -39, 4, 7, "rgba(255,235,190,0.45)", null, 0, 0.14);
    } else if (type === "banner") {
      rrect(ctx, -2, -56, 4, 74, 2, linGrad(ctx, -2, 0, 2, 0, "#ffe680", "#c98b16"), "#4a2e08", 1.4);
      rrect(ctx, 2, -54, 23, 28, 3, linGrad(ctx, 2, -54, 25, -26, "#fff08a", "#e6b022"), "#6e4706", 1.6);
      oval(ctx, 13.5, -40, 7, 7, "#c98b16", "#593805", 1.3);
      rrect(ctx, 11, -42.5, 5, 5, 0.5, "#ffe680", "#593805", 1.1);
    } else if (type === "hoe") {
      rrect(ctx, -2, -40, 4, 60, 2, "#734e30", "#2e1c0f", 1.4);
      rrect(ctx, -2, -42, 18, 7.5, 2, linGrad(ctx, -2, -42, 16, -34, "#c2ccd6", "#6d7882"), "#222a33", 1.4);
    } else if (type === "club") {
      ctx.fillStyle = linGrad(ctx, -8, -42, 8, 12, "#8c6140", "#4d311d");
      ctx.beginPath(); ctx.moveTo(-2, 12); ctx.lineTo(2, 12); ctx.lineTo(10, -44); ctx.lineTo(-10, -44); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#26160c", 1.5); ctx.stroke();
      oval(ctx, -4, -30, 2.5, 2.5, "#d9e2ec", "#26160c", 1.0);
      oval(ctx, 4, -20, 2.5, 2.5, "#d9e2ec", "#26160c", 1.0);
    } else if (type === "bow") {
      strokeCol(ctx, "#784922", 4.0);
      ctx.beginPath(); ctx.arc(-4, -22, 20, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
      strokeCol(ctx, "#f7f3e6", 1.4);
      ctx.beginPath(); ctx.moveTo(-1, -42); ctx.lineTo(-1, -2); ctx.stroke();
    } else if (type === "staff") {
      rrect(ctx, -2.4, -48, 4.8, 68, 2, "#614026", "#29160c", 1.5);
      oval(ctx, 0, -52, 8.5, 8.5, radGrad(ctx, -2, -54, 9, "#fff6ad", accent || "#e0a91f"), "#4a2e08", 1.5);
    }

    ctx.restore();
  }

  // --- V2.0 High-Craft Chibi Hero Renderer (all 18 unique!) ---
  function drawHero(ctx, heroId, x, y, scale, opts) {
    const o = opts || {};
    const h = DATA.HERO_MAP[heroId] || DATA.HEROES[0];
    const p = h.palette;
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

    // Soft ambient contact shadow
    if (!o.noShadow) {
      const sg = ctx.createRadialGradient(0, 2, 4, 0, 2, 26);
      sg.addColorStop(0, "rgba(43,26,18,0.34)");
      sg.addColorStop(1, "rgba(43,26,18,0)");
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(0, 2, 26, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Hurt recoil tilt
    if (isHurt) {
      ctx.translate(-4 * (o.hitFlash || 0), 0);
      ctx.rotate(-0.08 * (o.hitFlash || 0));
    }

    if (o.dead) {
      ctx.translate(0, -13);
      ctx.rotate(-Math.PI * 0.48);
    }

    ctx.translate(0, bob);
    if (o.lunge) ctx.translate(o.lunge * 17, 0);
    ctx.scale(squash, 2 - squash);

    // Optional shield energy dome
    if (o.hasShield) {
      const shg = radGrad(ctx, 0, -32, 38, "rgba(130,225,255,0.12)", "rgba(65,185,255,0.34)");
      ctx.fillStyle = shg;
      ctx.beginPath(); ctx.ellipse(0, -32, 34, 39, 0, 0, Math.PI * 2); ctx.fill();
      strokeCol(ctx, "#66d9ff", 2.0); ctx.stroke();
    }

    // --- Back Accessories (flowing capes, silk ribbons, gourd) ---
    if (["lu_bo", "tao_thao", "quan_vu", "trieu_van", "chu_du", "dong_trac"].includes(heroId)) {
      const sway = Math.sin(t * 5.5 + phase) * 4;
      const capeTop = heroId === "quan_vu" ? "#289956" : heroId === "trieu_van" ? "#4594e8" : heroId === "tao_thao" ? "#5a3299" : heroId === "chu_du" ? "#e04628" : heroId === "dong_trac" ? "#5e2569" : "#c71f3b";
      const capeBot = shadeHex(capeTop, -55);
      ctx.fillStyle = linGrad(ctx, 0, -38, -14, -4, capeTop, capeBot);
      ctx.beginPath();
      ctx.moveTo(-14, -36);
      ctx.bezierCurveTo(-28, -22, -31 + sway, -10, -25 + sway, -3);
      ctx.quadraticCurveTo(-4, -9, 14, -5);
      ctx.lineTo(10, -36);
      ctx.closePath();
      ctx.fill(); strokeCol(ctx, shadeHex(capeBot, -25), 1.6); ctx.stroke();
    }
    if (heroId === "dieu_thuyen") {
      // Swirling translucent pink silk ribbons behind her!
      const rw = Math.sin(t * 4.5) * 6;
      strokeCol(ctx, "rgba(255,140,185,0.75)", 5.5);
      ctx.beginPath();
      ctx.moveTo(-10, -35);
      ctx.bezierCurveTo(-34, -46 + rw, -38, -10 - rw, -24, -4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, -35);
      ctx.bezierCurveTo(32, -48 - rw, 36, -14 + rw, 22, -5);
      ctx.stroke();
    }
    if (heroId === "hoa_da") {
      // Giant shaded golden medicine gourd strapped to back!
      oval(ctx, -18, -20, 10.5, 11, radGrad(ctx, -20, -24, 12, "#ffe082", "#c77d1c"), "#5c350a", 1.7);
      oval(ctx, -20, -33, 6.8, 7.2, radGrad(ctx, -22, -35, 8, "#ffeba3", "#d48d24"), "#5c350a", 1.6);
      rrect(ctx, -23.5, -42, 7, 4.5, 1.5, "#a63a24", "#4a170c", 1.3);
      // Red ribbon tie around waist of gourd
      strokeCol(ctx, "#d9383a", 2.4); ctx.beginPath(); ctx.moveTo(-25, -28); ctx.lineTo(-14, -27); ctx.stroke();
    }

    // --- Boots / Greaves ---
    const bootCol = linGrad(ctx, 0, -9, 0, 1, "#5c3f2e", "#2b1b13");
    oval(ctx, -9.5, -3.5, 7.8, 4.8, bootCol, "#1f120d", 1.6);
    oval(ctx, 9.5, -3.5, 7.8, 4.8, bootCol, "#1f120d", 1.6);
    // Gold toe trim for armored heroes
    if (["lu_bo", "quan_vu", "trieu_van", "tao_thao", "dong_trac"].includes(heroId)) {
      oval(ctx, -10.5, -4, 3.2, 2.0, "#f5c542", null);
      oval(ctx, 10.5, -4, 3.2, 2.0, "#f5c542", null);
    }

    // --- Chubby Torso / Armored Robes (ratio ~1:1.2) ---
    const bw = heroId === "dong_trac" ? 26.5 : heroId === "hua_chu" ? 25.5 : heroId === "dieu_thuyen" ? 19.5 : 22;
    const bh = heroId === "dong_trac" ? 21 : 19;
    const bodyGrad = radGrad(ctx, -2, -23, bw + 4, shadeHex(p.primary, 38), shadeHex(p.primary, -36));
    oval(ctx, 0, -19.5, bw, bh, bodyGrad, ink, 1.85);

    // Ornate layered robe collar / lapels
    ctx.fillStyle = linGrad(ctx, -10, -37, 10, -25, shadeHex(p.secondary, 25), shadeHex(p.secondary, -20));
    ctx.beginPath(); ctx.moveTo(-11, -35); ctx.lineTo(0, -24); ctx.lineTo(11, -35); ctx.lineTo(6, -37); ctx.lineTo(0, -29); ctx.lineTo(-6, -37); ctx.closePath();
    ctx.fill(); strokeCol(ctx, shadeHex(ink, -10), 1.3); ctx.stroke();

    // Signature torso details
    if (heroId === "hua_chu" || heroId === "dong_trac") {
      // Volumetric bare belly!
      const belGrad = radGrad(ctx, 2, -20, 17, shadeHex(p.skin, 18), shadeHex(p.skin, -28));
      oval(ctx, 2, -17.5, 15.5, 12.5, belGrad, shadeHex(p.skin, -90), 1.5);
      strokeCol(ctx, shadeHex(p.skin, -90), 1.5);
      ctx.beginPath(); ctx.arc(3, -14.5, 2.0, 0.2, Math.PI - 0.2); ctx.stroke();
      if (heroId === "dong_trac") {
        // Thick dragon-gold belt & chain
        strokeCol(ctx, "#f7c948", 3.4);
        ctx.beginPath(); ctx.arc(1, -29, 12, 0.12, Math.PI - 0.12); ctx.stroke();
      }
    } else if (heroId === "gia_cat_luong") {
      // Yin-Yang Taoist crest
      oval(ctx, 2, -18.5, 8.2, 8.2, "#ffffff", "#1f3d33", 1.5);
      ctx.fillStyle = "#1c2624";
      ctx.beginPath(); ctx.arc(2, -18.5, 8.0, -Math.PI / 2, Math.PI / 2); ctx.fill();
      oval(ctx, 2, -22.5, 2.1, 2.1, "#ffffff", null);
      oval(ctx, 2, -14.5, 2.1, 2.1, "#1c2624", null);
    } else {
      // Scaled armor / ornate waist belt + tassets
      const beltGrad = linGrad(ctx, -bw, -14, bw, -14, shadeHex(p.secondary, -30), shadeHex(p.secondary, 30), shadeHex(p.secondary, -30));
      rrect(ctx, -bw + 3.5, -14.5, (bw - 3.5) * 2, 6.2, 3, beltGrad, shadeHex(ink, -10), 1.4);
      // Central jade/gold buckle
      rrect(ctx, -3.5, -15.5, 9, 8.2, 2.5, linGrad(ctx, -3, -15, 6, -7, "#fff09e", "#c98b16"), "#4a2c05", 1.4);
      oval(ctx, 1, -11.4, 2.4, 2.4, p.accent || "#52f28f", null);
    }

    // Layered armored shoulder pauldrons
    const shGrad = radGrad(ctx, -18, -32, 9, shadeHex(p.secondary, 30), shadeHex(p.secondary, -35));
    if (["lu_bo", "quan_vu", "truong_phi", "trieu_van", "tao_thao", "dong_trac", "ha_hau_don"].includes(heroId)) {
      oval(ctx, -19, -30, 8.5, 6.5, shGrad, "#4a2c08", 1.5, -0.35);
      oval(ctx, 18.5, -30, 8.5, 6.5, shGrad, "#4a2c08", 1.5, 0.35);
    } else {
      oval(ctx, -18.5, -28, 7.2, 6.2, bodyGrad, ink, 1.5);
    }
    // Back hand
    oval(ctx, -20.5, -22, 5.2, 5.0, radGrad(ctx, -21, -23, 5.5, shadeHex(p.skin, 18), shadeHex(p.skin, -22)), shadeHex(p.skin, -100), 1.4);

    // Weapon!
    const wMap = {
      luu_bi: ["twin_swords"], quan_vu: ["guan_dao"], truong_phi: ["serpent_spear"],
      trieu_van: ["silver_spear"], gia_cat_luong: ["fan_white"], tao_thao: ["sword_star"],
      tu_ma_y: ["fan_dark"], hua_chu: ["hammer"], ha_hau_don: ["cleaver"],
      chu_du: ["fan_fire"], ton_quyen: ["sword"], cam_ninh: ["cleaver"],
      hoang_cai: ["oar"], lu_bo: ["halberd"], dieu_thuyen: ["fan_silk"],
      hoa_da: ["med_staff"], dong_trac: ["drumstick"], vien_thieu: ["banner"]
    };
    const wm = wMap[heroId] || ["sword"];
    drawWeaponV2(ctx, wm[0], p.accent, swing, t);

    // Front hand gripping weapon
    oval(ctx, 19.5, -21, 5.6, 5.2, radGrad(ctx, 18.5, -22, 5.8, shadeHex(p.skin, 18), shadeHex(p.skin, -22)), shadeHex(p.skin, -100), 1.4);

    // --- BIG EXPRESSIVE CHIBI HEAD ---
    ctx.save();
    ctx.translate(0, -49.5);

    // Back ears / buns / flowing pheasant feathers
    if (heroId === "luu_bi") {
      // Iconic auspicious giant drooping ears!
      const earG = linGrad(ctx, -22, -4, -22, 24, shadeHex(p.skin, 15), shadeHex(p.skin, -24));
      oval(ctx, -23.5, 11, 6.2, 16, earG, shadeHex(p.skin, -100), 1.6, 0.14);
      oval(ctx, 23.5, 11, 6.2, 16, earG, shadeHex(p.skin, -100), 1.6, -0.14);
      oval(ctx, -23.5, 12, 3.0, 10, "rgba(215,120,105,0.38)", null, 0, 0.14);
      oval(ctx, 23.5, 12, 3.0, 10, "rgba(215,120,105,0.38)", null, 0, -0.14);
    }
    if (heroId === "dieu_thuyen") {
      // Glossy twin buns with jade pearl pins
      const hg = radGrad(ctx, -18, -17, 10, "#4f3245", "#1c1018");
      oval(ctx, -19.5, -14.5, 8.8, 8.8, hg, "#1a0e16", 1.5);
      oval(ctx, 19.5, -14.5, 8.8, 8.8, radGrad(ctx, 18, -17, 10, "#4f3245", "#1c1018"), "#1a0e16", 1.5);
      oval(ctx, -19.5, -14.5, 3.5, 3.5, "#ff7aa8", "#8c2b52", 1.1);
      oval(ctx, 19.5, -14.5, 3.5, 3.5, "#ff7aa8", "#8c2b52", 1.1);
    }
    if (heroId === "lu_bo") {
      // Two impossibly long graceful pheasant plumes with banded markings!
      const sw = Math.sin(t * 5.8) * 5;
      [-1, 1].forEach((dir) => {
        ctx.save();
        strokeCol(ctx, "#3d2207", 5.8);
        ctx.beginPath();
        ctx.moveTo(dir * 6, -24);
        ctx.bezierCurveTo(dir * 26, -54, dir * 48, -32 + sw * dir, dir * 56, -58 + sw);
        ctx.stroke();
        strokeCol(ctx, "#e8b438", 3.6);
        ctx.beginPath();
        ctx.moveTo(dir * 6, -24);
        ctx.bezierCurveTo(dir * 26, -54, dir * 48, -32 + sw * dir, dir * 56, -58 + sw);
        ctx.stroke();
        // Banded feather tip
        oval(ctx, dir * 56, -58 + sw, 6.2, 3.2, linGrad(ctx, 0, -61, 0, -55, "#ff4d5a", "#a31424"), "#3d0f18", 1.3, dir * 0.4);
        ctx.restore();
      });
    }

    // Main face & expression
    drawFace(ctx, heroId, p.skin, o.dead ? "dead" : isHurt ? "hurt" : "normal", t);

    // --- Signature Flowing Beards ---
    if (heroId === "quan_vu") {
      // Three-strand majestic flowing beard!
      const bs = Math.sin(t * 4.2) * 2.5;
      [-8, 0, 8].forEach((bx, idx) => {
        const len = idx === 1 ? 52 : 39;
        ctx.fillStyle = linGrad(ctx, bx, 8, bx, len, "#2b2421", "#14100e");
        ctx.beginPath();
        ctx.moveTo(bx - 4.8, 10);
        ctx.quadraticCurveTo(bx - 6 + bs * 0.5, len * 0.55, bx + bs, len);
        ctx.quadraticCurveTo(bx + 6 + bs * 0.5, len * 0.55, bx + 4.8, 10);
        ctx.closePath();
        ctx.fill(); strokeCol(ctx, "#0e0b0a", 1.2); ctx.stroke();
      });
      // Glossy sheen strand
      strokeCol(ctx, "rgba(180,170,165,0.28)", 1.4); ctx.beginPath(); ctx.moveTo(-1, 14); ctx.quadraticCurveTo(1, 30, 0, 44); ctx.stroke();
    } else if (heroId === "truong_phi") {
      // Wild bristling spiky lion-mane beard
      ctx.fillStyle = linGrad(ctx, 0, 4, 0, 32, "#29221f", "#14100f");
      ctx.beginPath();
      ctx.moveTo(-20, 4); ctx.lineTo(-28, 11); ctx.lineTo(-19, 16);
      ctx.lineTo(-23, 25); ctx.lineTo(-11, 22); ctx.lineTo(-7, 31);
      ctx.lineTo(0, 24); ctx.lineTo(7, 31); ctx.lineTo(11, 22);
      ctx.lineTo(23, 25); ctx.lineTo(19, 16); ctx.lineTo(28, 11);
      ctx.lineTo(20, 4); ctx.quadraticCurveTo(0, 18, -20, 4);
      ctx.closePath(); ctx.fill(); strokeCol(ctx, "#0d0a09", 1.5); ctx.stroke();
    } else if (heroId === "gia_cat_luong") {
      // Refined wispy sage goatee
      ctx.fillStyle = "#2b221e";
      ctx.beginPath(); ctx.moveTo(-4, 15); ctx.quadraticCurveTo(0, 28, 4, 15); ctx.closePath(); ctx.fill();
    } else if (heroId === "ton_quyen") {
      // Stylish reddish beard
      ctx.fillStyle = linGrad(ctx, 0, 10, 0, 28, "#c75824", "#7d2c0b");
      ctx.beginPath(); ctx.moveTo(-9, 11); ctx.quadraticCurveTo(0, 30, 9, 11); ctx.quadraticCurveTo(0, 16, -9, 11); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#4a1906", 1.3); ctx.stroke();
    } else if (heroId === "hoa_da") {
      oval(ctx, 0, 18, 12.5, 8.8, linGrad(ctx, 0, 10, 0, 26, "#ffffff", "#d9e0e6"), "#6b737a", 1.4);
    } else if (heroId === "dong_trac") {
      // Fanned-out dark tyrant beard
      ctx.fillStyle = "#291e21";
      ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(-20, 22); ctx.lineTo(-8, 26); ctx.lineTo(0, 20); ctx.lineTo(8, 26); ctx.lineTo(20, 22); ctx.lineTo(16, 10); ctx.quadraticCurveTo(0, 18, -16, 10); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#140d0f", 1.4); ctx.stroke();
    }

    // --- Ornate Hair / Crowns / Scholar Caps (with hair gloss!) ---
    if (heroId === "lu_bo") {
      const hg = linGrad(ctx, -18, -28, 18, -14, "#ffe680", "#d48d17", "#9e5c0a");
      rrect(ctx, -19, -27, 38, 13, 5, hg, "#4a2704", 1.7);
      oval(ctx, 0, -21, 5.5, 5.5, radGrad(ctx, -1, -22, 6, "#ff6b78", "#9e0f20"), "#4a0810", 1.4);
    } else if (heroId === "quan_vu") {
      const gg = linGrad(ctx, -21, -26, 21, -12, "#30a660", "#176335");
      rrect(ctx, -21.5, -24, 43, 13, 6, gg, "#0e3b20", 1.6);
      rrect(ctx, -14, -29, 28, 8, 4, linGrad(ctx, -14, -29, 14, -21, "#ffe680", "#c98b16"), "#4a2e08", 1.4);
    } else if (heroId === "gia_cat_luong") {
      // Iconic Taoist Bagua turban + trailing jade ribbon
      ctx.fillStyle = linGrad(ctx, -18, -36, 18, -12, "#328066", "#164536");
      ctx.beginPath(); ctx.moveTo(-19.5, -12); ctx.lineTo(-15, -35); ctx.quadraticCurveTo(0, -39, 15, -35); ctx.lineTo(19.5, -12); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#0e2b22", 1.6); ctx.stroke();
      rrect(ctx, -20.5, -16, 41, 6.5, 3, linGrad(ctx, -20, -16, 20, -9, "#f5fff9", "#c2e0d4"), "#1b4537", 1.4);
      oval(ctx, 0, -25, 4.5, 4.5, "#f0be3e", "#4a2e08", 1.2);
    } else if (heroId === "tao_thao") {
      // Regal imperial purple-gold crown
      rrect(ctx, -19, -29, 38, 16, 5, linGrad(ctx, -19, -29, 19, -13, "#543282", "#24143b"), "#160a26", 1.6);
      rrect(ctx, -12, -33, 24, 6, 3, linGrad(ctx, -12, -33, 12, -27, "#ffe680", "#c98b16"), "#4a2e08", 1.4);
      oval(ctx, 0, -21, 4.5, 4.5, "#f0be3e", "#4a2e08", 1.2);
    } else if (heroId === "luu_bi") {
      rrect(ctx, -19, -28, 38, 15, 6, linGrad(ctx, -19, -28, 19, -13, "#30ab62", "#176335"), "#0e3b20", 1.6);
      // Golden hairpin piercing crown
      strokeCol(ctx, "#ffe680", 3.0); ctx.beginPath(); ctx.moveTo(-24, -22); ctx.lineTo(24, -22); ctx.stroke();
      oval(ctx, 0, -21, 4.5, 4.5, "#f5c542", "#4a2e08", 1.2);
    } else if (heroId === "trieu_van") {
      ctx.fillStyle = linGrad(ctx, -19, -28, 19, -10, "#f5faff", "#b8cde0");
      ctx.beginPath(); ctx.arc(0, -12, 19.5, Math.PI, 0); ctx.closePath(); ctx.fill(); strokeCol(ctx, "#2e4661", 1.6); ctx.stroke();
      oval(ctx, 0, -29, 5.2, 9.5, "#ffffff", "#4a73a3", 1.3);
      oval(ctx, 0, -16, 4.2, 4.2, "#3b87d6", "#1b3f66", 1.2);
    } else if (heroId === "truong_phi") {
      ctx.fillStyle = linGrad(ctx, -20, -30, 20, -8, "#382f2c", "#171210");
      ctx.beginPath(); ctx.moveTo(-21, -8); ctx.lineTo(-25, -23); ctx.lineTo(-10, -29); ctx.lineTo(0, -20); ctx.lineTo(10, -30); ctx.lineTo(25, -21); ctx.lineTo(21, -8); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#0e0b0a", 1.5); ctx.stroke();
      rrect(ctx, -21.5, -15, 43, 6.2, 2.5, linGrad(ctx, -21, -15, 21, -9, "#ff595e", "#b51c29"), "#4a0b11", 1.4);
    } else if (heroId === "tu_ma_y") {
      ctx.fillStyle = linGrad(ctx, 0, -34, 0, -8, "#3e5fa3", "#1d2d52");
      ctx.beginPath(); ctx.arc(0, -10, 21.5, Math.PI * 0.96, Math.PI * 0.04); ctx.lineTo(0, -35); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#121b33", 1.6); ctx.stroke();
      oval(ctx, 0, -18, 4.2, 4.2, "#a866f2", "#341459", 1.2);
    } else if (heroId === "hua_chu") {
      oval(ctx, 0, -24, 7.5, 6.8, "#2e221e", "#17110e", 1.5);
      rrect(ctx, -20.5, -16, 41, 6, 2.5, "#e04f3e", "#5c160e", 1.4);
    } else if (heroId === "ha_hau_don") {
      ctx.fillStyle = linGrad(ctx, -20, -30, 20, -8, "#353947", "#181a24");
      ctx.beginPath(); ctx.moveTo(-20, -8); ctx.lineTo(-18, -26); ctx.lineTo(-6, -21); ctx.lineTo(4, -31); ctx.lineTo(16, -22); ctx.lineTo(20, -8); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#0e0f14", 1.5); ctx.stroke();
    } else if (heroId === "chu_du") {
      ctx.fillStyle = "#2b2024";
      ctx.beginPath(); ctx.arc(0, -11, 20, Math.PI, 0); ctx.fill(); strokeCol(ctx, "#140f11", 1.5); ctx.stroke();
      rrect(ctx, -21, -16, 42, 7, 3, linGrad(ctx, -21, -16, 21, -9, "#f5633d", "#b52814"), "#4d1108", 1.4);
      oval(ctx, 0, -12.5, 4, 4, "#ffe066", "#5e3e06", 1.2);
    } else if (heroId === "ton_quyen") {
      rrect(ctx, -19.5, -24.5, 39, 12.5, 4.5, linGrad(ctx, -19, -24, 19, -12, "#ffe680", "#d48d17"), "#4a2e08", 1.6);
      oval(ctx, 0, -18, 4.6, 4.6, "#3cd07d", "#145430", 1.3);
    } else if (heroId === "cam_ninh") {
      ctx.fillStyle = linGrad(ctx, -20, -28, 20, -8, "#f07c19", "#a3430a");
      ctx.beginPath(); ctx.arc(0, -10, 21, Math.PI, 0); ctx.fill(); strokeCol(ctx, "#4a1e04", 1.6); ctx.stroke();
      oval(ctx, 18.5, -14, 4.6, 4.6, "#ffe066", "#5e3e06", 1.3);
    } else if (heroId === "hoang_cai") {
      // Polished shiny bald grandpa crown + white bandage cross
      oval(ctx, -8, -13, 5.5, 2.6, "rgba(255,255,255,0.65)", null, 0, -0.38);
      rrect(ctx, 4, -18.5, 12.5, 7, 2, "#fff5eb", "#6e503d", 1.3);
      strokeCol(ctx, "#d9383a", 1.5); ctx.beginPath(); ctx.moveTo(8, -15); ctx.lineTo(12.5, -15); ctx.moveTo(10.2, -17.2); ctx.lineTo(10.2, -12.8); ctx.stroke();
    } else if (heroId === "dieu_thuyen") {
      const dh = linGrad(ctx, -20, -26, 20, -8, "#4f3245", "#1c1018");
      ctx.beginPath(); ctx.arc(0, -10, 21, Math.PI, 0); ctx.fillStyle = dh; ctx.fill(); strokeCol(ctx, "#1a0e16", 1.5); ctx.stroke();
      // Glossy hair highlight arc
      strokeCol(ctx, "rgba(255,210,235,0.4)", 2.2); ctx.beginPath(); ctx.arc(0, -12, 14, Math.PI * 1.2, Math.PI * 1.65); ctx.stroke();
      // Jade flower hairpin
      oval(ctx, -9, -16, 4.6, 4.6, "#ff7aa8", "#8c2b52", 1.2);
      oval(ctx, -9, -16, 1.9, 1.9, "#ffe680", null);
    } else if (heroId === "hoa_da") {
      // Physician cap with crisp green herbal cross!
      rrect(ctx, -17, -26, 34, 13, 5, linGrad(ctx, -17, -26, 17, -13, "#7c4cc9", "#422178"), "#241047", 1.5);
      oval(ctx, 0, -19.5, 5.2, 5.2, "#f0fff5", "#1e6e3c", 1.2);
      strokeCol(ctx, "#2eb863", 2.0);
      ctx.beginPath(); ctx.moveTo(-2.8, -19.5); ctx.lineTo(2.8, -19.5); ctx.moveTo(0, -22.3); ctx.lineTo(0, -16.7); ctx.stroke();
    } else if (heroId === "dong_trac") {
      ctx.fillStyle = linGrad(ctx, -18, -32, 18, -12, "#ffe680", "#c98b16");
      ctx.beginPath(); ctx.moveTo(-16, -15); ctx.lineTo(-19, -29); ctx.lineTo(-7, -21); ctx.lineTo(0, -33); ctx.lineTo(7, -21); ctx.lineTo(19, -29); ctx.lineTo(16, -15); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#4a2e08", 1.6); ctx.stroke();
    } else if (heroId === "vien_thieu") {
      rrect(ctx, -14, -40, 28, 26, 4, linGrad(ctx, -14, -40, 14, -14, "#ffe680", "#d48d17"), "#4a2e08", 1.6);
      rrect(ctx, -20.5, -19, 41, 7, 2, "#7c32b5", "#341052", 1.5);
      oval(ctx, 0, -29, 4.8, 4.8, "#e32636", "#5e0a12", 1.2);
    }

    ctx.restore(); // end head

    // --- Crisp Crescent Weapon Slash Arc on attack! ---
    if (swing > 0.35 && !o.dead) {
      ctx.save();
      ctx.translate(22, -26);
      const sa = Math.min(1, (swing - 0.3) * 1.4);
      ctx.globalAlpha = sa * 0.85;
      strokeCol(ctx, p.accent || "#ffe680", 7 * sa);
      ctx.beginPath();
      ctx.arc(0, 0, 32, -Math.PI * 0.55, Math.PI * 0.35);
      ctx.stroke();
      strokeCol(ctx, "#ffffff", 3 * sa);
      ctx.beginPath();
      ctx.arc(0, 0, 32, -Math.PI * 0.45, Math.PI * 0.25);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle soft white glow flash on hit (never rectangular!)
    if (o.hitFlash && o.hitFlash > 0 && !o.dead) {
      ctx.save();
      const fg = radGrad(ctx, 0, -34, 34, `rgba(255,255,245,${Math.min(0.55, o.hitFlash * 0.6)})`, "rgba(255,255,245,0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(0, -34, 30, 38, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // --- Shaded Enemies & Imposing Bosses ---
  function drawEnemy(ctx, enemy, x, y, scale, opts) {
    const o = opts || {};
    const t = o.time || 0;
    const isBoss = !!enemy.isBoss;
    const s = (scale || 1) * (isBoss ? 1.26 : 1);

    if (isBoss && enemy.heroLike) {
      ctx.save(); ctx.translate(x, y);
      const ag = radGrad(ctx, 0, 2, 38 * s, "rgba(227,38,54,0.42)", "rgba(227,38,54,0)");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.ellipse(0, 2, 38 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawHero(ctx, enemy.heroLike, x, y, s, {
        flip: true, time: t, phase: o.phase, attackAnim: o.attackAnim,
        lunge: o.lunge, hitFlash: o.hitFlash, dead: o.dead, noShadow: true
      });
      return;
    }

    const bob = o.dead ? 0 : Math.sin(t * 5 + (o.phase || 0)) * 2.0;
    const bodyCol = enemy.color || "#dfb024";
    const darkCol = enemy.dark || shadeHex(bodyCol, -65);
    const isHurt = !o.dead && (o.hitFlash || 0) > 0.25;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-s, s);

    const sg = ctx.createRadialGradient(0, 2, 4, 0, 2, isBoss ? 30 : 23);
    sg.addColorStop(0, isBoss ? "rgba(180,25,35,0.4)" : "rgba(43,26,18,0.32)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(0, 2, isBoss ? 30 : 23, isBoss ? 9 : 7, 0, 0, Math.PI * 2); ctx.fill();

    if (isHurt) { ctx.translate(-4 * o.hitFlash, 0); ctx.rotate(-0.08 * o.hitFlash); }
    if (o.dead) { ctx.translate(0, -13); ctx.rotate(-Math.PI * 0.48); }
    ctx.translate(0, bob);
    if (o.lunge) ctx.translate(o.lunge * 16, 0);

    oval(ctx, -9, -3.5, 7.2, 4.5, "#3b261c", "#1c120d", 1.5);
    oval(ctx, 9, -3.5, 7.2, 4.5, "#3b261c", "#1c120d", 1.5);

    const bg = radGrad(ctx, -2, -23, isBoss ? 27 : 22, shadeHex(bodyCol, 32), darkCol);
    oval(ctx, 0, -19, isBoss ? 24 : 20, isBoss ? 20 : 17.5, bg, shadeHex(darkCol, -25), 1.8);
    rrect(ctx, -17.5, -14.5, 35, 5.5, 2.5, "#3d261a", "#1f120c", 1.4);
    oval(ctx, 1, -11.7, 3.6, 3.6, isBoss ? "#ffe066" : "#d9c282", "#4a2e08", 1.2);

    drawWeaponV2(ctx, enemy.weapon || "hoe", bodyCol, o.attackAnim || 0, t);
    oval(ctx, 18.5, -20, 5.2, 4.8, "#f5c7a3", "#6e4226", 1.4);

    // Enemy head
    ctx.save(); ctx.translate(0, -46);
    const hg = radGrad(ctx, -2, -6, 25, "#ffdfc4", "#e3ad88");
    oval(ctx, 0, 0, 20, 18.5, hg, "#593522", 1.75);

    if (o.dead) {
      strokeCol(ctx, "#2c1914", 2.1);
      [-7.5, 8].forEach((ex) => { ctx.beginPath(); ctx.moveTo(ex - 3.5, -4); ctx.lineTo(ex + 3.5, 2.5); ctx.moveTo(ex + 3.5, -4); ctx.lineTo(ex - 3.5, 2.5); ctx.stroke(); });
    } else if (isHurt) {
      strokeCol(ctx, "#361d14", 2.0);
      ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(-4, -1); ctx.lineTo(-11, 2.5); ctx.moveTo(11, -5); ctx.lineTo(4, -1); ctx.lineTo(11, 2.5); ctx.stroke();
    } else {
      [-7.5, 8].forEach((ex) => {
        oval(ctx, ex, -1.5, 4.6, 4.8, "#fffdf7", "#2b1a12", 1.6);
        ctx.fillStyle = isBoss ? "#c92a2a" : "#2b1a12";
        ctx.beginPath(); ctx.arc(ex + 0.8, -1, 2.1, 0, Math.PI * 2); ctx.fill();
      });
      strokeCol(ctx, "#2b1a12", 2.0);
      ctx.beginPath(); ctx.moveTo(-13, isBoss ? -9 : -6); ctx.lineTo(-3.5, -6.5); ctx.moveTo(3.5, -6.5); ctx.lineTo(13, isBoss ? -9 : -6); ctx.stroke();
      // Goofy bucktooth or boss sneer
      if (isBoss) {
        ctx.beginPath(); ctx.moveTo(-6, 9); ctx.quadraticCurveTo(0, 14, 7, 8); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(-5, 8.5); ctx.quadraticCurveTo(0, 12, 5, 8.5); ctx.stroke();
        rrect(ctx, -2.5, 8.8, 5, 4.2, 1, "#ffffff", "#3d2217", 1.2);
      }
    }

    if (isBoss) {
      ctx.fillStyle = linGrad(ctx, -18, -34, 18, -12, "#ffe680", "#c98b16");
      ctx.beginPath(); ctx.moveTo(-19, -12); ctx.lineTo(-21, -29); ctx.lineTo(-8, -21); ctx.lineTo(0, -34); ctx.lineTo(8, -21); ctx.lineTo(21, -29); ctx.lineTo(19, -12); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#4a2e08", 1.6); ctx.stroke();
    } else {
      const bandCol = linGrad(ctx, -20, -24, 20, -10, shadeHex(bodyCol, 30), darkCol);
      ctx.fillStyle = bandCol;
      ctx.beginPath(); ctx.arc(0, -9.5, 20.5, Math.PI, 0); ctx.fill(); strokeCol(ctx, shadeHex(darkCol, -25), 1.6); ctx.stroke();
      rrect(ctx, -20.5, -14.5, 41, 5.5, 2, bandCol, shadeHex(darkCol, -25), 1.4);
      ctx.fillStyle = bodyCol;
      ctx.beginPath(); ctx.moveTo(-18, -12); ctx.lineTo(-28, -3); ctx.lineTo(-24, 3); ctx.lineTo(-15, -9); ctx.closePath(); ctx.fill(); strokeCol(ctx, shadeHex(darkCol, -25), 1.2); ctx.stroke();
    }
    ctx.restore();

    if (o.hitFlash && o.hitFlash > 0 && !o.dead) {
      const fg = radGrad(ctx, 0, -34, 30, `rgba(255,255,245,${Math.min(0.55, o.hitFlash * 0.6)})`, "rgba(255,255,245,0)");
      ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(0, -34, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // --- Multi-Layer Parallax Battlefield Renderer ---
  function drawPeachTree(ctx, x, y, s, type, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sway = Math.sin(t * 2.2 + x * 0.05) * 2.5;
    // Trunk
    ctx.fillStyle = linGrad(ctx, -5, -36, 5, 0, "#754c32", "#472c1b");
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-3, -18, -2, -32); ctx.lineTo(3, -32); ctx.quadraticCurveTo(4, -18, 6, 0); ctx.closePath();
    ctx.fill(); strokeCol(ctx, "#2e1a10", 1.2); ctx.stroke();
    // Layered blossom canopy
    const c1 = type === "peach" ? "#ff9ec2" : type === "autumn" ? "#ff9b42" : type === "ember" ? "#d94e2b" : "#3a7d52";
    const c2 = type === "peach" ? "#ffd4e4" : type === "autumn" ? "#ffd470" : type === "ember" ? "#ff9e42" : "#64ad75";
    [[-14, -32, 14], [14, -31, 13], [0, -40, 17]].forEach(([cx, cy, r]) => {
      oval(ctx, cx + sway * 0.6, cy, r, r * 0.85, radGrad(ctx, cx - 3, cy - 4, r, c2, c1), shadeHex(c1, -75), 1.1);
    });
    ctx.restore();
  }

  function drawBackground(ctx, w, h, theme, time) {
    const t = time || 0;
    const horizon = h * 0.54;

    // 1. Sky multi-stop gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(0.58, theme.skyMid || theme.skyTop);
    sky.addColorStop(1, theme.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Volumetric Sun & soft rotating rays
    const sunX = w * 0.52, sunY = h * 0.22;
    ctx.save(); ctx.translate(sunX, sunY); ctx.rotate(t * 0.05);
    ctx.fillStyle = "rgba(255,250,210,0.16)";
    for (let i = 0; i < 10; i++) {
      ctx.rotate((Math.PI * 2) / 10);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -w); ctx.lineTo(14, -w); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = radGrad(ctx, sunX, sunY, 54, "rgba(255,248,200,0.85)", "rgba(255,235,160,0)");
    ctx.beginPath(); ctx.arc(sunX, sunY, 54, 0, Math.PI * 2); ctx.fill();
    oval(ctx, sunX, sunY, 22, 22, radGrad(ctx, sunX - 3, sunY - 4, 22, "#fffef0", "#ffdf78"), null);

    // 2. Soft drifting layered clouds
    for (let i = 0; i < 4; i++) {
      const cx = ((w + 180) * ((i * 0.29 + t * (0.012 + (i % 2) * 0.005)) % 1)) - 90;
      const cy = 28 + (i % 3) * 24;
      ctx.fillStyle = "rgba(255,252,245,0.82)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 20, cy - 5, 22, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40, cy, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Far misty mountain range + atmospheric fog band
    ctx.fillStyle = theme.farMtn || theme.hill1;
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(0, h * 0.42);
    ctx.quadraticCurveTo(w * 0.14, h * 0.27, w * 0.28, h * 0.40);
    ctx.quadraticCurveTo(w * 0.46, h * 0.25, w * 0.65, h * 0.39);
    ctx.quadraticCurveTo(w * 0.84, h * 0.24, w, h * 0.38);
    ctx.lineTo(w, horizon); ctx.closePath(); ctx.fill();

    // Distant Imperial Fortress City Gate silhouette
    const fx = w * 0.72, fy = h * 0.46;
    ctx.fillStyle = shadeHex(theme.midMtn || theme.hill2, -25);
    ctx.fillRect(fx - 38, fy - 16, 76, 22);
    // Battlements
    for (let i = -36; i <= 30; i += 10) ctx.fillRect(fx + i, fy - 20, 6, 5);
    // Curved Gatehouse roofs
    ctx.fillStyle = "#5c3329";
    ctx.beginPath(); ctx.moveTo(fx - 26, fy - 18); ctx.quadraticCurveTo(fx, fy - 34, fx + 26, fy - 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx - 19, fy - 28); ctx.quadraticCurveTo(fx, fy - 43, fx + 19, fy - 28); ctx.closePath(); ctx.fill();

    // Soft mist band for real depth!
    const fog = ctx.createLinearGradient(0, h * 0.38, 0, h * 0.56);
    fog.addColorStop(0, "rgba(255,255,255,0)");
    fog.addColorStop(1, theme.fog || "rgba(255,244,217,0.38)");
    ctx.fillStyle = fog;
    ctx.fillRect(0, h * 0.38, w, h * 0.2);

    // 4. Mid rolling hills
    ctx.fillStyle = linGrad(ctx, 0, h * 0.44, 0, h * 0.62, theme.hill1, theme.hill2);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.59);
    ctx.quadraticCurveTo(w * 0.25, h * 0.44, w * 0.52, h * 0.54);
    ctx.quadraticCurveTo(w * 0.78, h * 0.45, w, h * 0.56);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

    // Military camp tents & wooden palisade fences
    [[w * 0.22, h * 0.56], [w * 0.86, h * 0.56]].forEach(([tx, ty], i) => {
      ctx.fillStyle = i === 0 ? "#f2e7d0" : "#ebd8d8";
      ctx.beginPath(); ctx.moveTo(tx - 16, ty); ctx.lineTo(tx, ty - 20); ctx.lineTo(tx + 16, ty); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#523523", 1.2); ctx.stroke();
      ctx.fillStyle = i === 0 ? theme.flag : "#b82d2d";
      ctx.fillRect(tx - 3, ty - 11, 6, 11);
    });

    // Blooming peach / autumn / ember trees
    drawPeachTree(ctx, w * 0.08, h * 0.58, 0.88, theme.treeType || "peach", t);
    drawPeachTree(ctx, w * 0.41, h * 0.57, 0.72, theme.treeType || "peach", t);
    drawPeachTree(ctx, w * 0.94, h * 0.58, 0.82, theme.treeType || "peach", t);

    // Embroidered waving battle banners
    [w * 0.14, w * 0.79].forEach((bx, idx) => {
      const by = h * 0.57;
      rrect(ctx, bx - 1.8, by - 42, 3.6, 46, 1.5, "#6e472b", "#2e1a0e", 1.2);
      const wave = Math.sin(t * 4.2 + idx) * 3.5;
      const fc = idx === 0 ? theme.flag : "#c42e2e";
      ctx.fillStyle = linGrad(ctx, bx, by - 40, bx + 26, by - 22, shadeHex(fc, 22), shadeHex(fc, -30));
      ctx.beginPath();
      ctx.moveTo(bx + 2, by - 40);
      ctx.quadraticCurveTo(bx + 15, by - 42 + wave, bx + 26, by - 33 + wave);
      ctx.lineTo(bx + 20, by - 25 + wave * 0.6);
      ctx.lineTo(bx + 2, by - 23); ctx.closePath();
      ctx.fill(); strokeCol(ctx, "#3d1e12", 1.2); ctx.stroke();
    });

    // Wooden palisade rail along combat ground edge
    const gTop = h * 0.575;
    strokeCol(ctx, "#6e472b", 2.0);
    ctx.beginPath(); ctx.moveTo(0, gTop - 4); ctx.lineTo(w, gTop - 4); ctx.stroke();
    for (let px = 14; px < w; px += 28) {
      rrect(ctx, px, gTop - 9, 4, 11, 1.5, "#875938", "#3d2414", 1.0);
    }

    // 5. Near Combat Road with textured gradient & stones
    const groundGrad = ctx.createLinearGradient(0, gTop, 0, h);
    groundGrad.addColorStop(0, theme.groundTop || theme.ground);
    groundGrad.addColorStop(0.55, theme.groundMid || theme.ground);
    groundGrad.addColorStop(1, theme.groundDark);
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, gTop, w, h - gTop);

    // Subtle lush grass edge strip at top of road
    ctx.fillStyle = theme.grass || "#59ab3f";
    for (let gx = 0; gx < w; gx += 18) {
      ctx.beginPath();
      ctx.moveTo(gx, gTop + 2);
      ctx.quadraticCurveTo(gx + 5, gTop - 6 - (gx % 3) * 1.5, gx + 9, gTop + 2);
      ctx.quadraticCurveTo(gx + 13, gTop - 4, gx + 18, gTop + 2);
      ctx.fill();
    }

    // Ground path subtle dirt ovals & mossy pebbles
    for (let i = 0; i < 8; i++) {
      const rx = ((w * 0.14 * i) + 22) % w;
      const ry = gTop + 18 + (i % 3) * ((h - gTop) * 0.25);
      oval(ctx, rx, ry, 10 + (i % 2) * 5, 3.2, "rgba(105,68,34,0.16)", null);
      if (i % 2 === 0) oval(ctx, rx + 12, ry - 4, 4, 2.2, "rgba(130,122,110,0.45)", null);
    }

    // Falling swaying petals / glowing embers
    for (let i = 0; i < 7; i++) {
      const fx = (w * ((i * 0.17 + t * 0.036 + Math.sin(t + i) * 0.015) % 1));
      const fy = ((i * 42 + t * 18) % (h * 0.85));
      oval(ctx, fx, fy, 3.4, 2.0, theme.petal || "#ffb0c8", null, 0, t * 2.4 + i);
    }
  }

  // --- High-Res Cached Bust Portrait (220x220) ---
  function getHeroPortrait(heroId) {
    if (portraitCache[heroId]) return portraitCache[heroId];
    const cv = document.createElement("canvas");
    cv.width = 220;
    cv.height = 220;
    const c = cv.getContext("2d");
    const h = DATA.HERO_MAP[heroId] || DATA.HEROES[0];
    const r = DATA.RARITIES[h.rarity];
    const f = DATA.FACTIONS[h.faction];

    // Gorgeous rarity-infused glowing radial backdrop
    const g = c.createRadialGradient(110, 96, 16, 110, 110, 132);
    g.addColorStop(0, "#fffdf5");
    g.addColorStop(0.55, f.bg);
    g.addColorStop(1, shadeHex(r.color, 60));
    c.fillStyle = g;
    c.fillRect(0, 0, 220, 220);

    // Subtle diagonal light rays on high rarity portraits
    if (h.rarity >= 2) {
      c.save(); c.translate(110, 108); c.fillStyle = "rgba(255,255,255,0.22)";
      for (let i = 0; i < 8; i++) {
        c.rotate(Math.PI / 4);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(-14, -150); c.lineTo(14, -150); c.closePath(); c.fill();
      }
      c.restore();
    }

    drawHero(c, heroId, 108, 204, 2.08, { time: 0.35, noShadow: true });
    const url = cv.toDataURL("image/png");
    portraitCache[heroId] = url;
    return url;
  }

  // --- Ornate Shaded Inline SVG Icons ---
  function iconSVG(type, size) {
    const s = size || 20;
    const icons = {
      gold: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><defs><radialGradient id="gd" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fff4a3"/><stop offset="55%" stop-color="#ffd43b"/><stop offset="100%" stop-color="#c9840c"/></radialGradient></defs><circle cx="14" cy="14" r="11" fill="url(#gd)" stroke="#4a2e08" stroke-width="2"/><circle cx="14" cy="14" r="8" fill="none" stroke="#a6690a" stroke-width="1"/><rect x="10.5" y="10.5" width="7" height="7" rx="1" fill="#b8740e" stroke="#4a2e08" stroke-width="1.3"/></svg>`,
      baozi: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><defs><radialGradient id="bz" cx="38%" cy="28%" r="72%"><stop offset="0%" stop-color="#ffffff"/><stop offset="68%" stop-color="#faebd2"/><stop offset="100%" stop-color="#d4b58c"/></radialGradient></defs><path d="M4 18c0-6 4.2-11 10-11s10 5 10 11c0 3.5-3.8 5.8-10 5.8S4 21.5 4 18z" fill="url(#bz)" stroke="#4a311e" stroke-width="2"/><path d="M10 9.5c1.3 1.8 2.6 2.5 4 2.5s2.7-.7 4-2.5" fill="none" stroke="#b8936a" stroke-width="1.7" stroke-linecap="round"/><circle cx="10.8" cy="16.5" r="1.1" fill="#3d2416"/><circle cx="17.2" cy="16.5" r="1.1" fill="#3d2416"/><ellipse cx="8.6" cy="18.2" rx="1.6" ry=".9" fill="#ff99a8" opacity=".6"/><ellipse cx="19.4" cy="18.2" rx="1.6" ry=".9" fill="#ff99a8" opacity=".6"/></svg>`,
      jade: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><defs><linearGradient id="jd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a8ffea"/><stop offset="50%" stop-color="#22c9a6"/><stop offset="100%" stop-color="#0d6e5a"/></linearGradient></defs><polygon points="14,2 24,10 19.5,24.5 8.5,24.5 4,10" fill="url(#jd)" stroke="#0e4539" stroke-width="2" stroke-linejoin="round"/><polygon points="14,5.5 19.8,10.5 14,20 8.2,10.5" fill="#d9fff6" opacity=".65"/></svg>`,
      ticket: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><defs><linearGradient id="tk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff6b6b"/><stop offset="100%" stop-color="#b51c29"/></linearGradient></defs><rect x="3" y="5.5" width="22" height="17" rx="3" fill="url(#tk)" stroke="#4a0f14" stroke-width="2"/><rect x="6.5" y="9" width="15" height="10" rx="1.5" fill="#ffe680" stroke="#7d4f08" stroke-width="1.3"/><circle cx="14" cy="14" r="2.7" fill="#c92a2a"/></svg>`,
      drum: `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><defs><radialGradient id="dr" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ff7a66"/><stop offset="60%" stop-color="#c92428"/><stop offset="100%" stop-color="#6e0d10"/></radialGradient><radialGradient id="df" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#fffdf2"/><stop offset="100%" stop-color="#f0d399"/></radialGradient></defs><ellipse cx="20" cy="21" rx="16.5" ry="14" fill="url(#dr)" stroke="#3d1010" stroke-width="2.4"/><ellipse cx="20" cy="18.5" rx="12.5" ry="10.2" fill="url(#df)" stroke="#5c2810" stroke-width="2"/><circle cx="20" cy="18.5" r="4.5" fill="#c92428" opacity=".88"/><circle cx="20" cy="18.5" r="1.8" fill="#ffe680"/></svg>`,
      sword: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 19l4-4M14 3.5l6.5 6.5-9.5 9.5-6.5-6.5z" fill="#e8f3ff" stroke="#243040" stroke-width="2" stroke-linejoin="round"/><path d="M7 13l4 4" stroke="#f0be3e" stroke-width="2.5" stroke-linecap="round"/></svg>`,
      hero: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="4.8" fill="#ffdfc4" stroke="#3d2214" stroke-width="1.9"/><path d="M4.2 20c0-4.5 3.4-7.5 7.8-7.5s7.8 3 7.8 7.5z" fill="#228b4d" stroke="#164d2b" stroke-width="1.9"/><path d="M8 5h8" stroke="#f0be3e" stroke-width="2.2" stroke-linecap="round"/></svg>`,
      gacha: `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><defs><radialGradient id="hp" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#ff8c52"/><stop offset="55%" stop-color="#c9361e"/><stop offset="100%" stop-color="#5c1308"/></radialGradient><linearGradient id="br" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffe680"/><stop offset="50%" stop-color="#ff9933"/><stop offset="100%" stop-color="#ffe680"/></linearGradient></defs><path d="M5 17h30c0 12-5.5 18-15 18S5 29 5 17z" fill="url(#hp)" stroke="#3d1008" stroke-width="2.3"/><ellipse cx="20" cy="17" rx="15" ry="5.5" fill="url(#br)" stroke="#5c2806" stroke-width="2"/><path d="M12 17c3 2 6-2 8 0s5-2 8 0" stroke="#fff3b0" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M13 6c0 3 2 3 2 6M20 4c0 3 2 3 2 6M27 7c0 3 2 3 2 6" stroke="#fff0b8" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".9"/></svg>`,
      tower: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><path d="M7.5 24V11h13v13z" fill="#f5e3c3" stroke="#4a2e16" stroke-width="1.9"/><path d="M3.5 12l10.5-8 10.5 8z" fill="#d94326" stroke="#4a160c" stroke-width="1.9" stroke-linejoin="round"/><rect x="11.5" y="16.5" width="5" height="7.5" rx="1" fill="#6e4226" stroke="#361e0f" stroke-width="1.4"/></svg>`,
      bag: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5.5 9h13l1.5 11.5h-16z" fill="#c98632" stroke="#4a2a0b" stroke-width="1.9" stroke-linejoin="round"/><path d="M9 9V6a3 3 0 016 0v3" fill="none" stroke="#4a2a0b" stroke-width="1.9"/><circle cx="12" cy="14.5" r="2.2" fill="#ffe066" stroke="#4a2a0b" stroke-width="1.3"/></svg>`,
      chest: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><rect x="3" y="9" width="22" height="14" rx="2.5" fill="#eb6f0e" stroke="#4a2406" stroke-width="2"/><path d="M3 15h22" stroke="#4a2406" stroke-width="1.8"/><rect x="11.5" y="12.5" width="5" height="6" rx="1" fill="#ffe680" stroke="#4a2e08" stroke-width="1.4"/></svg>`,
      rice: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><path d="M14 24V5M14 10l-6-3.5M14 12.5l6-3.5M14 16l-6-2.5M14 18.5l6-2.5" stroke="#f0be24" stroke-width="3.2" stroke-linecap="round"/><path d="M14 24V5" stroke="#6e4f08" stroke-width="1.2"/></svg>`,
      peach: `<svg width="${s}" height="${s}" viewBox="0 0 28 28"><defs><radialGradient id="pc" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#ffd9e6"/><stop offset="55%" stop-color="#ff7aa8"/><stop offset="100%" stop-color="#d43f70"/></radialGradient></defs><path d="M14 23.5c-7-2.2-9.5-8.5-7-13 1.8-3.4 5.2-3.4 7-1 1.8-2.4 5.2-2.4 7 1 2.5 4.5 0 10.8-7 13z" fill="url(#pc)" stroke="#6e1a36" stroke-width="1.9"/><path d="M14 9.5c1.2-3.5 3.6-4.5 6-3.5-1.2 2.5-3.6 3.5-6 3.5z" fill="#4cc970" stroke="#18592b" stroke-width="1.4"/></svg>`
    };
    return icons[type] || icons.gold;
  }

  window.TQB.ART = {
    drawHero,
    drawEnemy,
    drawBackground,
    getHeroPortrait,
    iconSVG
  };
})();
