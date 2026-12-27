/* ============================================================
   Tam Quốc Béo - Procedural Chibi-Fat Art Engine (js/art.js)
   100% Canvas & inline SVG. Every one of the 18 heroes has a
   distinct hilarious fat-chibi silhouette, face, hat, beard & weapon.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};
  const DATA = window.TQB.DATA;
  const INK = "#2b1a12";
  const portraitCache = {};

  function setOutline(ctx, width) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = width || 2.6;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
  }

  function circle(ctx, x, y, r, fill, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (lw !== 0) {
      setOutline(ctx, lw || 2.5);
      ctx.stroke();
    }
  }

  function ellipse(ctx, x, y, rx, ry, fill, lw, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (lw !== 0) {
      setOutline(ctx, lw || 2.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r, fill, lw) {
    ctx.beginPath();
    const rr = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (lw !== 0) {
      setOutline(ctx, lw || 2.4);
      ctx.stroke();
    }
  }

  // --- Shared funny eyes & expressions ---
  function drawXEyes(ctx, ey) {
    setOutline(ctx, 2.6);
    [-8, 8].forEach((ex) => {
      ctx.beginPath();
      ctx.moveTo(ex - 4, ey - 4);
      ctx.lineTo(ex + 4, ey + 4);
      ctx.moveTo(ex + 4, ey - 4);
      ctx.lineTo(ex - 4, ey + 4);
      ctx.stroke();
    });
    // Dizzy tongue
    ctx.fillStyle = "#ff6b81";
    ctx.beginPath();
    ctx.ellipse(2, ey + 13, 4.5, 5.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawGoofyEyes(ctx, ey, mode) {
    if (mode === "dead") {
      drawXEyes(ctx, ey);
      return;
    }
    if (mode === "sunglasses") {
      // Gia Cát Lượng cool shades
      roundRect(ctx, -16, ey - 5, 13, 9, 3, "#1f2937", 2.2);
      roundRect(ctx, 3, ey - 5, 13, 9, 3, "#1f2937", 2.2);
      ctx.beginPath();
      ctx.moveTo(-3, ey - 1);
      ctx.lineTo(3, ey - 1);
      setOutline(ctx, 2.4);
      ctx.stroke();
      // White glare
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-13, ey - 2);
      ctx.lineTo(-10, ey + 1);
      ctx.moveTo(6, ey - 2);
      ctx.lineTo(9, ey + 1);
      ctx.stroke();
      return;
    }
    if (mode === "eyepatch") {
      // Hạ Hầu Đôn eyepatch
      ctx.beginPath();
      ctx.moveTo(-19, ey - 10);
      ctx.lineTo(19, ey + 3);
      setOutline(ctx, 2.4);
      ctx.stroke();
      ellipse(ctx, -8, ey, 6.2, 5.5, "#1f1f24", 2.2, -0.1);
      circle(ctx, 9, ey, 4.8, "#ffffff", 2.1);
      circle(ctx, 10.2, ey + 0.3, 2.2, INK, 0);
      return;
    }
    if (mode === "smug") {
      [-8, 9].forEach((ex) => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex, ey, 5.2, 0, Math.PI * 2);
        ctx.fill();
        setOutline(ctx, 2.1);
        ctx.stroke();
        // Half-closed smug lid
        ctx.fillStyle = "#2b1a12";
        ctx.beginPath();
        ctx.arc(ex + 1, ey + 1.2, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(ex - 6, ey - 2);
        ctx.lineTo(ex + 6, ey - 0.5);
        setOutline(ctx, 2.5);
        ctx.stroke();
      });
      return;
    }
    if (mode === "angry") {
      [-8, 9].forEach((ex, i) => {
        circle(ctx, ex, ey, 5.4, "#ffffff", 2.1);
        circle(ctx, ex + 1.2, ey + 0.6, 2.2, INK, 0);
        setOutline(ctx, 2.8);
        ctx.beginPath();
        if (i === 0) { ctx.moveTo(ex - 6, ey - 8); ctx.lineTo(ex + 5, ey - 4); }
        else { ctx.moveTo(ex - 5, ey - 4); ctx.lineTo(ex + 6, ey - 8); }
        ctx.stroke();
      });
      return;
    }
    if (mode === "narrow") {
      // Sneaky Tư Mã Ý
      setOutline(ctx, 2.8);
      ctx.beginPath();
      ctx.moveTo(-14, ey - 1);
      ctx.quadraticCurveTo(-8, ey + 3, -3, ey - 1);
      ctx.moveTo(3, ey - 1);
      ctx.quadraticCurveTo(9, ey + 3, 14, ey - 1);
      ctx.stroke();
      circle(ctx, -8, ey + 1, 1.8, "#d9ff66", 0);
      circle(ctx, 9, ey + 1, 1.8, "#d9ff66", 0);
      return;
    }
    if (mode === "sparkle") {
      // Điêu Thuyền cute big shiny eyes
      [-8.5, 8.5].forEach((ex) => {
        circle(ctx, ex, ey, 5.8, "#2b1a12", 1.8);
        circle(ctx, ex - 1.8, ey - 2, 2.2, "#ffffff", 0);
        circle(ctx, ex + 1.8, ey + 1.5, 1.2, "#ffccd5", 0);
      });
      return;
    }
    if (mode === "glasses") {
      // Hoa Đà silly grandpa round glasses
      circle(ctx, -8, ey, 6.2, "rgba(255,255,255,0.65)", 2.3);
      circle(ctx, 8, ey, 6.2, "rgba(255,255,255,0.65)", 2.3);
      ctx.beginPath();
      ctx.moveTo(-1.8, ey);
      ctx.lineTo(1.8, ey);
      setOutline(ctx, 2.2);
      ctx.stroke();
      circle(ctx, -8, ey + 0.5, 2.1, INK, 0);
      circle(ctx, 8, ey + 0.5, 2.1, INK, 0);
      return;
    }
    if (mode === "monocle") {
      // Viên Thiệu fancy monocle
      circle(ctx, -8, ey, 4.8, "#ffffff", 2.1);
      circle(ctx, -7, ey, 2.1, INK, 0);
      circle(ctx, 8.5, ey, 6.6, "rgba(255,245,180,0.45)", 2.4);
      circle(ctx, 9, ey, 2.1, INK, 0);
      ctx.strokeStyle = "#f4c542";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(15, ey + 2);
      ctx.quadraticCurveTo(18, ey + 10, 12, ey + 16);
      ctx.stroke();
      return;
    }
    // Default goofy bulging round eyes
    circle(ctx, -8, ey, 5.2, "#ffffff", 2.1);
    circle(ctx, 8.5, ey - 0.5, 5.8, "#ffffff", 2.1);
    circle(ctx, -6.8, ey + 0.4, 2.2, INK, 0);
    circle(ctx, 9.8, ey + 0.2, 2.0, INK, 0);
  }

  function drawMouth(ctx, y, mode) {
    setOutline(ctx, 2.2);
    if (mode === "scream") {
      ellipse(ctx, 0, y + 3, 7, 6.5, "#6b1721", 2.2);
      ctx.fillStyle = "#ff8598";
      ctx.beginPath();
      ctx.ellipse(0, y + 6, 4.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (mode === "grin") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(-7, y);
      ctx.quadraticCurveTo(0, y + 9, 8, y - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (mode === "laugh") {
      // Tào Tháo HA HA HA open laugh
      ctx.fillStyle = "#8a1f2c";
      ctx.beginPath();
      ctx.arc(0, y - 1, 7.5, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff8598";
      ctx.beginPath();
      ctx.arc(0, y + 4, 4, Math.PI, 0);
      ctx.fill();
    } else if (mode === "cute") {
      ctx.beginPath();
      ctx.arc(-2.5, y, 2.6, 0, Math.PI);
      ctx.arc(2.5, y, 2.6, 0, Math.PI);
      ctx.stroke();
    } else if (mode === "drool") {
      ellipse(ctx, 0, y + 2, 5.5, 3.8, "#7d1f28", 2.0);
      ctx.fillStyle = "#8be0ff";
      ctx.beginPath();
      ctx.ellipse(5, y + 6.5, 2.2, 4.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (mode === "buck") {
      ctx.beginPath();
      ctx.moveTo(-6, y + 1);
      ctx.quadraticCurveTo(0, y + 5, 6, y + 1);
      ctx.stroke();
      roundRect(ctx, -3, y + 1.5, 6, 4.8, 1.2, "#ffffff", 1.8);
    } else {
      // Sneaky smirk
      ctx.beginPath();
      ctx.moveTo(-5, y + 2);
      ctx.quadraticCurveTo(2, y + 5, 8, y - 2);
      ctx.stroke();
    }
  }

  function drawBlush(ctx, y, color) {
    ctx.fillStyle = color || "rgba(255, 105, 120, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-14, y, 4.6, 2.7, 0, 0, Math.PI * 2);
    ctx.ellipse(14.5, y, 4.6, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- Weapons drawn in front hand ---
  function drawWeapon(ctx, type, color, accent, swing) {
    ctx.save();
    ctx.translate(21, -20);
    ctx.rotate(-0.45 + (swing || 0) * 1.45);
    setOutline(ctx, 2.4);

    if (type === "halberd") {
      // Phương Thiên Họa Kích (Lữ Bố)
      ctx.fillStyle = "#6e472b";
      roundRect(ctx, -2.5, -52, 5, 74, 2, "#6e472b", 2.2);
      // Giant crescent blade
      ctx.fillStyle = "#e8f1f5";
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.lineTo(6, -42);
      ctx.lineTo(-4, -40);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, -46);
      ctx.quadraticCurveTo(22, -44, 15, -24);
      ctx.quadraticCurveTo(10, -34, 2, -32);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Red tassel
      ctx.fillStyle = "#e82c42";
      ctx.beginPath();
      ctx.ellipse(-3, -38, 4.5, 9, 0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (type === "guan_dao") {
      // Thanh Long Yển Nguyệt Đao (Quan Vũ)
      roundRect(ctx, -2.5, -48, 5, 70, 2, "#7d5431", 2.2);
      ctx.fillStyle = "#d9f0ff";
      ctx.beginPath();
      ctx.moveTo(-2, -34);
      ctx.quadraticCurveTo(19, -46, 11, -66);
      ctx.lineTo(2, -52);
      ctx.quadraticCurveTo(2, -42, -2, -34);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Gold dragon collar
      roundRect(ctx, -5, -36, 10, 7, 2, "#f4c542", 2);
    } else if (type === "serpent_spear") {
      // Bát Xà Mâu (Trương Phi)
      roundRect(ctx, -2.5, -46, 5, 68, 2, "#593e2b", 2.2);
      ctx.fillStyle = "#cfd8dc";
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.quadraticCurveTo(7, -58, -5, -52);
      ctx.quadraticCurveTo(7, -45, -3, -38);
      ctx.lineTo(3, -38);
      ctx.quadraticCurveTo(11, -46, -1, -52);
      ctx.quadraticCurveTo(11, -58, 0, -68);
      ctx.fill(); ctx.stroke();
    } else if (type === "silver_spear") {
      // Triệu Vân Silver Spear
      roundRect(ctx, -2, -48, 4, 68, 2, "#a3b8c2", 2.0);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(0, -68);
      ctx.lineTo(7, -48);
      ctx.lineTo(-7, -48);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3b87d6";
      ctx.beginPath();
      ctx.ellipse(-5, -44, 4, 8, 0.35, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (type === "fan") {
      // Feather fan (Gia Cát Lượng / Chu Du / Tư Mã Ý)
      ctx.fillStyle = color || "#ffffff";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-16, -24);
      ctx.quadraticCurveTo(-8, -38, 4, -34);
      ctx.quadraticCurveTo(16, -30, 14, -14);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = accent || "#8da8a0";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-7, -26);
      ctx.moveTo(0, 0); ctx.lineTo(3, -29);
      ctx.moveTo(0, 0); ctx.lineTo(9, -21);
      ctx.stroke();
    } else if (type === "twin_swords" || type === "sword") {
      roundRect(ctx, -3, -44, 6, 36, 2, "#e8f1f5", 2.2);
      roundRect(ctx, -9, -10, 18, 5, 2, "#f4c542", 2);
      roundRect(ctx, -3, -5, 6, 12, 2, "#7d4e2d", 2);
      if (type === "twin_swords") {
        ctx.save();
        ctx.translate(-8, 6);
        ctx.rotate(-0.4);
        roundRect(ctx, -2.5, -34, 5, 28, 2, "#d8e9f2", 2.0);
        roundRect(ctx, -7, -7, 14, 4, 2, "#f4c542", 1.8);
        ctx.restore();
      }
    } else if (type === "hammer") {
      roundRect(ctx, -2.5, -36, 5, 52, 2, "#7d5431", 2.2);
      roundRect(ctx, -14, -52, 28, 20, 6, "#5c6773", 2.5);
      circle(ctx, -7, -42, 3, "#a8b3bd", 1.5);
      circle(ctx, 7, -42, 3, "#a8b3bd", 1.5);
    } else if (type === "cleaver") {
      roundRect(ctx, -2.5, -16, 5, 26, 2, "#6e472b", 2.2);
      ctx.fillStyle = "#cfd8dc";
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(12, -14);
      ctx.lineTo(18, -50);
      ctx.lineTo(-2, -46);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (type === "oar") {
      // Hoàng Cái burning oar
      roundRect(ctx, -2.5, -26, 5, 44, 2, "#7d4e2d", 2.2);
      roundRect(ctx, -9, -54, 18, 30, 7, "#b84321", 2.3);
      ctx.fillStyle = "#ffae2b";
      ctx.beginPath();
      ctx.arc(0, -52, 9, Math.PI, 0);
      ctx.lineTo(4, -44); ctx.lineTo(0, -50); ctx.lineTo(-4, -44);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (type === "ribbon") {
      // Điêu Thuyền pink hairpin/magic ribbon wand
      ctx.strokeStyle = "#f279a6";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(18, -16, -12, -32, 12, -48);
      ctx.stroke();
      ctx.fillStyle = "#ff4d7d";
      circle(ctx, 12, -48, 5, "#ff4d7d", 2);
    } else if (type === "syringe") {
      // Hoa Đà giant funny medicine syringe
      roundRect(ctx, -6, -42, 12, 32, 3, "#d9ffe6", 2.2);
      roundRect(ctx, -5, -28, 10, 17, 2, "#4cc970", 0);
      roundRect(ctx, -9, -10, 18, 4, 2, "#e0e0e0", 2);
      roundRect(ctx, -2, -56, 4, 14, 1, "#cfd8dc", 1.8);
      roundRect(ctx, -8, -60, 16, 4, 2, "#f4c542", 1.8);
    } else if (type === "drumstick") {
      // Đổng Trác giant roasted meat drumstick!
      roundRect(ctx, -3, -24, 6, 30, 2, "#fff5e6", 2.2);
      circle(ctx, -3, 6, 4, "#fff5e6", 2);
      circle(ctx, 3, 6, 4, "#fff5e6", 2);
      ellipse(ctx, 0, -34, 14, 18, "#c96228", 2.5, 0.15);
      ellipse(ctx, -4, -39, 4, 7, "#ffae66", 0, 0.15);
    } else if (type === "banner") {
      // Viên Thiệu fancy coin banner
      roundRect(ctx, -2, -56, 4, 72, 2, "#f4c542", 2);
      roundRect(ctx, 2, -54, 22, 28, 3, "#ffe066", 2.2);
      circle(ctx, 13, -40, 7, "#e09f1f", 1.8);
      roundRect(ctx, 10.5, -42.5, 5, 5, 0.5, "#ffe066", 1.4);
    } else if (type === "hoe") {
      roundRect(ctx, -2, -40, 4, 58, 2, "#7d5431", 2);
      roundRect(ctx, -2, -42, 18, 8, 2, "#9ca6ad", 2);
    } else if (type === "club") {
      ctx.fillStyle = "#6e4e34";
      ctx.beginPath();
      ctx.moveTo(-2, 12);
      ctx.lineTo(2, 12);
      ctx.lineTo(10, -44);
      ctx.lineTo(-10, -44);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      circle(ctx, 0, -32, 3, "#d9d9d9", 1.6);
      circle(ctx, -5, -20, 2.5, "#d9d9d9", 1.6);
    } else if (type === "bow") {
      ctx.strokeStyle = "#8a5a32";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-4, -22, 20, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-1, -42); ctx.lineTo(-1, -2);
      ctx.stroke();
    } else if (type === "staff") {
      roundRect(ctx, -2.5, -48, 5, 68, 2, "#6e472b", 2.2);
      circle(ctx, 0, -52, 9, color || "#ffd43b", 2.4);
      circle(ctx, -2, -54, 3, "#ffffff", 0);
    }
    ctx.restore();
  }

  // --- Main hero renderer for all 18 unique heroes ---
  function drawHero(ctx, heroId, x, y, scale, opts) {
    const o = opts || {};
    const h = DATA.HERO_MAP[heroId] || DATA.HEROES[0];
    const p = h.palette;
    const t = o.time || 0;
    const bob = o.dead ? 0 : Math.sin(t * 5 + (o.phase || 0)) * 2.2;
    const breatheX = o.dead ? 1 : 1 + Math.sin(t * 5 + (o.phase || 0)) * 0.03;
    const breatheY = o.dead ? 1 : 1 - Math.sin(t * 5 + (o.phase || 0)) * 0.03;
    const swing = o.attackAnim || 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale((o.flip ? -1 : 1) * (scale || 1), scale || 1);

    // Ground shadow
    if (!o.noShadow) {
      ctx.fillStyle = "rgba(43, 26, 18, 0.22)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Death spin / fall flat
    if (o.dead) {
      ctx.translate(0, -14);
      ctx.rotate(-Math.PI * 0.48);
    }

    // Squash & stretch + wobble
    ctx.translate(0, bob);
    if (o.lunge) ctx.translate(o.lunge * 18, 0);
    ctx.scale(breatheX, breatheY);

    // Optional shield aura
    if (o.hasShield) {
      ctx.save();
      ctx.fillStyle = "rgba(100, 210, 255, 0.24)";
      ctx.strokeStyle = "#4fc3f7";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, -30, 34, 38, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Cape / Back accessories per hero
    if (["lu_bo", "tao_thao", "quan_vu", "trieu_van", "chu_du", "dong_trac"].includes(heroId)) {
      ctx.fillStyle = heroId === "quan_vu" ? "#248248" : heroId === "trieu_van" ? "#3b87d6" : heroId === "tao_thao" ? "#2c1e4a" : heroId === "chu_du" ? "#c92a2a" : heroId === "dong_trac" ? "#5a2a5e" : "#b81f38";
      ctx.beginPath();
      ctx.moveTo(-14, -36);
      ctx.lineTo(-28 - Math.sin(t * 6) * 3, -6);
      ctx.lineTo(14, -8);
      ctx.lineTo(10, -36);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.4); ctx.stroke();
    }
    if (heroId === "hoa_da") {
      // Giant medicine gourd on back!
      circle(ctx, -18, -22, 10, "#e8a838", 2.4);
      circle(ctx, -20, -33, 6.5, "#f5c542", 2.2);
      roundRect(ctx, -23, -41, 6, 4, 1.5, "#9c3b21", 1.8);
    }

    // Stubby bouncing feet
    const step = o.walkAnim ? Math.sin(t * 14) * 4 : 0;
    ellipse(ctx, -10, -4 + step * 0.5, 8, 5, "#3b2820", 2.3);
    ellipse(ctx, 10, -4 - step * 0.5, 8, 5, "#3b2820", 2.3);

    // Chubby round fat belly body
    const bellyW = heroId === "dong_trac" || heroId === "hua_chu" ? 27 : heroId === "dieu_thuyen" ? 20 : 23;
    const bellyH = heroId === "dong_trac" ? 23 : 20;
    ellipse(ctx, 0, -20, bellyW, bellyH, p.primary, 2.8);

    // Signature body details
    if (heroId === "hua_chu" || heroId === "dong_trac") {
      // Exposed giant bare belly!
      ellipse(ctx, 3, -18, 16, 13, p.skin, 2.2);
      // Belly button
      ctx.beginPath();
      ctx.arc(4, -15, 2.2, 0.2, Math.PI - 0.2);
      setOutline(ctx, 2);
      ctx.stroke();
      if (heroId === "dong_trac") {
        // Gold bling chain
        ctx.strokeStyle = "#ffd43b";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(1, -28, 11, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    } else if (heroId === "gia_cat_luong") {
      // Yin-yang badge
      circle(ctx, 2, -19, 8.5, "#ffffff", 2.1);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(2, -19, 8.5, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      circle(ctx, 2, -23, 2, "#ffffff", 0);
      circle(ctx, 2, -15, 2, INK, 0);
    } else {
      // Belt + buckle
      roundRect(ctx, -bellyW + 3, -16, (bellyW - 3) * 2, 7, 3, p.secondary, 2.1);
      circle(ctx, 2, -12.5, 4.5, "#ffe066", 2.0);
    }

    // Back stubby arm
    circle(ctx, -bellyW + 2, -24, 7.5, p.primary, 2.3);
    circle(ctx, -bellyW, -20, 5.5, p.skin, 2.0);

    // Weapon!
    const weaponMap = {
      luu_bi: ["twin_swords"],
      quan_vu: ["guan_dao"],
      truong_phi: ["serpent_spear"],
      trieu_van: ["silver_spear"],
      gia_cat_luong: ["fan", "#ffffff", "#93a8a0"],
      tao_thao: ["sword"],
      tu_ma_y: ["fan", "#483173", "#c084fc"],
      hua_chu: ["hammer"],
      ha_hau_don: ["cleaver"],
      chu_du: ["fan", "#ff5e3a", "#ffe066"],
      ton_quyen: ["sword"],
      cam_ninh: ["cleaver"],
      hoang_cai: ["oar"],
      lu_bo: ["halberd"],
      dieu_thuyen: ["ribbon"],
      hoa_da: ["syringe"],
      dong_trac: ["drumstick"],
      vien_thieu: ["banner"]
    };
    const wm = weaponMap[heroId] || ["sword"];
    drawWeapon(ctx, wm[0], wm[1], wm[2], swing);

    // Front stubby hand
    circle(ctx, 19, -20, 6.2, p.skin, 2.2);

    // --- BIG CHIBI HEAD ---
    ctx.save();
    ctx.translate(0, -49);

    // Hero-specific ears / back hair
    if (heroId === "luu_bi") {
      // Hilariously long floppy ears touching shoulders!
      ellipse(ctx, -23, 12, 6.5, 16, p.skin, 2.4, 0.15);
      ellipse(ctx, 23, 12, 6.5, 16, p.skin, 2.4, -0.15);
    }
    if (heroId === "dieu_thuyen") {
      // Double cute buns + pink ribbons
      circle(ctx, -19, -15, 9, "#2d1d26", 2.4);
      circle(ctx, 19, -15, 9, "#2d1d26", 2.4);
      circle(ctx, -19, -15, 3.5, "#f279a6", 1.5);
      circle(ctx, 19, -15, 3.5, "#f279a6", 1.5);
    }
    if (heroId === "lu_bo") {
      // Ridiculously long waving pheasant feathers!
      ctx.strokeStyle = "#f4c542";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.bezierCurveTo(-22, -48, -40, -30, -48, -50 + Math.sin(t * 7) * 5);
      ctx.moveTo(6, -24);
      ctx.bezierCurveTo(22, -52, 42, -32, 50, -54 + Math.cos(t * 7) * 5);
      ctx.stroke();
      // Feather tips
      ellipse(ctx, -48, -50 + Math.sin(t * 7) * 5, 6, 3.2, "#e82c42", 1.8, 0.4);
      ellipse(ctx, 50, -54 + Math.cos(t * 7) * 5, 6, 3.2, "#e82c42", 1.8, -0.4);
    }

    // Main round face
    ellipse(ctx, 0, 0, 22, 20.5, p.skin, 2.8);

    // Rosy blush
    drawBlush(ctx, 5.5, heroId === "dieu_thuyen" ? "rgba(255, 85, 130, 0.58)" : undefined);

    // Beards (drawn before eyes/mouth or below mouth)
    if (heroId === "quan_vu") {
      // Floor-sweeping majestic beard!
      ctx.fillStyle = "#1c1a19";
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.quadraticCurveTo(0, 5, 10, 8);
      ctx.quadraticCurveTo(14, 34, 2, 52 + Math.sin(t * 5) * 2);
      ctx.quadraticCurveTo(-12, 34, -10, 8);
      ctx.fill(); setOutline(ctx, 2.3); ctx.stroke();
    } else if (heroId === "truong_phi") {
      // Wild lightning-shaped spiky beard!
      ctx.fillStyle = "#1e1a18";
      ctx.beginPath();
      ctx.moveTo(-18, 4);
      ctx.lineTo(-27, 10); ctx.lineTo(-18, 16);
      ctx.lineTo(-22, 24); ctx.lineTo(-8, 22);
      ctx.lineTo(0, 30); ctx.lineTo(8, 22);
      ctx.lineTo(22, 24); ctx.lineTo(18, 16);
      ctx.lineTo(27, 10); ctx.lineTo(18, 4);
      ctx.quadraticCurveTo(0, 14, -18, 4);
      ctx.fill(); setOutline(ctx, 2.3); ctx.stroke();
    } else if (heroId === "ton_quyen") {
      // Reddish-orange beard
      ctx.fillStyle = "#b84a1f";
      ctx.beginPath();
      ctx.moveTo(-9, 10);
      ctx.lineTo(0, 26);
      ctx.lineTo(9, 10);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.2); ctx.stroke();
    } else if (heroId === "hoa_da") {
      // Fluffy white grandpa beard
      ctx.fillStyle = "#f7f7f7";
      ellipse(ctx, 0, 16, 12, 8.5, "#f7f7f7", 2.2);
    }

    // Eyes
    let eyeMode = "goofy";
    if (o.dead) eyeMode = "dead";
    else if (heroId === "gia_cat_luong") eyeMode = "sunglasses";
    else if (heroId === "ha_hau_don") eyeMode = "eyepatch";
    else if (["lu_bo", "chu_du", "trieu_van", "quan_vu"].includes(heroId)) eyeMode = "smug";
    else if (["truong_phi", "hoang_cai"].includes(heroId)) eyeMode = "angry";
    else if (heroId === "tu_ma_y") eyeMode = "narrow";
    else if (heroId === "dieu_thuyen") eyeMode = "sparkle";
    else if (heroId === "hoa_da") eyeMode = "glasses";
    else if (heroId === "vien_thieu") eyeMode = "monocle";
    drawGoofyEyes(ctx, -2, eyeMode);

    // Mouth
    if (!o.dead) {
      let mouthMode = "smirk";
      if (heroId === "truong_phi" || heroId === "hoang_cai") mouthMode = "scream";
      else if (heroId === "tao_thao") mouthMode = "laugh";
      else if (heroId === "dieu_thuyen") mouthMode = "cute";
      else if (heroId === "hua_chu") mouthMode = "drool";
      else if (heroId === "dong_trac" || heroId === "cam_ninh" || heroId === "lu_bo") mouthMode = "grin";
      drawMouth(ctx, 9, mouthMode);
    }

    // Curly upturned mustache for Tào Tháo / Viên Thiệu
    if (heroId === "tao_thao") {
      setOutline(ctx, 2.8);
      ctx.beginPath();
      ctx.moveTo(0, 5.5);
      ctx.quadraticCurveTo(-11, 2, -16, 7);
      ctx.quadraticCurveTo(-18, 2, -14, 1);
      ctx.moveTo(0, 5.5);
      ctx.quadraticCurveTo(11, 2, 16, 7);
      ctx.quadraticCurveTo(18, 2, 14, 1);
      ctx.stroke();
    }

    // --- Hats / Hair / Crowns ---
    if (heroId === "lu_bo") {
      roundRect(ctx, -18, -26, 36, 12, 5, "#f4c542", 2.5);
      circle(ctx, 0, -21, 5.5, "#e82c42", 2);
    } else if (heroId === "quan_vu") {
      roundRect(ctx, -21, -24, 42, 14, 6, "#248248", 2.5);
      roundRect(ctx, -15, -28, 30, 8, 4, "#f4c542", 2);
    } else if (heroId === "gia_cat_luong") {
      // Tall scholar turban
      ctx.fillStyle = "#2c6b53";
      ctx.beginPath();
      ctx.moveTo(-19, -12);
      ctx.lineTo(-14, -33);
      ctx.lineTo(14, -33);
      ctx.lineTo(19, -12);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.5); ctx.stroke();
      roundRect(ctx, -20, -16, 40, 7, 3, "#e8f5ee", 2);
    } else if (heroId === "tao_thao") {
      roundRect(ctx, -18, -28, 36, 16, 5, "#2b2042", 2.5);
      circle(ctx, 0, -20, 5, "#f4c542", 2);
    } else if (heroId === "luu_bi") {
      roundRect(ctx, -18, -27, 36, 15, 6, "#2e9e5b", 2.5);
      circle(ctx, 0, -21, 5, "#f4c542", 2);
      roundRect(ctx, -21, -23, 6, 4, 1, "#f4c542", 1.8);
      roundRect(ctx, 15, -23, 6, 4, 1, "#f4c542", 1.8);
    } else if (heroId === "trieu_van") {
      ctx.fillStyle = "#dce9f2";
      ctx.beginPath();
      ctx.arc(0, -12, 19, Math.PI, 0);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.4); ctx.stroke();
      // White plume on top
      ellipse(ctx, 0, -29, 5, 9, "#ffffff", 2);
    } else if (heroId === "truong_phi") {
      // Spiky wild hair + red headband
      ctx.fillStyle = "#1c1a19";
      ctx.beginPath();
      ctx.moveTo(-21, -8);
      ctx.lineTo(-24, -22); ctx.lineTo(-10, -28);
      ctx.lineTo(0, -20); ctx.lineTo(10, -29);
      ctx.lineTo(24, -20); ctx.lineTo(21, -8);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.4); ctx.stroke();
      roundRect(ctx, -21, -15, 42, 6, 2, "#d93b3b", 2);
    } else if (heroId === "tu_ma_y") {
      ctx.fillStyle = "#294678";
      ctx.beginPath();
      ctx.arc(0, -10, 22, Math.PI * 0.96, Math.PI * 0.04);
      ctx.lineTo(0, -34);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.4); ctx.stroke();
      circle(ctx, 0, -18, 4, "#9b5de5", 1.8);
    } else if (heroId === "hua_chu") {
      // Cute topknot + red cloth band
      circle(ctx, 0, -24, 7, "#2b201b", 2.2);
      roundRect(ctx, -20, -16, 40, 6, 2, "#e04f3e", 2);
    } else if (heroId === "ha_hau_don") {
      // Spiky hair
      ctx.fillStyle = "#26262e";
      ctx.beginPath();
      ctx.moveTo(-20, -8); ctx.lineTo(-18, -26); ctx.lineTo(-6, -21);
      ctx.lineTo(4, -30); ctx.lineTo(16, -22); ctx.lineTo(20, -8);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.3); ctx.stroke();
    } else if (heroId === "chu_du") {
      // Red stylish headband with golden gem
      ctx.fillStyle = "#2a2024";
      ctx.beginPath(); ctx.arc(0, -11, 20, Math.PI, 0); ctx.fill(); setOutline(ctx, 2.2); ctx.stroke();
      roundRect(ctx, -21, -16, 42, 7, 3, "#e04a2b", 2.2);
      circle(ctx, 0, -12.5, 4, "#ffe066", 1.8);
    } else if (heroId === "ton_quyen") {
      // Jade gold crown
      roundRect(ctx, -19, -24, 38, 12, 4, "#f4c542", 2.4);
      circle(ctx, 0, -18, 4.5, "#3ac977", 1.8);
    } else if (heroId === "cam_ninh") {
      // Pirate bandana + golden bell!
      ctx.fillStyle = "#e06d24";
      ctx.beginPath(); ctx.arc(0, -10, 21, Math.PI, 0); ctx.fill(); setOutline(ctx, 2.4); ctx.stroke();
      circle(ctx, 18, -14, 4.5, "#ffd43b", 2);
    } else if (heroId === "hoang_cai") {
      // Shiny bald old man head with glare + bandage!
      ellipse(ctx, -8, -12, 5, 2.5, "rgba(255,255,255,0.65)", 0, -0.4);
      roundRect(ctx, 5, -18, 12, 7, 2, "#fff5eb", 1.8);
      ctx.strokeStyle = "#d93b3b"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(9, -15); ctx.lineTo(13, -15); ctx.moveTo(11, -17); ctx.lineTo(11, -13); ctx.stroke();
    } else if (heroId === "dieu_thuyen") {
      // Bangs + golden flower hairpin
      ctx.fillStyle = "#2d1d26";
      ctx.beginPath(); ctx.arc(0, -10, 21, Math.PI, 0); ctx.fill(); setOutline(ctx, 2.2); ctx.stroke();
      circle(ctx, -9, -15, 4.5, "#ff7aa8", 1.8);
      circle(ctx, -9, -15, 2, "#ffe066", 0);
    } else if (heroId === "hoa_da") {
      roundRect(ctx, -16, -24, 32, 11, 5, "#6f42c1", 2.2);
      circle(ctx, 0, -19, 3.8, "#4cc970", 1.8);
    } else if (heroId === "dong_trac") {
      // Evil piggy tyrant gold crown
      ctx.fillStyle = "#e0b336";
      ctx.beginPath();
      ctx.moveTo(-16, -15); ctx.lineTo(-18, -28); ctx.lineTo(-7, -21);
      ctx.lineTo(0, -32); ctx.lineTo(7, -21); ctx.lineTo(18, -28); ctx.lineTo(16, -15);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.3); ctx.stroke();
    } else if (heroId === "vien_thieu") {
      // Over-the-top tall aristocratic golden crown
      roundRect(ctx, -14, -40, 28, 26, 4, "#f4c542", 2.4);
      roundRect(ctx, -20, -19, 40, 7, 2, "#7b3fa0", 2.2);
      circle(ctx, 0, -29, 5, "#e82c42", 1.8);
    }

    ctx.restore(); // end head

    // Hit flash comic burst (avoids source-atop rectangle bleed on shared canvas)
    if (o.hitFlash && o.hitFlash > 0 && !o.dead) {
      ctx.save();
      const a = Math.min(0.62, o.hitFlash * 0.65);
      ctx.fillStyle = "rgba(255, 255, 255, " + a + ")";
      ctx.beginPath();
      ctx.ellipse(0, -34, 28, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // --- Enemy & Boss renderer ---
  function drawEnemy(ctx, enemy, x, y, scale, opts) {
    const o = opts || {};
    const t = o.time || 0;
    const isBoss = !!enemy.isBoss;
    const s = (scale || 1) * (isBoss ? 1.28 : 1);

    // If boss mimics a famous fat hero, draw them with ominous boss aura!
    if (isBoss && enemy.heroLike) {
      ctx.save();
      ctx.translate(x, y);
      // Boss pulsing dark/gold ring
      ctx.fillStyle = "rgba(227, 38, 54, " + (0.2 + Math.sin(t * 6) * 0.08) + ")";
      ctx.beginPath();
      ctx.ellipse(0, 2, 34 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawHero(ctx, enemy.heroLike, x, y, s, {
        flip: true,
        time: t,
        phase: o.phase,
        attackAnim: o.attackAnim,
        lunge: o.lunge,
        hitFlash: o.hitFlash,
        dead: o.dead,
        walkAnim: o.walkAnim,
        noShadow: true
      });
      return;
    }

    const bob = o.dead ? 0 : Math.sin(t * 5.2 + (o.phase || 0)) * 2.2;
    const swing = o.attackAnim || 0;
    const bodyColor = enemy.color || "#e6b82e";

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-s, s); // Facing left toward player heroes

    // Shadow
    ctx.fillStyle = isBoss ? "rgba(180, 20, 30, 0.3)" : "rgba(43, 26, 18, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 2, isBoss ? 30 : 22, isBoss ? 9 : 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (o.dead) {
      ctx.translate(0, -14);
      ctx.rotate(-Math.PI * 0.5);
    }

    ctx.translate(0, bob);
    if (o.lunge) ctx.translate(o.lunge * 18, 0);

    // Feet
    ellipse(ctx, -9, -4, 7.5, 4.8, "#3b2820", 2.2);
    ellipse(ctx, 9, -4, 7.5, 4.8, "#3b2820", 2.2);

    // Chubby body
    ellipse(ctx, 0, -20, isBoss ? 25 : 21, isBoss ? 21 : 18, bodyColor, 2.7);
    roundRect(ctx, -18, -16, 36, 6, 2.5, "#3b2820", 2.0);
    circle(ctx, 2, -13, 3.8, isBoss ? "#ffd43b" : "#d9c282", 1.8);

    // Weapon
    drawWeapon(ctx, enemy.weapon || "hoe", bodyColor, "#ffe066", swing);
    circle(ctx, 18, -20, 5.8, "#f7c9a6", 2.1);

    // Head
    ctx.save();
    ctx.translate(0, -47);
    ellipse(ctx, 0, 0, 20.5, 19, "#f7c9a6", 2.7);
    drawBlush(ctx, 5);
    drawGoofyEyes(ctx, -2, o.dead ? "dead" : isBoss ? "angry" : "goofy");
    if (!o.dead) drawMouth(ctx, 8.5, isBoss ? "grin" : "buck");

    if (isBoss) {
      // Big Boss crown / spiky turban
      ctx.fillStyle = "#e0a91f";
      ctx.beginPath();
      ctx.moveTo(-19, -12); ctx.lineTo(-22, -30); ctx.lineTo(-8, -22);
      ctx.lineTo(0, -35); ctx.lineTo(8, -22); ctx.lineTo(22, -30); ctx.lineTo(19, -12);
      ctx.closePath();
      ctx.fill(); setOutline(ctx, 2.4); ctx.stroke();
      // Boss goatee
      ctx.fillStyle = "#2b1a12";
      ctx.beginPath(); ctx.moveTo(-6, 13); ctx.lineTo(0, 27); ctx.lineTo(6, 13); ctx.closePath(); ctx.fill();
    } else {
      // Classic Yellow Turban / Bandit bandana
      const bandColor = enemy.kind === "bandit" ? "#5a3d28" : enemy.kind === "brute" ? "#7a1f1f" : enemy.kind === "archer" ? "#3b662b" : enemy.kind === "caster" ? "#4e3375" : "#ffd43b";
      ctx.fillStyle = bandColor;
      ctx.beginPath(); ctx.arc(0, -10, 20.5, Math.PI, 0); ctx.fill(); setOutline(ctx, 2.4); ctx.stroke();
      roundRect(ctx, -21, -15, 42, 6, 2, bandColor, 2.0);
      // Silly floppy knot tails
      ctx.fillStyle = bandColor;
      ctx.beginPath(); ctx.moveTo(-18, -12); ctx.lineTo(-29, -4); ctx.lineTo(-25, 2); ctx.lineTo(-16, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    if (o.hitFlash && o.hitFlash > 0 && !o.dead) {
      ctx.save();
      const a = Math.min(0.62, o.hitFlash * 0.65);
      ctx.fillStyle = "rgba(255, 255, 255, " + a + ")";
      ctx.beginPath();
      ctx.ellipse(0, -34, 28, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // --- Arena Background Renderer ---
  function drawBackground(ctx, w, h, theme, time) {
    const t = time || 0;
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Big warm sun with comic rays
    const sunX = w * 0.5;
    const sunY = h * 0.24;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(t * 0.08);
    ctx.fillStyle = "rgba(255, 245, 190, 0.28)";
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-18, -w);
      ctx.lineTo(18, -w);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    circle(ctx, sunX, sunY, 32, "#fff3a1", 2.4);

    // Drifting puffy comic clouds
    for (let i = 0; i < 3; i++) {
      const cx = ((w + 140) * ((i * 0.37 + t * 0.015) % 1)) - 70;
      const cy = 40 + (i % 2) * 34;
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      setOutline(ctx, 2);
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 20, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far hills
    ctx.fillStyle = theme.hill1;
    setOutline(ctx, 2.4);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.58);
    ctx.quadraticCurveTo(w * 0.22, h * 0.36, w * 0.5, h * 0.52);
    ctx.quadraticCurveTo(w * 0.78, h * 0.34, w, h * 0.54);
    ctx.lineTo(w, h); ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Cute distant pagoda / watchtower silhouette
    const px = w * 0.76;
    const py = h * 0.45;
    ctx.fillStyle = "#5c3b28";
    roundRect(ctx, px - 14, py - 24, 28, 32, 2, "#d9c2a3", 2);
    ctx.fillStyle = "#b83a28";
    ctx.beginPath(); ctx.moveTo(px - 22, py - 20); ctx.lineTo(px, py - 38); ctx.lineTo(px + 22, py - 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px - 17, py - 34); ctx.lineTo(px, py - 48); ctx.lineTo(px + 17, py - 34); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Near hills
    ctx.fillStyle = theme.hill2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.62);
    ctx.quadraticCurveTo(w * 0.3, h * 0.48, w * 0.6, h * 0.6);
    ctx.quadraticCurveTo(w * 0.85, h * 0.5, w, h * 0.62);
    ctx.lineTo(w, h); ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Waving comic battle banners
    [w * 0.14, w * 0.88].forEach((bx, idx) => {
      const by = h * 0.57;
      roundRect(ctx, bx - 2, by - 46, 4, 52, 2, "#6e472b", 2);
      const wave = Math.sin(t * 4.5 + idx) * 4;
      ctx.fillStyle = idx === 0 ? theme.flag : "#c93838";
      ctx.beginPath();
      ctx.moveTo(bx + 2, by - 44);
      ctx.quadraticCurveTo(bx + 18, by - 46 + wave, bx + 28, by - 36 + wave);
      ctx.lineTo(bx + 22, by - 26 + wave * 0.5);
      ctx.lineTo(bx + 2, by - 24);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    });

    // Combat ground stage
    const groundY = h * 0.58;
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, groundY, w, h - groundY);
    setOutline(ctx, 3);
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    // Ground path shadow stripes & pebbles
    ctx.fillStyle = theme.groundDark;
    ctx.fillRect(0, h * 0.88, w, h * 0.12);
    for (let i = 0; i < 6; i++) {
      const rx = ((w * 0.17 * i) + 25) % w;
      const ry = groundY + 18 + (i % 3) * 24;
      ellipse(ctx, rx, ry, 8 + (i % 2) * 4, 3.5, "rgba(120, 82, 42, 0.22)", 0);
    }

    // Floating blossom petals / sparks
    ctx.fillStyle = theme.accent;
    for (let i = 0; i < 5; i++) {
      const fx = (w * ((i * 0.23 + t * 0.04) % 1));
      const fy = (h * 0.15 + ((i * 47 + t * 18) % (h * 0.52)));
      ellipse(ctx, fx, fy, 4, 2.5, theme.accent, 0, t * 2 + i);
    }
  }

  // --- Cached Portrait Snapshot for UI Cards ---
  function getHeroPortrait(heroId) {
    if (portraitCache[heroId]) return portraitCache[heroId];
    const cv = document.createElement("canvas");
    cv.width = 140;
    cv.height = 140;
    const c = cv.getContext("2d");
    const h = DATA.HERO_MAP[heroId] || DATA.HEROES[0];
    const f = DATA.FACTIONS[h.faction];
    // Soft radial comic card backdrop
    const g = c.createRadialGradient(70, 62, 10, 70, 70, 76);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, f.bg);
    c.fillStyle = g;
    c.fillRect(0, 0, 140, 140);

    drawHero(c, heroId, 68, 126, 1.32, { time: 0.4, noShadow: true });
    const url = cv.toDataURL("image/png");
    portraitCache[heroId] = url;
    return url;
  }

  // --- Crisp Inline SVG Icons ---
  function iconSVG(type, size) {
    const s = size || 20;
    const icons = {
      gold: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd43b" stroke="#2b1a12" stroke-width="2.2"/><rect x="9" y="9" width="6" height="6" rx="1" fill="#e09f1f" stroke="#2b1a12" stroke-width="1.6"/></svg>`,
      baozi: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M4 15c0-5 3.5-9 8-9s8 4 8 9c0 3-3 5-8 5s-8-2-8-5z" fill="#fff7e6" stroke="#2b1a12" stroke-width="2.2"/><path d="M9 8c1 1.5 2 2 3 2s2-.5 3-2" fill="none" stroke="#c9a87e" stroke-width="2" stroke-linecap="round"/><circle cx="9.5" cy="13.5" r="1" fill="#2b1a12"/><circle cx="14.5" cy="13.5" r="1" fill="#2b1a12"/></svg>`,
      jade: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><polygon points="12,2 21,9 17,21 7,21 3,9" fill="#3cd0b0" stroke="#2b1a12" stroke-width="2.2" stroke-linejoin="round"/><polygon points="12,5 17,9.5 12,17 7,9.5" fill="#9bf6e3"/></svg>`,
      ticket: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" fill="#ff6b6b" stroke="#2b1a12" stroke-width="2.2"/><rect x="6" y="8" width="12" height="8" rx="1.5" fill="#ffd43b" stroke="#2b1a12" stroke-width="1.4"/><circle cx="12" cy="12" r="2.2" fill="#e32636"/></svg>`,
      drum: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="8" fill="#d9383a" stroke="#2b1a12" stroke-width="2.2"/><ellipse cx="12" cy="11" rx="6.5" ry="5.5" fill="#fff1cc" stroke="#2b1a12" stroke-width="1.8"/><path d="M9 11l3-2 3 2-3 2z" fill="#d9383a"/></svg>`,
      sword: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 19l4-4M14 4l6 6-9 9-6-6z" fill="#e8f1f5" stroke="#2b1a12" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 13l4 4" stroke="#f4c542" stroke-width="2.6" stroke-linecap="round"/></svg>`,
      hero: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="5" fill="#ffddc2" stroke="#2b1a12" stroke-width="2.2"/><path d="M4 20c0-4.5 3.5-7.5 8-7.5s8 3 8 7.5z" fill="#2e9e5b" stroke="#2b1a12" stroke-width="2.2"/></svg>`,
      gacha: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M4 11h16c0 6-3 9-8 9s-8-3-8-9z" fill="#d94a2b" stroke="#2b1a12" stroke-width="2.2"/><ellipse cx="12" cy="11" rx="8" ry="3" fill="#ffd43b" stroke="#2b1a12" stroke-width="2"/><path d="M9 5c0 2 1 2 1 3M14 4c0 2 1 2 1 3" stroke="#ff9b3d" stroke-width="2" stroke-linecap="round"/></svg>`,
      tower: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M7 20V9h10v11z" fill="#f0d9b5" stroke="#2b1a12" stroke-width="2.2"/><path d="M4 10l8-6 8 6z" fill="#d94a2b" stroke="#2b1a12" stroke-width="2.2" stroke-linejoin="round"/><rect x="10" y="14" width="4" height="6" fill="#6e472b" stroke="#2b1a12" stroke-width="1.6"/></svg>`,
      bag: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M6 9h12l1.5 11h-15z" fill="#c98b3b" stroke="#2b1a12" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 9V6a3 3 0 016 0v3" fill="none" stroke="#2b1a12" stroke-width="2.2"/><circle cx="12" cy="14" r="2.2" fill="#ffd43b" stroke="#2b1a12" stroke-width="1.5"/></svg>`,
      chest: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="2.5" fill="#f07c19" stroke="#2b1a12" stroke-width="2.2"/><path d="M3 13h18" stroke="#2b1a12" stroke-width="2"/><rect x="10" y="11" width="4" height="5" rx="1" fill="#ffd43b" stroke="#2b1a12" stroke-width="1.6"/></svg>`,
      rice: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 20V5M12 9l-5-3M12 11l5-3M12 14l-5-2M12 16l5-2" stroke="#e8b923" stroke-width="3" stroke-linecap="round"/><path d="M12 20V5" stroke="#2b1a12" stroke-width="1.2"/></svg>`,
      peach: `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 20c-6-2-8-7-6-11 1.5-3 4.5-3 6-1 1.5-2 4.5-2 6 1 2 4 0 9-6 11z" fill="#ff7fa4" stroke="#2b1a12" stroke-width="2"/><path d="M12 8c1-3 3-4 5-3-1 2-3 3-5 3z" fill="#4cc970" stroke="#2b1a12" stroke-width="1.6"/></svg>`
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
