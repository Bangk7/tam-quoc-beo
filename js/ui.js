/* ============================================================
   Tam Quốc Béo - UI Controller & Modal Renderer (js/ui.js)
   Mobile-first 9:16 interface wired cleanly to window.TQB.GAME.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};
  const DATA = window.TQB.DATA;
  const ART = window.TQB.ART;
  const GAME = window.TQB.GAME;
  const AUDIO = window.TQB.AUDIO;

  let activeTab = "battle"; // battle | heroes | gacha | activities | bag
  let gachaSubTab = "hotpot"; // hotpot | chest
  let heroFilterFaction = "all";
  let selectedSlot = null; // 0..4 when assigning formation
  let selectedCropId = DATA.FARM_CROPS[0].id;
  let toastTimer = null;

  function $(id) { return document.getElementById(id); }

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function formatDuration(sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h} giờ ${m} phút`;
    if (m > 0) return `${m} phút ${s} giây`;
    return `${s} giây`;
  }

  // --- Top Resource Bar & Battle HUD ---
  function renderTopBar() {
    const st = GAME.getState();
    if (!st) return;
    $("res-gold").textContent = DATA.formatNumber(st.gold);
    $("res-baozi").textContent = DATA.formatNumber(st.baozi);
    $("res-jade").textContent = DATA.formatNumber(st.jade);
    $("res-tickets").textContent = DATA.formatNumber(st.tickets);

    // Total chest badge on gacha tab
    const totalChests = st.chests.reduce((a, b) => a + b, 0);
    const badge = $("nav-gacha-badge");
    if (badge) {
      badge.textContent = totalChests > 99 ? "99+" : totalChests;
      badge.style.display = totalChests > 0 ? "flex" : "none";
    }
    const readyPlots = st.farm.filter((p) => p.cropId && Date.now() >= p.readyAt).length;
    const actBadge = $("nav-act-badge");
    if (actBadge) {
      actBadge.textContent = readyPlots;
      actBadge.style.display = readyPlots > 0 ? "flex" : "none";
    }
  }

  function renderBattleHud() {
    const st = GAME.getState();
    if (!st) return;
    const mode = GAME.getBattleMode();
    const theme = mode === "tower" ? DATA.ARENA_THEMES[3] : DATA.getStageTheme(st.stage);
    const stageBadge = $("arena-stage-badge");
    if (mode === "tower") {
      stageBadge.textContent = `🏯 THÁP TƯỚC ĐÀI - TẦNG ${GAME.getActiveTowerFloor()}`;
      stageBadge.classList.add("tower-mode");
    } else {
      const isBoss = st.stage % 10 === 0;
      stageBadge.textContent = isBoss ? `👹 BOSS ẢI ${st.stage} · ${theme.name}` : `⚔️ Ải ${st.stage} · ${theme.name}`;
      stageBadge.classList.toggle("tower-mode", isBoss);
    }

    $("arena-power").textContent = `Lực chiến: ${DATA.formatNumber(GAME.getTotalPower())}`;
    $("btn-speed").textContent = `x${st.speed}`;
    $("btn-autoboss").textContent = st.autoBoss ? "Tự Boss: BẬT" : "Tự Boss: TẮT";
    $("btn-autoboss").classList.toggle("active", st.autoBoss);

    // Aura chip
    const aura = DATA.getTeamAura(st.lineup);
    const auraEl = $("battle-aura-badge");
    if (auraEl) {
      auraEl.textContent = aura.faction ? `🔥 Buff ${aura.label}` : "👥 Xếp 3 cùng phe kích Buff";
      auraEl.style.background = aura.faction ? DATA.FACTIONS[aura.faction].bg : "#fff5dc";
      auraEl.style.color = aura.faction ? DATA.FACTIONS[aura.faction].border : "#6b4f35";
    }

    // Quick chest strip on battle panel
    const quick = $("battle-quick-chests");
    if (quick) {
      quick.innerHTML = DATA.CHEST_TIERS.map((tier, idx) => {
        const cnt = st.chests[idx] || 0;
        return `<button class="mini-chest-btn ${cnt > 0 ? "has" : ""}" style="border-color:${tier.border};background:${cnt > 0 ? tier.bg : "#efe5ce"}" data-quick-chest="${idx}">
          <span class="chest-dot" style="background:${tier.color}"></span>
          <span>${tier.short}</span>
          <b>${cnt}</b>
        </button>`;
      }).join("");
      quick.querySelectorAll("[data-quick-chest]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.quickChest);
          if ((st.chests[idx] || 0) > 0) GAME.openChest(idx, st.chests[idx] >= 10 ? 10 : 1);
          else showToast(`Chưa có ${DATA.CHEST_TIERS[idx].name}! Vượt ải để nhận nhé!`);
        });
      });
    }

    // Mini lineup strip below drum
    const strip = $("battle-team-strip");
    if (strip) {
      strip.innerHTML = st.lineup.map((hid) => {
        if (!hid || !st.heroes[hid]) return `<div class="mini-hero empty">Trống</div>`;
        const h = DATA.HERO_MAP[hid];
        const o = st.heroes[hid];
        const r = DATA.RARITIES[h.rarity];
        return `<button class="mini-hero" style="border-color:${r.border};background:${r.bg}" data-inspect-hero="${hid}">
          <img src="${ART.getHeroPortrait(hid)}" alt="${h.name}" />
          <span class="mini-lv">Lv.${o.level}</span>
        </button>`;
      }).join("");
      strip.querySelectorAll("[data-inspect-hero]").forEach((btn) => {
        btn.addEventListener("click", () => openHeroDetail(btn.dataset.inspectHero));
      });
    }
  }

  // --- Heroes Tab ---
  function renderHeroesTab() {
    const st = GAME.getState();
    const panel = $("panel-heroes");
    if (!panel) return;
    const aura = DATA.getTeamAura(st.lineup);

    const factionTabs = [
      { id: "all", label: "Tất cả" },
      { id: "thuc", label: "Thục" },
      { id: "nguy", label: "Ngụy" },
      { id: "ngo", label: "Ngô" },
      { id: "quan", label: "Quần" }
    ];

    const list = DATA.HEROES.filter((h) => heroFilterFaction === "all" || h.faction === heroFilterFaction)
      .sort((a, b) => {
        const oa = !!st.heroes[a.id], ob = !!st.heroes[b.id];
        if (oa !== ob) return ob - oa;
        if (b.rarity !== a.rarity) return b.rarity - a.rarity;
        return (st.heroes[b.id]?.level || 0) - (st.heroes[a.id]?.level || 0);
      });

    panel.innerHTML = `
      <div class="section-card formation-card">
        <div class="card-head">
          <h3>🛡️ Đội Hình Ra Trận (5 Slot)</h3>
          <button id="btn-auto-lineup" class="chip-btn primary">⚡ Xếp mạnh nhất</button>
        </div>
        <div class="aura-line" style="background:${aura.faction ? DATA.FACTIONS[aura.faction].bg : "#f5ebd4"};color:${aura.faction ? DATA.FACTIONS[aura.faction].border : "#6b4f35"}">
          ${aura.label}
        </div>
        <div class="formation-grid">
          ${st.lineup.map((hid, idx) => {
            const label = idx < 2 ? "Trước" : "Sau";
            const isSel = selectedSlot === idx;
            if (!hid || !st.heroes[hid]) {
              return `<button class="slot-box empty ${isSel ? "selected" : ""}" data-slot="${idx}"><span>${label} ${idx + 1}</span></button>`;
            }
            const h = DATA.HERO_MAP[hid];
            const o = st.heroes[hid];
            const r = DATA.RARITIES[h.rarity];
            return `<button class="slot-box ${isSel ? "selected" : ""}" style="border-color:${r.border};background:${r.bg}" data-slot="${idx}">
              <img src="${ART.getHeroPortrait(hid)}" alt="${h.name}" />
              <span class="slot-tag">${label}</span>
              <span class="slot-lv">Lv.${o.level}</span>
            </button>`;
          }).join("")}
        </div>
        ${selectedSlot !== null ? `<div class="slot-hint">Đang chọn Ô ${selectedSlot + 1} — hãy bấm vào 1 tướng bên dưới để xếp vào đội hình!</div>` : ""}
      </div>

      <div class="filter-row">
        ${factionTabs.map((t) => `<button class="filter-btn ${heroFilterFaction === t.id ? "active" : ""}" data-filter="${t.id}">${t.label}</button>`).join("")}
      </div>

      <div class="hero-grid">
        ${list.map((h) => {
          const o = st.heroes[h.id];
          const r = DATA.RARITIES[h.rarity];
          const f = DATA.FACTIONS[h.faction];
          const role = DATA.ROLES[h.role];
          const roleIco = h.role === "tank" ? "🛡" : h.role === "dps" ? "⚔" : h.role === "mage" ? "✦" : "✚";
          const inTeam = st.lineup.includes(h.id);
          const shards = o ? (o.shards || 0) : 0;
          const req = o ? DATA.getStarUpCost(o.stars) : null;
          const canStar = o && req && shards >= req;
          return `<div class="hero-card rarity-${r.id} ${o ? "" : "locked"} ${inTeam ? "in-team" : ""}" data-hero-card="${h.id}">
            <span class="corner-rivet tl"></span><span class="corner-rivet tr"></span>
            <div class="hc-top" style="background:${r.bg}">
              <img src="${ART.getHeroPortrait(h.id)}" alt="${h.name}" />
              <span class="hc-seal" style="background:${f.color}" title="${f.name}">${f.seal}</span>
              <span class="hc-role-badge" style="background:${role.color}" title="${role.name}">${roleIco} ${role.short}</span>
              ${inTeam ? `<span class="hc-deployed">Ra trận</span>` : ""}
              ${canStar ? `<span class="hc-dot">★!</span>` : ""}
            </div>
            <div class="hc-body">
              <div class="hc-name">${h.name}</div>
              ${o ? `
                <div class="hc-meta">
                  <span class="hc-stars">${"★".repeat(Math.min(5, o.stars))}${o.stars > 5 ? `+${o.stars - 5}` : ""}</span>
                  <span class="hc-lv">Lv.${o.level}</span>
                </div>
                <div class="hc-shard">Mảnh: ${shards}${req ? "/" + req : " (MAX)"}</div>
              ` : `<div class="hc-lock-txt">${r.label} · Chưa sở hữu</div>`}
            </div>
          </div>`;
        }).join("")}
      </div>
    `;

    $("btn-auto-lineup").addEventListener("click", () => GAME.autoBestLineup());
    panel.querySelectorAll("[data-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.slot);
        selectedSlot = selectedSlot === idx ? null : idx;
        AUDIO.playClick();
        renderHeroesTab();
      });
    });
    panel.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        heroFilterFaction = btn.dataset.filter;
        AUDIO.playClick();
        renderHeroesTab();
      });
    });
    panel.querySelectorAll("[data-hero-card]").forEach((card) => {
      card.addEventListener("click", () => {
        const hid = card.dataset.heroCard;
        if (selectedSlot !== null && st.heroes[hid]) {
          GAME.setLineupSlot(selectedSlot, hid);
          selectedSlot = null;
          renderHeroesTab();
        } else {
          openHeroDetail(hid);
        }
      });
    });
  }

  // --- Hero Detail Modal ---
  function openHeroDetail(heroId) {
    const st = GAME.getState();
    const h = DATA.HERO_MAP[heroId];
    if (!h) return;
    const o = st.heroes[heroId];
    const r = DATA.RARITIES[h.rarity];
    const f = DATA.FACTIONS[h.faction];
    const role = DATA.ROLES[h.role];
    const lv = o ? o.level : 1;
    const stars = o ? o.stars : 1;
    const stats = DATA.getHeroStats(heroId, lv, stars);
    const cost = DATA.getLevelUpCost(lv);
    const req = o ? DATA.getStarUpCost(o.stars) : null;
    const inTeam = st.lineup.includes(heroId);

    const modal = $("modal-content");
    modal.innerHTML = `
      <div class="modal-head" style="background:${r.bg};border-color:${r.border}">
        <div>
          <span class="pill" style="background:${r.color}">${r.name} · ${r.label}</span>
          <span class="pill" style="background:${f.color}">${f.name}</span>
          <span class="pill" style="background:${role.color}">${role.name}</span>
          <h2>${h.name}</h2>
          <div class="hero-subtitle">${h.title}</div>
        </div>
        <button class="close-btn" id="modal-close">✕</button>
      </div>
      <div class="modal-hero-body">
        <div class="mh-portrait" style="border-color:${r.border};background:${r.bg}">
          <img src="${ART.getHeroPortrait(heroId)}" alt="${h.name}" />
        </div>
        <div class="mh-stats">
          <div><b>Cấp độ:</b> Lv.${lv} &nbsp; <b>Sao:</b> <span style="color:#e69b00">${"★".repeat(Math.min(5, stars))}${stars > 5 ? `+${stars - 5}` : ""}</span></div>
          <div>❤️ HP: <b>${DATA.formatNumber(stats.maxHp)}</b></div>
          <div>⚔️ Công: <b>${DATA.formatNumber(stats.atk)}</b></div>
          <div>🛡️ Thủ: <b>${DATA.formatNumber(stats.def)}</b></div>
          <div>💨 Tốc đánh: <b>${stats.atkSpeed.toFixed(2)}</b></div>
          <div class="mh-quote">“${h.quote}”</div>
        </div>
      </div>
      <div class="ult-box">
        <div class="ult-title">⚡ Tuyệt Kỹ Nộ: ${h.ultName}</div>
        <p>${h.ultDesc}</p>
      </div>
      ${o ? `
        <div class="mh-cost">Nâng cấp kế: ${ART.iconSVG("gold", 15)} <b>${DATA.formatNumber(cost.gold)}</b> &nbsp; ${ART.iconSVG("baozi", 15)} <b>${DATA.formatNumber(cost.baozi)}</b></div>
        <div class="btn-row">
          <button class="game-btn green" id="hd-lv1">Nâng x1</button>
          <button class="game-btn blue" id="hd-lv10">Nâng x10</button>
          <button class="game-btn gold" id="hd-lvmax">MAX</button>
        </div>
        <div class="btn-row" style="margin-top:8px">
          <button class="game-btn purple" id="hd-star" ${!req || (o.shards || 0) < req ? "disabled" : ""}>
            ★ Tăng Sao (${o.shards || 0}/${req || "MAX"})
          </button>
          <button class="game-btn ${inTeam ? "gray" : "orange"}" id="hd-deploy">
            ${inTeam ? "Đã trong đội" : "Đưa vào đội"}
          </button>
        </div>
      ` : `<div class="mh-locked-note">Hãy mở <b>Nồi Lẩu Chiêu Mộ</b> để rước tướng bựa này về đội nhé!</div>`}
    `;
    $("modal-overlay").classList.add("open");
    $("modal-close").addEventListener("click", closeModal);
    if (o) {
      $("hd-lv1").addEventListener("click", () => { if (GAME.levelUpHero(heroId, "x1")) openHeroDetail(heroId); });
      $("hd-lv10").addEventListener("click", () => { if (GAME.levelUpHero(heroId, "x10")) openHeroDetail(heroId); });
      $("hd-lvmax").addEventListener("click", () => { if (GAME.levelUpHero(heroId, "max")) openHeroDetail(heroId); });
      $("hd-star").addEventListener("click", () => { if (GAME.starUpHero(heroId)) openHeroDetail(heroId); });
      $("hd-deploy").addEventListener("click", () => {
        if (!inTeam) {
          const emptyIdx = st.lineup.indexOf(null);
          GAME.setLineupSlot(emptyIdx !== -1 ? emptyIdx : 4, heroId);
          openHeroDetail(heroId);
        }
      });
    }
  }

  function closeModal() {
    $("modal-overlay").classList.remove("open");
  }

  // --- Gacha & 5-Tier Chest Tab ---
  function renderGachaTab() {
    const st = GAME.getState();
    const panel = $("panel-gacha");
    if (!panel) return;
    const cfg = DATA.GACHA_CONFIG;

    panel.innerHTML = `
      <div class="subtab-row">
        <button class="subtab-btn ${gachaSubTab === "hotpot" ? "active" : ""}" id="gt-hotpot">🍲 Nồi Lẩu Tướng</button>
        <button class="subtab-btn ${gachaSubTab === "chest" ? "active" : ""}" id="gt-chest">🎁 Rương Báu (${st.chests.reduce((a, b) => a + b, 0)})</button>
      </div>
      ${gachaSubTab === "hotpot" ? `
        <div class="section-card gacha-stage">
          <div class="hotpot-altar" id="hotpot-anim">
            <div class="pot-aura"></div>
            <div class="pot-steam-wrap">
              <span class="steam s1"></span>
              <span class="steam s2"></span>
              <span class="steam s3"></span>
            </div>
            <div class="pot-icon">${ART.iconSVG("gacha", 104)}</div>
            <div class="pot-label">✦ Nồi Lẩu Tam Quốc ✦</div>
          </div>
          <div class="pity-bars">
            <div class="pity-item">
              <span>Bảo hiểm <b>Cam+</b> (Truyền kỳ): ${st.pityCam}/${cfg.pityCam}</span>
              <div class="bar-bg"><div class="bar-fill orange" style="width:${Math.min(100, (st.pityCam / cfg.pityCam) * 100)}%"></div></div>
            </div>
            <div class="pity-item">
              <span>Bảo hiểm <b>Đỏ</b> (Thần tướng): ${st.pityDo}/${cfg.pityDo}</span>
              <div class="bar-bg"><div class="bar-fill red" style="width:${Math.min(100, (st.pityDo / cfg.pityDo) * 100)}%"></div></div>
            </div>
          </div>
          <div class="rate-chips">
            ${DATA.RARITIES.map((r, i) => `<span class="rate-chip" style="background:${r.bg};border-color:${r.border};color:${r.border}">${r.name} ${(cfg.rates[i] * 100).toFixed(1)}%</span>`).join("")}
          </div>
          <div class="btn-row">
            <button class="game-btn blue" id="btn-pull-1t">${ART.iconSVG("ticket", 16)} Rút x1 (1 Vé)</button>
            <button class="game-btn orange" id="btn-pull-10t">${ART.iconSVG("ticket", 16)} Rút x10 (10 Vé)</button>
          </div>
          <div class="btn-row" style="margin-top:8px">
            <button class="game-btn green" id="btn-pull-1j">${ART.iconSVG("jade", 16)} Rút x1 (${cfg.jadeCostPerPull} Ngọc)</button>
            <button class="game-btn red" id="btn-pull-10j">${ART.iconSVG("jade", 16)} Rút x10 (${cfg.jadeCostPerPull * 10} Ngọc)</button>
          </div>
          <div class="gacha-foot">Tổng lượt đã quẩy: <b>${st.totalPulls}</b> · Trùng tướng tự chuyển thành Mảnh!</div>
        </div>
      ` : `
        <div class="chest-list">
          ${DATA.CHEST_TIERS.map((tier, idx) => {
            const cnt = st.chests[idx] || 0;
            return `<div class="chest-card" style="border-color:${tier.border};background:${tier.bg}">
              <div class="chest-card-left">
                <div class="chest-badge" style="background:${tier.color}">${ART.iconSVG("chest", 32)}</div>
                <div>
                  <h4 style="color:${tier.border}">${tier.name}</h4>
                  <div class="chest-desc">Vàng ${tier.gold[0]}-${tier.gold[1]} · Bánh ${tier.baozi[0]}-${tier.baozi[1]} · Ngọc ${tier.jade[0]}-${tier.jade[1]}</div>
                  <div class="chest-desc">Tỷ lệ mảnh tướng: <b>${Math.round(tier.shardChance * 100)}%</b></div>
                </div>
              </div>
              <div class="chest-actions">
                <div class="chest-count">x<b>${cnt}</b></div>
                <button class="chip-btn primary" data-open-chest="${idx}" data-amt="1" ${cnt < 1 ? "disabled" : ""}>Mở 1</button>
                <button class="chip-btn gold" data-open-chest="${idx}" data-amt="10" ${cnt < 2 ? "disabled" : ""}>Mở x${Math.min(10, Math.max(1, cnt))}</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      `}
    `;

    $("gt-hotpot").addEventListener("click", () => { gachaSubTab = "hotpot"; AUDIO.playClick(); renderGachaTab(); });
    $("gt-chest").addEventListener("click", () => { gachaSubTab = "chest"; AUDIO.playClick(); renderGachaTab(); });

    if (gachaSubTab === "hotpot") {
      const doPull = (n, jade) => {
        const pot = $("hotpot-anim");
        if (pot) { pot.classList.remove("shake-pop"); void pot.offsetWidth; pot.classList.add("shake-pop"); }
        setTimeout(() => GAME.pullGacha(n, jade), 140);
      };
      $("btn-pull-1t").addEventListener("click", () => doPull(1, false));
      $("btn-pull-10t").addEventListener("click", () => doPull(10, false));
      $("btn-pull-1j").addEventListener("click", () => doPull(1, true));
      $("btn-pull-10j").addEventListener("click", () => doPull(10, true));
    } else {
      panel.querySelectorAll("[data-open-chest]").forEach((btn) => {
        btn.addEventListener("click", () => GAME.openChest(Number(btn.dataset.openChest), Number(btn.dataset.amt)));
      });
    }
  }

  function openGachaResultModal(results, bestRarity) {
    const rBest = DATA.RARITIES[bestRarity];
    const modal = $("modal-content");
    modal.innerHTML = `
      <div class="modal-head" style="background:${rBest.bg};border-color:${rBest.border}">
        <div>
          <h2>🎉 Kết Quả Nồi Lẩu (${results.length} lượt)</h2>
          <div class="hero-subtitle">Cao nhất: <b style="color:${rBest.color}">${rBest.name} - ${rBest.label}</b></div>
        </div>
        <button class="close-btn" id="modal-close">✕</button>
      </div>
      <div class="gacha-result-grid">
        ${results.map((item, idx) => {
          const h = DATA.HERO_MAP[item.heroId];
          const r = DATA.RARITIES[item.rarity];
          return `<div class="gr-card rarity-${r.id} flip-reveal" style="animation-delay:${idx * 65}ms;background:${r.bg}">
            <img src="${ART.getHeroPortrait(item.heroId)}" alt="${h.name}" />
            <div class="gr-name">${h.name}</div>
            <div class="gr-tag" style="background:${item.isNew ? "#d61c2b" : "#5c6773"}">${item.isNew ? "MỚI!" : `+${item.shards} mảnh`}</div>
          </div>`;
        }).join("")}
      </div>
      <button class="game-btn orange full" id="modal-ok">Nhận &amp; Tiếp tục Quẩy!</button>
    `;
    $("modal-overlay").classList.add("open");
    $("modal-close").addEventListener("click", closeModal);
    $("modal-ok").addEventListener("click", closeModal);
  }

  function openChestResultModal(reward) {
    const tier = DATA.CHEST_TIERS[reward.tierIdx];
    const shardEntries = Object.entries(reward.shards);
    const modal = $("modal-content");
    modal.innerHTML = `
      <div class="modal-head" style="background:${tier.bg};border-color:${tier.border}">
        <div>
          <h2>🎁 Mở ${reward.count} ${tier.name}</h2>
          <div class="hero-subtitle">Nổ pháo giấy rực rỡ!</div>
        </div>
        <button class="close-btn" id="modal-close">✕</button>
      </div>
      <div class="reward-pills">
        <div class="rp-item">${ART.iconSVG("gold", 22)} +${DATA.formatNumber(reward.gold)} Vàng</div>
        <div class="rp-item">${ART.iconSVG("baozi", 22)} +${DATA.formatNumber(reward.baozi)} Bánh Bao</div>
        <div class="rp-item">${ART.iconSVG("jade", 22)} +${DATA.formatNumber(reward.jade)} Ngọc</div>
        ${reward.tickets > 0 ? `<div class="rp-item">${ART.iconSVG("ticket", 22)} +${reward.tickets} Lệnh Bài</div>` : ""}
      </div>
      ${shardEntries.length > 0 ? `
        <div class="shard-reward-box">
          <h4>Mảnh tướng rơi ra:</h4>
          <div class="gacha-result-grid small">
            ${shardEntries.map(([hid, amt]) => {
              const h = DATA.HERO_MAP[hid];
              const r = DATA.RARITIES[h.rarity];
              return `<div class="gr-card" style="border-color:${r.border};background:${r.bg}">
                <img src="${ART.getHeroPortrait(hid)}" alt="${h.name}" />
                <div class="gr-name">${h.name}</div>
                <div class="gr-tag" style="background:${r.color}">+${amt} mảnh</div>
              </div>`;
            }).join("")}
          </div>
        </div>
      ` : ""}
      <button class="game-btn gold full" id="modal-ok">Tuyệt Vời!</button>
    `;
    $("modal-overlay").classList.add("open");
    $("modal-close").addEventListener("click", closeModal);
    $("modal-ok").addEventListener("click", closeModal);
  }

  // --- Activities Tab (Tháp Tước Đài + Vườn Đào Kết Nghĩa) ---
  function renderActivitiesTab() {
    const st = GAME.getState();
    const panel = $("panel-activities");
    if (!panel) return;
    const now = Date.now();
    const estBaozi = Math.round(220 * Math.pow(1.16, st.towerFloor - 1));
    const estJade = 25 + st.towerFloor * 5;

    panel.innerHTML = `
      <div class="section-card tower-card">
        <div class="tower-head">
          <div>${ART.iconSVG("tower", 46)}</div>
          <div style="flex:1">
            <h3>🏯 Tháp Tước Đài (Leo Tháp Vô Tận)</h3>
            <p>Tầng hiện tại: <b>Tầng ${st.towerFloor}</b> ${st.towerFloor % 5 === 0 ? "· <span style='color:#d9383a'>Tầng Boss!</span>" : ""}</p>
            <p class="small-txt">Thưởng: +${DATA.formatNumber(estBaozi)} Bánh Bao, +${estJade} Ngọc, +${st.towerFloor % 5 === 0 ? 5 : 1} Vé</p>
          </div>
        </div>
        <button class="game-btn red full" id="btn-climb-tower">⚔️ Khiêu Chiến Tầng ${st.towerFloor} Ngay!</button>
      </div>

      <div class="section-card farm-card">
        <div class="card-head">
          <h3>🍑 Vườn Đào Kết Nghĩa</h3>
          <button class="chip-btn primary" id="btn-harvest-all">Thu hoạch hết</button>
        </div>
        <div class="seed-row">
          ${DATA.FARM_CROPS.map((c) => `
            <button class="seed-btn ${selectedCropId === c.id ? "active" : ""}" data-seed="${c.id}">
              ${ART.iconSVG(c.icon, 20)}
              <span>${c.name}</span>
              <small>${c.seedCost > 0 ? c.seedCost + " Vàng" : "Miễn phí"}</small>
            </button>
          `).join("")}
        </div>
        <div class="farm-grid">
          ${st.farm.map((plot, idx) => {
            if (!plot.cropId) {
              return `<button class="farm-plot empty" data-plot="${idx}">
                <div class="plot-soil">🌱</div>
                <span>Trống (Trồng)</span>
              </button>`;
            }
            const crop = DATA.FARM_CROPS.find((c) => c.id === plot.cropId);
            const leftSec = Math.max(0, Math.ceil((plot.readyAt - now) / 1000));
            const ready = leftSec <= 0;
            return `<button class="farm-plot ${ready ? "ready" : "growing"}" data-plot="${idx}">
              <div class="plot-soil">${ART.iconSVG(crop.icon, 32)}</div>
              <b>${crop.name}</b>
              <span class="plot-timer">${ready ? "✅ Chín! Bấm nhận" : `⏳ ${leftSec}s (bấm tưới)`}</span>
            </button>`;
          }).join("")}
        </div>
      </div>
    `;

    $("btn-climb-tower").addEventListener("click", () => {
      GAME.startTowerBattle();
      switchTab("battle");
    });
    $("btn-harvest-all").addEventListener("click", () => GAME.harvestAllFarm());
    panel.querySelectorAll("[data-seed]").forEach((btn) => {
      btn.addEventListener("click", () => { selectedCropId = btn.dataset.seed; AUDIO.playClick(); renderActivitiesTab(); });
    });
    panel.querySelectorAll("[data-plot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.plot);
        if (st.farm[idx].cropId) GAME.harvestPlot(idx);
        else GAME.plantCrop(idx, selectedCropId);
      });
    });
  }

  function updateFarmTimers() {
    const st = GAME.getState();
    if (!st) return;
    const now = Date.now();
    st.farm.forEach((plot, idx) => {
      if (!plot.cropId) return;
      const btn = document.querySelector(`[data-plot="${idx}"]`);
      if (!btn) return;
      const leftSec = Math.max(0, Math.ceil((plot.readyAt - now) / 1000));
      const ready = leftSec <= 0;
      btn.classList.toggle("ready", ready);
      btn.classList.toggle("growing", !ready);
      const timerEl = btn.querySelector(".plot-timer");
      if (timerEl) timerEl.textContent = ready ? "✅ Chín! Bấm nhận" : `⏳ ${leftSec}s (bấm tưới)`;
    });
  }

  // --- Bag & Settings Tab ---
  function renderBagTab() {
    const st = GAME.getState();
    const panel = $("panel-bag");
    if (!panel) return;
    const shardList = Object.entries(st.heroes).filter(([, o]) => (o.shards || 0) > 0);

    panel.innerHTML = `
      <div class="section-card">
        <h3>🎒 Túi Tài Nguyên</h3>
        <div class="bag-grid">
          <div class="bag-item">${ART.iconSVG("gold", 24)}<div><b>${DATA.formatNumber(st.gold)}</b><span>Vàng</span></div></div>
          <div class="bag-item">${ART.iconSVG("baozi", 24)}<div><b>${DATA.formatNumber(st.baozi)}</b><span>Bánh Bao</span></div></div>
          <div class="bag-item">${ART.iconSVG("jade", 24)}<div><b>${DATA.formatNumber(st.jade)}</b><span>Kỳ Môn Ngọc</span></div></div>
          <div class="bag-item">${ART.iconSVG("ticket", 24)}<div><b>${DATA.formatNumber(st.tickets)}</b><span>Lệnh Bài</span></div></div>
        </div>
        ${shardList.length > 0 ? `
          <h4 class="sub-h4">Mảnh Tướng đang giữ:</h4>
          <div class="shard-chips">
            ${shardList.map(([hid, o]) => `<button class="shard-chip" data-inspect="${hid}">${DATA.HERO_MAP[hid].name}: <b>${o.shards}</b></button>`).join("")}
          </div>
        ` : `<p class="small-txt" style="margin-top:8px">Chưa có mảnh tướng dư. Hãy quay Nồi Lẩu hoặc mở Rương nhé!</p>`}
      </div>

      <div class="section-card">
        <h3>🎁 Nhập Giftcode Giả Lập</h3>
        <div class="code-row">
          <input id="giftcode-input" type="text" placeholder="Mã: TAMQUOCBEO" maxlength="20" />
          <button class="game-btn orange" id="btn-redeem-code">Nhận Quà</button>
        </div>
        <div class="code-hints">
          ${Object.keys(DATA.GIFTCODES).map((c) => `
            <button class="code-tag ${st.redeemedCodes[c] ? "used" : ""}" data-code="${c}">${c}${st.redeemedCodes[c] ? " ✓" : ""}</button>
          `).join("")}
        </div>
      </div>

      <div class="section-card">
        <h3>⚙️ Cài Đặt & Lưu Trữ</h3>
        <div class="setting-row">
          <span>🔊 Âm thanh hiệu ứng (Web Audio)</span>
          <button class="chip-btn ${st.soundOn ? "primary" : ""}" id="btn-sound-toggle">${st.soundOn ? "BẬT" : "TẮT"}</button>
        </div>
        <div class="setting-row">
          <span>📊 Thống kê vui</span>
          <span class="small-txt">Gõ trống: <b>${st.totalDrumTaps}</b> · Đã quẩy: <b>${st.totalPulls}</b></span>
        </div>
        <div class="btn-row" style="margin-top:10px">
          <button class="game-btn blue" id="btn-save-now">💾 Lưu Tiến Độ</button>
          <button class="game-btn red" id="btn-reset-save">🗑️ Reset Data</button>
        </div>
      </div>
    `;

    panel.querySelectorAll("[data-inspect]").forEach((b) => b.addEventListener("click", () => openHeroDetail(b.dataset.inspect)));
    panel.querySelectorAll("[data-code]").forEach((b) => b.addEventListener("click", () => {
      $("giftcode-input").value = b.dataset.code;
    }));
    $("btn-redeem-code").addEventListener("click", () => {
      if (GAME.redeemCode($("giftcode-input").value)) $("giftcode-input").value = "";
    });
    $("btn-sound-toggle").addEventListener("click", () => GAME.toggleSound());
    $("btn-save-now").addEventListener("click", () => { GAME.saveState(); showToast("Đã lưu tiến độ vào trình duyệt!"); });
    $("btn-reset-save").addEventListener("click", openResetConfirmModal);
  }

  function openResetConfirmModal() {
    const modal = $("modal-content");
    modal.innerHTML = `
      <div class="modal-head" style="background:#ffd9dc;border-color:#91121d">
        <h2>⚠️ Xác Nhận Reset Dữ Liệu</h2>
        <button class="close-btn" id="modal-close">✕</button>
      </div>
      <p style="margin:12px 0;font-size:14px;line-height:1.5">Toàn bộ tướng, cấp độ, tài nguyên, rương và ải đã vượt sẽ bị xóa sạch để chơi lại từ đầu. Bạn chắc chứ?</p>
      <div class="btn-row">
        <button class="game-btn gray" id="rst-cancel">Hủy bỏ</button>
        <button class="game-btn red" id="rst-confirm">Xóa sạch & Chơi lại</button>
      </div>
    `;
    $("modal-overlay").classList.add("open");
    $("modal-close").addEventListener("click", closeModal);
    $("rst-cancel").addEventListener("click", closeModal);
    $("rst-confirm").addEventListener("click", () => { GAME.resetAllData(); closeModal(); });
  }

  function openOfflineModal(reward) {
    const modal = $("modal-content");
    const chestCount = reward.chests.reduce((a, b) => a + b, 0);
    modal.innerHTML = `
      <div class="modal-head" style="background:#ffecd4;border-color:#a84f05">
        <div>
          <h2>😴 Thu Hoạch Chiến Lợi Phẩm Offline</h2>
          <div class="hero-subtitle">Bạn đã treo máy: <b>${formatDuration(reward.durationSec)}</b> (tối đa 12h)</div>
        </div>
      </div>
      <div class="reward-pills">
        <div class="rp-item">${ART.iconSVG("gold", 22)} +${DATA.formatNumber(reward.gold)} Vàng</div>
        <div class="rp-item">${ART.iconSVG("baozi", 22)} +${DATA.formatNumber(reward.baozi)} Bánh Bao</div>
        ${reward.jade > 0 ? `<div class="rp-item">${ART.iconSVG("jade", 22)} +${reward.jade} Ngọc</div>` : ""}
        ${reward.tickets > 0 ? `<div class="rp-item">${ART.iconSVG("ticket", 22)} +${reward.tickets} Lệnh Bài</div>` : ""}
        ${chestCount > 0 ? `<div class="rp-item">${ART.iconSVG("chest", 22)} +${chestCount} Rương Báu</div>` : ""}
      </div>
      <button class="game-btn gold full" id="btn-claim-offline">Nhận Thưởng Ngay!</button>
    `;
    $("modal-overlay").classList.add("open");
    $("btn-claim-offline").addEventListener("click", () => { GAME.claimOfflineRewards(); closeModal(); });
  }

  // --- Navigation Tabs ---
  function switchTab(tab) {
    activeTab = tab;
    AUDIO.unlock();
    AUDIO.playClick();
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${tab}`));
    // Show full battle controls on battle tab; keep compact arena on top
    $("app-shell").dataset.tab = tab;
    const area = document.querySelector(".content-area");
    if (area) area.scrollTop = 0;
    renderCurrentTab();
  }

  function renderCurrentTab() {
    renderTopBar();
    renderBattleHud();
    if (activeTab === "heroes") renderHeroesTab();
    else if (activeTab === "gacha") renderGachaTab();
    else if (activeTab === "activities") renderActivitiesTab();
    else if (activeTab === "bag") renderBagTab();
  }

  // --- Boot ---
  function boot() {
    // Inject SVG icons into static chrome
    $("ico-gold").innerHTML = ART.iconSVG("gold", 20);
    $("ico-baozi").innerHTML = ART.iconSVG("baozi", 20);
    $("ico-jade").innerHTML = ART.iconSVG("jade", 20);
    $("ico-tickets").innerHTML = ART.iconSVG("ticket", 20);
    $("drum-icon-wrap").innerHTML = ART.iconSVG("drum", 46);
    $("nav-ico-battle").innerHTML = ART.iconSVG("sword", 22);
    $("nav-ico-heroes").innerHTML = ART.iconSVG("hero", 22);
    $("nav-ico-gacha").innerHTML = ART.iconSVG("gacha", 22);
    $("nav-ico-act").innerHTML = ART.iconSVG("tower", 22);
    $("nav-ico-bag").innerHTML = ART.iconSVG("bag", 22);

    // Wire game engine
    GAME.init($("battle-canvas"), {
      onStateChange: (kind) => {
        if (kind === "hud") { renderTopBar(); renderBattleHud(); }
        else if (kind === "farm_tick") {
          renderTopBar();
          if (activeTab === "activities") updateFarmTimers();
        } else renderCurrentTab();
      },
      onToast: showToast,
      onOfflineModal: openOfflineModal,
      onGachaResult: openGachaResultModal,
      onChestResult: openChestResultModal
    });

    // Drum tap button & direct canvas tap!
    const drumBtn = $("btn-drum");
    drumBtn.addEventListener("pointerdown", () => {
      drumBtn.classList.remove("bonk");
      void drumBtn.offsetWidth;
      drumBtn.classList.add("bonk");
      GAME.tapDrum();
      const cnt = GAME.getDrumCombo();
      $("drum-combo-label").textContent = cnt > 1 ? `COMBO x${cnt}!` : "GÕ LIÊN TỤC!";
    });

    $("battle-canvas").addEventListener("pointerdown", (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      GAME.tapDrum(e.clientX - rect.left, e.clientY - rect.top);
    });

    $("btn-speed").addEventListener("click", () => GAME.cycleSpeed());
    $("btn-autoboss").addEventListener("click", () => GAME.toggleAutoBoss());
    $("btn-go-boss").addEventListener("click", () => GAME.challengeBossManually());
    $("modal-overlay").addEventListener("click", (e) => {
      if (e.target === $("modal-overlay")) closeModal();
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    renderCurrentTab();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
