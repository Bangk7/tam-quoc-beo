/* ============================================================
   Tam Quốc Béo - V3.0 Complete UI Controller (js/ui.js)
   Exposes 100% of V3.0 systems cleanly on mobile 9:16 layout:
   36 Heroes, Breakthrough/Passives, 4-Slot Gear, Pets, Formations,
   Artifacts, 1000-Pull Milestones, Red Hero Picker, 7-Day Login,
   Quests/Achievements, Shop, Arena PvP, World Boss, Dungeons & Fish.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};
  const DATA = window.TQB.DATA;
  const ART = window.TQB.ART;
  const GAME = window.TQB.GAME;
  const AUDIO = window.TQB.AUDIO;

  let activeTab = "battle";
  let heroSubTab = "list";     // list | pets | form | artifact | gear
  let gachaSubTab = "hotpot";  // hotpot | chest
  let actSubTab = "arena";     // arena | boss | farm
  let heroFilterFaction = "all";
  let selectedSlot = null;
  let selectedCropId = DATA.FARM_CROPS[0].id;
  let toastTimer = null;

  function $(id) { return document.getElementById(id); }
  function showToast(msg) {
    const el = $("toast"); if (!el) return;
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }
  function closeModal() { $("modal-overlay").classList.remove("open"); }
  function openModal(html) {
    $("modal-content").innerHTML = html;
    $("modal-overlay").classList.add("open");
    const cls = $("modal-close"); if (cls) cls.addEventListener("click", closeModal);
  }
  function formatDuration(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h > 0 ? `${h} giờ ${m} phút` : m > 0 ? `${m} phút ${s} giây` : `${s} giây`;
  }

  function renderTopBar() {
    const st = GAME.getState(); if (!st) return;
    $("res-gold").textContent = DATA.formatNumber(st.gold);
    $("res-baozi").textContent = DATA.formatNumber(st.baozi);
    $("res-jade").textContent = DATA.formatNumber(st.jade);
    $("res-tickets").textContent = DATA.formatNumber(st.tickets);

    const tc = st.chests.reduce((a, b) => a + b, 0) + (st.redBox || 0);
    const gb = $("nav-gacha-badge"); if (gb) { gb.textContent = tc > 99 ? "99+" : tc; gb.style.display = tc > 0 ? "flex" : "none"; }
    const rp = st.farm.filter((p) => p.cropId && Date.now() >= p.readyAt).length;
    const ab = $("nav-act-badge"); if (ab) { ab.textContent = rp; ab.style.display = rp > 0 ? "flex" : "none"; }

    // Red notification dots on quick feature strip
    const has1000 = st.redBox > 0 || DATA.MILESTONES_1000.some((m) => st.maxStage >= m.stage && !st.milestonesClaimed[m.stage]);
    const hasLogin = st.loginClaimedDate !== GAME.todayStr() && st.loginDay < 7;
    const hasQuest = DATA.DAILY_QUESTS.some((q) => !st.daily.claimed[q.id] && (st.daily[q.stat] || 0) >= q.target);
    if ($("dot-1000")) $("dot-1000").classList.toggle("show", has1000);
    if ($("dot-login")) $("dot-login").classList.toggle("show", hasLogin);
    if ($("dot-quest")) $("dot-quest").classList.toggle("show", hasQuest);
  }

  function renderBattleHud() {
    const st = GAME.getState(); if (!st) return;
    const mode = GAME.getBattleMode();
    const badge = $("arena-stage-badge");
    if (mode === "tower") { badge.textContent = `🏯 THÁP TẦNG ${GAME.getActiveTowerFloor()}`; badge.classList.add("tower-mode"); }
    else if (mode === "arena") { badge.textContent = `🏟️ ĐẤU TRƯỜNG #${st.arenaRank}`; badge.classList.add("tower-mode"); }
    else if (mode === "worldboss") { badge.textContent = `🐉 BOSS THẾ GIỚI`; badge.classList.add("tower-mode"); }
    else {
      const th = DATA.getStageTheme(st.stage);
      badge.textContent = st.stage % 10 === 0 ? `👹 BOSS ẢI ${st.stage}` : `⚔️ Ải ${st.stage} · ${th.name}`;
      badge.classList.toggle("tower-mode", st.stage % 10 === 0);
    }
    $("arena-power").textContent = `Lực chiến: ${DATA.formatNumber(GAME.getTotalPower())}`;
    $("btn-speed").textContent = `x${st.speed}`;
    $("btn-autoboss").textContent = st.autoBoss ? "Tự Boss: BẬT" : "Tự Boss: TẮT";
    $("btn-autoboss").classList.toggle("active", st.autoBoss);

    const aura = DATA.getTeamAura(st.lineup);
    const ae = $("battle-aura-badge");
    if (ae) { ae.textContent = aura.faction ? `🔥 ${aura.label}` : "👥 Xếp 3 cùng phe kích Buff"; ae.style.background = aura.faction ? DATA.FACTIONS[aura.faction].bg : "#fff5dc"; }

    const quick = $("battle-quick-chests");
    if (quick) {
      quick.innerHTML = DATA.CHEST_TIERS.map((t, i) => {
        const cnt = st.chests[i] || 0;
        return `<button class="mini-chest-btn ${cnt > 0 ? "has" : ""}" style="border-color:${t.border};background:${cnt > 0 ? t.bg : "#efe5ce"}" data-qc="${i}"><span class="chest-dot" style="background:${t.color}"></span><span>${t.short}</span><b>${cnt}</b></button>`;
      }).join("");
      quick.querySelectorAll("[data-qc]").forEach((b) => b.addEventListener("click", () => {
        const i = Number(b.dataset.qc); if ((st.chests[i] || 0) > 0) GAME.openChest(i, st.chests[i] >= 10 ? 10 : 1);
      }));
    }

    const strip = $("battle-team-strip");
    if (strip) {
      strip.innerHTML = st.lineup.map((hid) => {
        if (!hid || !st.heroes[hid]) return `<div class="mini-hero empty">Trống</div>`;
        const h = DATA.HERO_MAP[hid], o = st.heroes[hid], r = DATA.RARITIES[h.rarity];
        return `<button class="mini-hero" style="border-color:${r.border}" data-ih="${hid}"><img src="${ART.getHeroPortrait(hid)}" alt="${h.name}" /><span class="mini-lv">Lv.${o.level}${o.tier ? "+" + o.tier : ""}</span></button>`;
      }).join("");
      strip.querySelectorAll("[data-ih]").forEach((b) => b.addEventListener("click", () => openHeroDetail(b.dataset.ih)));
    }
  }

  // ==================== TAB 2: TƯỚNG / THẦN THÚ / TRẬN / PHÁP BẢO / TRANG BỊ ====================
  function renderHeroesTab() {
    const st = GAME.getState(); const panel = $("panel-heroes"); if (!panel) return;
    const subNav = `
      <div class="subtab-scroll">
        <button class="subtab-btn ${heroSubTab === "list" ? "active" : ""}" data-hs="list">👥 Tướng (${Object.keys(st.heroes).length}/36)</button>
        <button class="subtab-btn ${heroSubTab === "gear" ? "active" : ""}" data-hs="gear">⚔️ Trang Bị</button>
        <button class="subtab-btn ${heroSubTab === "pets" ? "active" : ""}" data-hs="pets">🐎 Thần Thú</button>
        <button class="subtab-btn ${heroSubTab === "form" ? "active" : ""}" data-hs="form">📜 Trận Pháp</button>
        <button class="subtab-btn ${heroSubTab === "artifact" ? "active" : ""}" data-hs="artifact">🔮 Pháp Bảo</button>
      </div>`;

    let body = "";
    if (heroSubTab === "list") {
      const aura = DATA.getTeamAura(st.lineup);
      const list = DATA.HEROES.filter((h) => heroFilterFaction === "all" || h.faction === heroFilterFaction)
        .sort((a, b) => (!!st.heroes[b.id] - !!st.heroes[a.id]) || (b.rarity - a.rarity) || ((st.heroes[b.id]?.level || 0) - (st.heroes[a.id]?.level || 0)));
      body = `
        <div class="section-card">
          <div class="card-head"><h3>🛡️ Đội Hình (5 Slot)</h3><button id="btn-auto-lineup" class="chip-btn primary">⚡ Xếp mạnh nhất</button></div>
          <div class="aura-line">${aura.label}</div>
          <div class="formation-grid">
            ${st.lineup.map((hid, idx) => {
              const lbl = idx < 2 ? "Trước" : "Sau", sel = selectedSlot === idx;
              if (!hid || !st.heroes[hid]) return `<button class="slot-box empty ${sel ? "selected" : ""}" data-slot="${idx}"><span>${lbl}</span></button>`;
              const h = DATA.HERO_MAP[hid], o = st.heroes[hid], r = DATA.RARITIES[h.rarity];
              return `<button class="slot-box ${sel ? "selected" : ""}" style="border-color:${r.border}" data-slot="${idx}"><img src="${ART.getHeroPortrait(hid)}" alt="${h.name}" /><span class="slot-tag">${lbl}</span><span class="slot-lv">Lv.${o.level}</span></button>`;
            }).join("")}
          </div>
        </div>
        <div class="filter-row">
          ${[["all","Tất cả"],["thuc","Thục"],["nguy","Ngụy"],["ngo","Ngô"],["quan","Quần"]].map(([id,lbl]) => `<button class="filter-btn ${heroFilterFaction === id ? "active" : ""}" data-filter="${id}">${lbl}</button>`).join("")}
        </div>
        <div class="hero-grid">
          ${list.map((h) => {
            const o = st.heroes[h.id], r = DATA.RARITIES[h.rarity], f = DATA.FACTIONS[h.faction], role = DATA.ROLES[h.role];
            const ri = h.role === "tank" ? "🛡" : h.role === "dps" ? "⚔" : h.role === "mage" ? "✦" : "✚";
            const inT = st.lineup.includes(h.id), req = o ? DATA.getStarUpCost(o.stars) : null;
            return `<div class="hero-card rarity-${r.id} ${o ? "" : "locked"}" data-hc="${h.id}">
              <span class="corner-rivet tl"></span><span class="corner-rivet tr"></span>
              <div class="hc-top" style="background:${r.bg}">
                <img src="${ART.getHeroPortrait(h.id)}" alt="${h.name}" />
                <span class="hc-seal" style="background:${f.color}">${f.seal}</span>
                <span class="hc-role-badge" style="background:${role.color}">${ri} ${role.short}</span>
                ${inT ? `<span class="hc-deployed">Ra trận</span>` : ""}
                ${o && req && (o.shards || 0) >= req ? `<span class="hc-dot">★!</span>` : ""}
              </div>
              <div class="hc-body">
                <div class="hc-name">${h.name}</div>
                ${o ? `<div class="hc-meta"><span class="hc-stars">${"★".repeat(Math.min(5, o.stars))}${o.stars > 5 ? "+" + (o.stars - 5) : ""}</span><span>Lv.${o.level}${o.tier ? `+${o.tier}` : ""}</span></div>` : `<div class="hc-lock-txt">${r.label} · Chưa có</div>`}
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (heroSubTab === "gear") {
      const gears = Object.values(st.gearBag).sort((a, b) => (b.rarity - a.rarity) || (b.level - a.level));
      body = `
        <div class="section-card">
          <div class="card-head"><h3>⚔️ Túi Trang Bị (${gears.length})</h3><button class="chip-btn danger" id="btn-salvage-gear">♻️ Phân giải thừa</button></div>
          <p class="small-txt" style="margin-bottom:8px">Đá Tinh Luyện: <b>${st.refine}</b> · Tự mặc đồ tốt nhất trong chi tiết từng tướng!</p>
          ${gears.length === 0 ? `<p class="small-txt">Chưa có trang bị — mở Rương Báu hoặc vượt Boss để nhặt đồ nhé!</p>` : gears.map((g) => {
            const r = DATA.RARITIES[g.rarity], gs = DATA.getGearStats(g), c = DATA.getGearUpgradeCost(g.level);
            return `<div class="list-card" style="border-color:${r.border};background:${r.bg}">
              <div>${ART.iconSVG(DATA.GEAR_SLOTS.find((s) => s.id === g.slot).icon, 28)}</div>
              <div class="list-card-info">
                <h4 style="color:${r.border}">${g.name} +${g.level}</h4>
                <p>HP +${gs.hp} · Công +${gs.atk} · Thủ +${gs.def} ${g.owner ? `· <b>${DATA.HERO_MAP[g.owner].name}</b>` : ""}</p>
              </div>
              <button class="chip-btn gold" data-upgear="${g.id}">+${c.refine}💎</button>
            </div>`;
          }).join("")}
        </div>`;
    } else if (heroSubTab === "pets") {
      body = `
        <div class="section-card">
          <h3>🐎 Linh Sủng / Thần Thú (Ra trận cùng đội!)</h3>
          ${DATA.PETS.map((p) => {
            const owned = st.pets[p.id], sh = st.petShards[p.id] || 0, req = owned ? p.shardsReq * owned.stars : p.shardsReq;
            const eq = st.equippedPet === p.id;
            return `<div class="list-card">
              <div style="width:36px;height:36px;border-radius:10px;background:${p.color};border:2px solid #362014;display:flex;align-items:center;justify-content:center">${ART.iconSVG("pet", 24)}</div>
              <div class="list-card-info">
                <h4>${p.name} ${owned ? `(${owned.stars}★)` : "(Khóa)"}</h4>
                <p>+${Math.round(p.bonusHp * 100)}% HP · +${Math.round(p.bonusAtk * 100)}% Công · Mảnh: ${sh}/${req}</p>
              </div>
              <div style="display:flex;flex-direction:column;gap:3px">
                ${owned && !eq ? `<button class="chip-btn primary" data-epet="${p.id}">Cưỡi</button>` : eq ? `<span class="chip-btn gold">Đang cưỡi</span>` : ""}
                <button class="chip-btn" data-uppet="${p.id}">${owned ? "Tăng ★" : "Mở"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (heroSubTab === "form") {
      body = `
        <div class="section-card">
          <div class="card-head"><h3>📜 Trận Pháp Cổ</h3><span class="small-txt">Trận Đồ: <b>${st.formScroll}</b></span></div>
          ${DATA.FORMATIONS.map((f) => {
            const lv = st.formations[f.id] || 0, cost = 8 + lv * 6;
            return `<div class="list-card"><div class="list-card-info"><h4>${f.name} (Lv.${lv})</h4><p>${f.desc} · Toàn đội +${Math.round(f.hp * Math.max(1, lv) * 100)}% HP / +${Math.round(f.atk * Math.max(1, lv) * 100)}% Công</p></div>
            <button class="chip-btn primary" data-upform="${f.id}">Nâng (${cost})</button></div>`;
          }).join("")}
        </div>`;
    } else {
      body = `
        <div class="section-card">
          <div class="card-head"><h3>🔮 Pháp Bảo / Thần Binh</h3><span class="small-txt">Tinh Hoa: <b>${st.artifactEss}</b></span></div>
          ${DATA.ARTIFACTS.map((a) => {
            const lv = st.artifacts[a.id] || 0, cost = a.cost + lv * 10;
            return `<div class="list-card"><div class="list-card-info"><h4>${a.name} (Lv.${lv})</h4><p>${a.desc}</p></div>
            <button class="chip-btn gold" data-upart="${a.id}">Nâng (${cost})</button></div>`;
          }).join("")}
        </div>`;
    }

    panel.innerHTML = subNav + body;
    panel.querySelectorAll("[data-hs]").forEach((b) => b.addEventListener("click", () => { heroSubTab = b.dataset.hs; AUDIO.playClick(); renderHeroesTab(); }));
    if (heroSubTab === "list") {
      $("btn-auto-lineup").addEventListener("click", () => GAME.autoBestLineup());
      panel.querySelectorAll("[data-slot]").forEach((b) => b.addEventListener("click", () => { const i = Number(b.dataset.slot); selectedSlot = selectedSlot === i ? null : i; renderHeroesTab(); }));
      panel.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => { heroFilterFaction = b.dataset.filter; renderHeroesTab(); }));
      panel.querySelectorAll("[data-hc]").forEach((c) => c.addEventListener("click", () => { const hid = c.dataset.hc; if (selectedSlot !== null && st.heroes[hid]) { GAME.setLineupSlot(selectedSlot, hid); selectedSlot = null; } else openHeroDetail(hid); }));
    } else if (heroSubTab === "gear") {
      $("btn-salvage-gear").addEventListener("click", () => GAME.salvageSpareGear());
      panel.querySelectorAll("[data-upgear]").forEach((b) => b.addEventListener("click", () => GAME.upgradeGear(b.dataset.upgear)));
    } else if (heroSubTab === "pets") {
      panel.querySelectorAll("[data-epet]").forEach((b) => b.addEventListener("click", () => GAME.equipPet(b.dataset.epet)));
      panel.querySelectorAll("[data-uppet]").forEach((b) => b.addEventListener("click", () => GAME.unlockOrStarPet(b.dataset.uppet)));
    } else if (heroSubTab === "form") {
      panel.querySelectorAll("[data-upform]").forEach((b) => b.addEventListener("click", () => GAME.upgradeFormation(b.dataset.upform)));
    } else {
      panel.querySelectorAll("[data-upart]").forEach((b) => b.addEventListener("click", () => GAME.upgradeArtifact(b.dataset.upart)));
    }
  }

  // ==================== HERO DETAIL MODAL (LEVEL / STAR / BREAKTHROUGH / GEAR) ====================
  function openHeroDetail(heroId) {
    const st = GAME.getState(), h = DATA.HERO_MAP[heroId]; if (!h) return;
    const o = st.heroes[heroId], r = DATA.RARITIES[h.rarity], f = DATA.FACTIONS[h.faction], role = DATA.ROLES[h.role];
    const lv = o ? o.level : 1, stars = o ? o.stars : 1, tier = o ? (o.tier || 0) : 0;
    const stats = DATA.getHeroStats(heroId, lv, stars, tier, o ? o.gear : null, st.gearBag);
    const cost = DATA.getLevelUpCost(lv), reqStar = o ? DATA.getStarUpCost(stars) : null, reqTier = o ? DATA.getTierUpCost(tier) : null;
    const pDef = DATA.PASSIVES[h.passive];
    const pVal = pDef.base + Math.max(0, tier - 1) * pDef.step;

    openModal(`
      <div class="modal-head" style="background:${r.bg};border-color:${r.border}">
        <div><span class="pill" style="background:${r.color}">${r.label}</span><span class="pill" style="background:${f.color}">${f.name}</span><span class="pill" style="background:${role.color}">${role.name}</span><h2>${h.name} ${tier ? `+${tier}` : ""}</h2><div class="hero-subtitle">${h.title}</div></div>
        <button class="close-btn" id="modal-close">✕</button>
      </div>
      <div class="modal-hero-body">
        <div class="mh-portrait" style="border-color:${r.border};background:${r.bg}"><img src="${ART.getHeroPortrait(heroId)}" alt="${h.name}" /></div>
        <div class="mh-stats">
          <div><b>Lv.${lv}</b> · <span style="color:#e09100">${"★".repeat(Math.min(5, stars))}${stars > 5 ? "+" + (stars - 5) : ""}</span></div>
          <div>❤️ HP: <b>${DATA.formatNumber(stats.maxHp)}</b></div>
          <div>⚔️ Công: <b>${DATA.formatNumber(stats.atk)}</b> · 🛡️ <b>${DATA.formatNumber(stats.def)}</b></div>
          <div class="mh-quote">“${h.quote}”</div>
        </div>
      </div>
      <div class="ult-box"><div class="ult-title">⚡ Tuyệt Kỹ: ${h.ultName}</div><p>${h.ultDesc}</p></div>
      <div class="passive-box"><b>${tier === 0 ? "🔒" : "✨"} Bị Động (${pDef.name}):</b> ${pDef.desc.replace("{v}", pVal)} ${tier === 0 ? "<i>(Đột phá Bậc +1 để mở!)</i>" : `<b>(Bậc +${tier})</b>`}</div>
      ${o ? `
        <div class="gear-grid-hero">
          ${DATA.GEAR_SLOTS.map((sl) => {
            const gid = (o.gear || {})[sl.id], g = gid ? st.gearBag[gid] : null;
            return `<div class="gear-slot-box ${g ? "" : "empty"}" ${g ? `style="border-color:${DATA.RARITIES[g.rarity].border};background:${DATA.RARITIES[g.rarity].bg}"` : ""}>${ART.iconSVG(sl.icon, 18)}<span>${g ? `${g.name.split(" ")[0]} +${g.level}` : sl.name}</span></div>`;
          }).join("")}
        </div>
        <div class="mh-cost">Nâng Lv: ${ART.iconSVG("gold", 14)} <b>${DATA.formatNumber(cost.gold)}</b> &nbsp; ${ART.iconSVG("baozi", 14)} <b>${DATA.formatNumber(cost.baozi)}</b></div>
        <div class="btn-row"><button class="game-btn green" id="hd-lv1">x1</button><button class="game-btn blue" id="hd-lv10">x10</button><button class="game-btn gold" id="hd-lvmax">MAX</button><button class="game-btn orange" id="hd-gear">Tự mặc</button></div>
        <div class="btn-row" style="margin-top:6px">
          <button class="game-btn purple" id="hd-star" ${!reqStar || (o.shards || 0) < reqStar ? "disabled" : ""}>★ Sao (${o.shards || 0}/${reqStar || "MAX"})</button>
          <button class="game-btn red" id="hd-tier" ${!reqTier ? "disabled" : ""}>▲ Đột phá (${reqTier ? reqTier.stone + "💎" : "MAX"})</button>
        </div>
      ` : `<div class="mh-locked-note">Quay <b>Nồi Lẩu Tam Quốc</b> hoặc mở <b>Hộp Tướng Đỏ</b> để chiêu mộ!</div>`}
    `);
    if (o) {
      $("hd-lv1").addEventListener("click", () => { if (GAME.levelUpHero(heroId, "x1")) openHeroDetail(heroId); });
      $("hd-lv10").addEventListener("click", () => { if (GAME.levelUpHero(heroId, "x10")) openHeroDetail(heroId); });
      $("hd-lvmax").addEventListener("click", () => { if (GAME.levelUpHero(heroId, "max")) openHeroDetail(heroId); });
      $("hd-gear").addEventListener("click", () => { if (GAME.autoEquipHero(heroId)) openHeroDetail(heroId); });
      $("hd-star").addEventListener("click", () => { if (GAME.starUpHero(heroId)) openHeroDetail(heroId); });
      $("hd-tier").addEventListener("click", () => { if (GAME.tierUpHero(heroId)) openHeroDetail(heroId); });
    }
  }

  // ==================== TAB 3: CHIÊU MỘ ====================
  function renderGachaTab() {
    const st = GAME.getState(); const panel = $("panel-gacha"); if (!panel) return; const cfg = DATA.GACHA_CONFIG;
    panel.innerHTML = `
      <div class="subtab-row">
        <button class="subtab-btn ${gachaSubTab === "hotpot" ? "active" : ""}" id="gt-hotpot">🍲 Nồi Lẩu</button>
        <button class="subtab-btn ${gachaSubTab === "chest" ? "active" : ""}" id="gt-chest">🎁 Rương (${st.chests.reduce((a, b) => a + b, 0)})</button>
      </div>
      ${st.redBox > 0 ? `<button class="game-btn red full" id="btn-open-redbox">${ART.iconSVG("redbox", 18)} Mở Hộp Tướng Đỏ Tự Chọn (x${st.redBox})!</button>` : ""}
      ${gachaSubTab === "hotpot" ? `
        <div class="section-card gacha-stage">
          <div class="hotpot-altar" id="hotpot-anim"><div class="pot-aura"></div><div class="pot-steam-wrap"><span class="steam s1"></span><span class="steam s2"></span><span class="steam s3"></span></div><div class="pot-icon">${ART.iconSVG("gacha", 96)}</div><div class="pot-label">✦ Nồi Lẩu Tam Quốc ✦</div></div>
          <div class="pity-bars">
            <div class="pity-item"><span>Bảo hiểm <b>Cam+</b>: ${st.pityCam}/${cfg.pityCam}</span><div class="bar-bg"><div class="bar-fill orange" style="width:${Math.min(100, (st.pityCam / cfg.pityCam) * 100)}%"></div></div></div>
            <div class="pity-item"><span>Bảo hiểm <b>Đỏ</b>: ${st.pityDo}/${cfg.pityDo}</span><div class="bar-bg"><div class="bar-fill red" style="width:${Math.min(100, (st.pityDo / cfg.pityDo) * 100)}%"></div></div></div>
          </div>
          <div class="btn-row"><button class="game-btn blue" id="btn-pull-1t">${ART.iconSVG("ticket", 15)} x1 (1 Vé)</button><button class="game-btn orange" id="btn-pull-10t">${ART.iconSVG("ticket", 15)} x10 (10 Vé)</button></div>
          <div class="btn-row" style="margin-top:6px"><button class="game-btn green" id="btn-pull-1j">${ART.iconSVG("jade", 15)} x1 (${cfg.jadeCostPerPull})</button><button class="game-btn red" id="btn-pull-10j">${ART.iconSVG("jade", 15)} x10 (${cfg.jadeCostPerPull * 10})</button></div>
          <div class="gacha-foot">Tổng đã quẩy: <b>${st.totalPulls}</b> · 36 Tướng sẵn sàng!</div>
        </div>` : `
        <div class="chest-list">
          ${DATA.CHEST_TIERS.map((t, i) => {
            const cnt = st.chests[i] || 0;
            return `<div class="chest-card" style="border-color:${t.border};background:${t.bg}"><div class="chest-card-left"><div class="chest-badge" style="background:${t.color}">${ART.iconSVG("chest", 28)}</div><div><h4>${t.name}</h4><div class="chest-desc">Rơi Trang Bị (${Math.round(t.gearChance * 100)}%) & Đá Đột Phá!</div></div></div><div class="chest-actions"><b>x${cnt}</b><button class="chip-btn primary" data-oc="${i}" data-n="1" ${cnt < 1 ? "disabled" : ""}>Mở 1</button><button class="chip-btn gold" data-oc="${i}" data-n="10" ${cnt < 2 ? "disabled" : ""}>x${Math.min(10, Math.max(1, cnt))}</button></div></div>`;
          }).join("")}
        </div>`}`;

    $("gt-hotpot").addEventListener("click", () => { gachaSubTab = "hotpot"; renderGachaTab(); });
    $("gt-chest").addEventListener("click", () => { gachaSubTab = "chest"; renderGachaTab(); });
    if ($("btn-open-redbox")) $("btn-open-redbox").addEventListener("click", openRedBoxModal);
    if (gachaSubTab === "hotpot") {
      const go = (n, j) => { const p = $("hotpot-anim"); if (p) { p.classList.remove("shake-pop"); void p.offsetWidth; p.classList.add("shake-pop"); } setTimeout(() => GAME.pullGacha(n, j), 120); };
      $("btn-pull-1t").addEventListener("click", () => go(1, false)); $("btn-pull-10t").addEventListener("click", () => go(10, false));
      $("btn-pull-1j").addEventListener("click", () => go(1, true)); $("btn-pull-10j").addEventListener("click", () => go(10, true));
    } else panel.querySelectorAll("[data-oc]").forEach((b) => b.addEventListener("click", () => GAME.openChest(Number(b.dataset.oc), Number(b.dataset.n))));
  }

  // ==================== TAB 4: PHÓ BẢN (ĐẤU TRƯỜNG / BOSS & THÁP / VƯỜN & CÁ) ====================
  function renderActivitiesTab() {
    const st = GAME.getState(); const panel = $("panel-activities"); if (!panel) return; const now = Date.now();
    const subNav = `
      <div class="subtab-scroll">
        <button class="subtab-btn ${actSubTab === "arena" ? "active" : ""}" data-as="arena">🏟️ Đấu Trường</button>
        <button class="subtab-btn ${actSubTab === "boss" ? "active" : ""}" data-as="boss">🐉 Boss &amp; Bí Cảnh</button>
        <button class="subtab-btn ${actSubTab === "farm" ? "active" : ""}" data-as="farm">🍑 Vườn &amp; Ao Cá</button>
      </div>`;

    let body = "";
    if (actSubTab === "arena") {
      const rivals = GAME.getArenaRivals();
      body = `
        <div class="section-card">
          <div class="card-head"><h3>🏟️ Đấu Trường Tam Quốc</h3><span class="power-pill">Hạng #${st.arenaRank}</span></div>
          <p class="small-txt" style="margin-bottom:8px">Lượt còn lại: <b>${st.arenaLeft}/5</b> · Huy Chương: <b>${st.medal}</b> (mua Hộp Đỏ ở Cửa Hàng!)</p>
          ${rivals.map((rv, i) => `
            <div class="list-card">
              <div class="list-card-info"><h4>#${rv.rank} · ${rv.name}</h4><p>Lực chiến: ${DATA.formatNumber(rv.power)}</p></div>
              <button class="chip-btn danger" data-fight="${i}" ${st.arenaLeft <= 0 ? "disabled" : ""}>⚔️ Khiêu chiến</button>
            </div>`).join("")}
        </div>`;
    } else if (actSubTab === "boss") {
      body = `
        <div class="section-card">
          <div class="card-head"><h3>🐉 Boss Thế Giới</h3><span class="small-txt">Lượt: <b>${st.wbLeft}/2</b></span></div>
          <p class="small-txt" style="margin-bottom:8px">Kỷ lục ST: <b>${DATA.formatNumber(st.wbBestDmg)}</b> · Rơi Đá Đột Phá, Tinh Hoa Thần Binh & Rương Đỏ!</p>
          <button class="game-btn red full" id="btn-wb" ${st.wbLeft <= 0 ? "disabled" : ""}>🔥 Đánh Boss Thế Giới (25s)</button>
        </div>
        <div class="section-card">
          <div class="tower-head">${ART.iconSVG("tower", 40)}<div style="flex:1"><h3>🏯 Tháp Tước Đài · Tầng ${st.towerFloor}</h3><p class="small-txt">Leo tầng vô tận lấy Bánh Bao, Ngọc & Đá Đột Phá!</p></div></div>
          <button class="game-btn orange full" id="btn-climb-tower">⚔️ Khiêu Chiến Tầng ${st.towerFloor}</button>
        </div>
        <div class="section-card">
          <h3>🗺️ Bí Cảnh Ngũ Hành (Quét nhanh)</h3>
          <div class="list-card"><div class="list-card-info"><h4>🪙 Kho Báu Vàng</h4><p>Còn ${st.dungeonLeft.gold}/2 lượt</p></div><button class="chip-btn gold" data-dg="gold" ${st.dungeonLeft.gold <= 0 ? "disabled" : ""}>Quét</button></div>
          <div class="list-card"><div class="list-card-info"><h4>🥟 Động Bánh Bao</h4><p>Còn ${st.dungeonLeft.baozi}/2 lượt</p></div><button class="chip-btn primary" data-dg="baozi" ${st.dungeonLeft.baozi <= 0 ? "disabled" : ""}>Quét</button></div>
          <div class="list-card"><div class="list-card-info"><h4>💎 Mỏ Đá Đột Phá</h4><p>Còn ${st.dungeonLeft.stone}/2 lượt</p></div><button class="chip-btn danger" data-dg="stone" ${st.dungeonLeft.stone <= 0 ? "disabled" : ""}>Quét</button></div>
        </div>`;
    } else {
      body = `
        <div class="section-card farm-card">
          <div class="card-head"><h3>🍑 Vườn Đào Kết Nghĩa</h3><button class="chip-btn primary" id="btn-harvest-all">Thu hết</button></div>
          <div class="btn-row" style="margin-bottom:8px"><button class="chip-btn gold" id="btn-steal" style="flex:1" ${st.stealLeft <= 0 ? "disabled" : ""}>🥷 Hái trộm vườn hàng xóm (${st.stealLeft}/3)</button></div>
          <div class="seed-row">${DATA.FARM_CROPS.map((c) => `<button class="seed-btn ${selectedCropId === c.id ? "active" : ""}" data-seed="${c.id}">${ART.iconSVG(c.icon, 18)}<span>${c.name}</span><small>${c.seedCost ? c.seedCost + "V" : "Free"}</small></button>`).join("")}</div>
          <div class="farm-grid">${st.farm.map((p, i) => {
            if (!p.cropId) return `<button class="farm-plot empty" data-plot="${i}"><div class="plot-soil">🌱</div><span>Trống</span></button>`;
            const c = DATA.FARM_CROPS.find((x) => x.id === p.cropId), left = Math.max(0, Math.ceil((p.readyAt - now) / 1000)), ok = left <= 0;
            return `<button class="farm-plot ${ok ? "ready" : "growing"}" data-plot="${i}"><div class="plot-soil">${ART.iconSVG(c.icon, 28)}</div><b>${c.name}</b><span class="plot-timer">${ok ? "✅ Nhận" : `⏳ ${left}s`}</span></button>`;
          }).join("")}</div>
        </div>
        <div class="section-card fish-pond-card">
          <h3>🎣 Ao Cá Tam Quốc</h3>
          <p style="font-size:11px;margin-top:3px">Thả cần câu Cá Rồng Đỏ nhận 150 Ngọc, 40 Đá Đột Phá & 5 Vé!</p>
          <div class="fish-species-row">${DATA.FISH_SPECIES.map((f) => `<span class="fish-pill">${f.name}</span>`).join("")}</div>
          <button class="game-btn gold full" id="btn-fish" ${st.fishLeft <= 0 ? "disabled" : ""}>${ART.iconSVG("fish", 20)} Thả Cần Câu (${st.fishLeft}/5 mồi)</button>
        </div>`;
    }

    panel.innerHTML = subNav + body;
    panel.querySelectorAll("[data-as]").forEach((b) => b.addEventListener("click", () => { actSubTab = b.dataset.as; renderActivitiesTab(); }));
    if (actSubTab === "arena") {
      const rivals = GAME.getArenaRivals();
      panel.querySelectorAll("[data-fight]").forEach((b) => b.addEventListener("click", () => { if (GAME.fightArena(rivals[Number(b.dataset.fight)])) switchTab("battle"); }));
    } else if (actSubTab === "boss") {
      $("btn-wb").addEventListener("click", () => { if (GAME.startWorldBoss()) switchTab("battle"); });
      $("btn-climb-tower").addEventListener("click", () => { GAME.startTowerBattle(); switchTab("battle"); });
      panel.querySelectorAll("[data-dg]").forEach((b) => b.addEventListener("click", () => GAME.sweepDungeon(b.dataset.dg)));
    } else {
      $("btn-harvest-all").addEventListener("click", () => GAME.harvestAllFarm());
      $("btn-steal").addEventListener("click", () => GAME.stealNeighborPeach());
      $("btn-fish").addEventListener("click", () => GAME.castFishingRod());
      panel.querySelectorAll("[data-seed]").forEach((b) => b.addEventListener("click", () => { selectedCropId = b.dataset.seed; renderActivitiesTab(); }));
      panel.querySelectorAll("[data-plot]").forEach((b) => b.addEventListener("click", () => { const i = Number(b.dataset.plot); if (st.farm[i].cropId) GAME.harvestPlot(i); else GAME.plantCrop(i, selectedCropId); }));
    }
  }

  function updateFarmTimers() {
    const st = GAME.getState(); if (!st) return; const now = Date.now();
    st.farm.forEach((p, i) => {
      if (!p.cropId) return; const btn = document.querySelector(`[data-plot="${i}"]`); if (!btn) return;
      const left = Math.max(0, Math.ceil((p.readyAt - now) / 1000)), ok = left <= 0;
      btn.classList.toggle("ready", ok); btn.classList.toggle("growing", !ok);
      const t = btn.querySelector(".plot-timer"); if (t) t.textContent = ok ? "✅ Nhận" : `⏳ ${left}s`;
    });
  }

  // ==================== TAB 5: TÚI & CÀI ĐẶT ====================
  function renderBagTab() {
    const st = GAME.getState(); const panel = $("panel-bag"); if (!panel) return;
    panel.innerHTML = `
      <div class="section-card">
        <h3>🎒 Kho Tài Nguyên</h3>
        <div class="bag-grid">
          <div class="bag-item">${ART.iconSVG("gold", 22)}<div><b>${DATA.formatNumber(st.gold)}</b><span>Vàng</span></div></div>
          <div class="bag-item">${ART.iconSVG("baozi", 22)}<div><b>${DATA.formatNumber(st.baozi)}</b><span>Bánh Bao</span></div></div>
          <div class="bag-item">${ART.iconSVG("jade", 22)}<div><b>${DATA.formatNumber(st.jade)}</b><span>Kỳ Môn Ngọc</span></div></div>
          <div class="bag-item">${ART.iconSVG("ticket", 22)}<div><b>${DATA.formatNumber(st.tickets)}</b><span>Lệnh Bài</span></div></div>
          <div class="bag-item">${ART.iconSVG("stone", 22)}<div><b>${st.stone}</b><span>Đá Đột Phá</span></div></div>
          <div class="bag-item">${ART.iconSVG("refine", 22)}<div><b>${st.refine}</b><span>Đá Tinh Luyện</span></div></div>
          <div class="bag-item">${ART.iconSVG("medal", 22)}<div><b>${st.medal}</b><span>Huy Chương</span></div></div>
          <div class="bag-item">${ART.iconSVG("redbox", 22)}<div><b>${st.redBox}</b><span>Hộp Tướng Đỏ</span></div></div>
        </div>
      </div>
      <div class="section-card">
        <h3>🎁 Nhập Giftcode</h3>
        <div class="code-row"><input id="giftcode-input" type="text" placeholder="Mã: V3CHIEUTHAN" maxlength="20" /><button class="game-btn orange" id="btn-redeem">Nhận</button></div>
        <div class="code-hints">${Object.keys(DATA.GIFTCODES).map((c) => `<button class="code-tag ${st.redeemedCodes[c] ? "used" : ""}" data-code="${c}">${c}${st.redeemedCodes[c] ? " ✓" : ""}</button>`).join("")}</div>
      </div>
      <div class="section-card">
        <h3>⚙️ Cài Đặt Âm Thanh &amp; Dữ Liệu</h3>
        <div class="setting-row"><span>🎵 Nhạc nền Cổ Tranh (BGM)</span><button class="chip-btn ${st.bgmOn ? "primary" : ""}" id="btn-bgm">${st.bgmOn ? "BẬT" : "TẮT"}</button></div>
        <div class="setting-row"><span>🔊 Hiệu ứng âm thanh (SFX)</span><button class="chip-btn ${st.soundOn ? "primary" : ""}" id="btn-sfx">${st.soundOn ? "BẬT" : "TẮT"}</button></div>
        <div class="btn-row" style="margin-top:10px"><button class="game-btn blue" id="btn-save">💾 Lưu</button><button class="game-btn red" id="btn-reset">🗑️ Reset</button></div>
      </div>`;
    panel.querySelectorAll("[data-code]").forEach((b) => b.addEventListener("click", () => { $("giftcode-input").value = b.dataset.code; }));
    $("btn-redeem").addEventListener("click", () => { if (GAME.redeemCode($("giftcode-input").value)) $("giftcode-input").value = ""; });
    $("btn-bgm").addEventListener("click", () => GAME.toggleBgm());
    $("btn-sfx").addEventListener("click", () => GAME.toggleSound());
    $("btn-save").addEventListener("click", () => { GAME.saveState(); showToast("Đã lưu tiến độ!"); });
    $("btn-reset").addEventListener("click", () => {
      openModal(`<div class="modal-head" style="background:#ffe0e3"><h2>⚠️ Xác Nhận Reset</h2><button class="close-btn" id="modal-close">✕</button></div><p style="margin:10px 0">Xóa sạch tiến độ để chơi lại từ đầu?</p><div class="btn-row"><button class="game-btn gray" id="rc">Hủy</button><button class="game-btn red" id="ry">Xóa sạch</button></div>`);
      $("rc").addEventListener("click", closeModal);
      $("ry").addEventListener("click", () => { GAME.resetAllData(); closeModal(); });
    });
  }

  // ==================== QUICK MODALS (1000 PULLS / RED BOX / 7-DAY / QUESTS / SHOP) ====================
  function open1000Modal() {
    const st = GAME.getState();
    openModal(`
      <div class="modal-head" style="background:#fff0d6"><div><h2>🎁 Phúc Lợi 1.000 Lượt Rút</h2><div class="hero-subtitle">Ải cao nhất: <b>${st.maxStage}</b> · Hộp Tướng Đỏ: <b>${st.redBox}</b></div></div><button class="close-btn" id="modal-close">✕</button></div>
      ${st.redBox > 0 ? `<button class="game-btn red full" style="margin-bottom:8px" id="m-redbox">Mở Hộp Tướng Đỏ Tự Chọn (x${st.redBox})</button>` : ""}
      ${DATA.MILESTONES_1000.map((m) => {
        const cl = !!st.milestonesClaimed[m.stage], ok = st.maxStage >= m.stage && !cl;
        return `<div class="milestone-row ${cl ? "claimed" : ""}"><div><b>Ải ${m.stage}</b>: +${m.tickets} Vé, +${m.jade} Ngọc${m.redBox ? ", <b>+1 Hộp Đỏ</b>" : ""}</div><button class="chip-btn ${ok ? "primary" : ""}" data-ms="${m.stage}" ${!ok ? "disabled" : ""}>${cl ? "Đã nhận" : ok ? "Nhận" : `Ải ${m.stage}`}</button></div>`;
      }).join("")}`);
    if ($("m-redbox")) $("m-redbox").addEventListener("click", openRedBoxModal);
    document.querySelectorAll("[data-ms]").forEach((b) => b.addEventListener("click", () => { if (GAME.claimMilestone(Number(b.dataset.ms))) open1000Modal(); }));
  }

  function openRedBoxModal() {
    const reds = DATA.HEROES.filter((h) => h.rarity === 4);
    openModal(`
      <div class="modal-head" style="background:#ffe0e3"><div><h2>📦 Chọn 1 Thần Tướng Đỏ</h2><div class="hero-subtitle">Nếu đã sở hữu sẽ nhận +50 Mảnh</div></div><button class="close-btn" id="modal-close">✕</button></div>
      <div class="red-picker-grid">${reds.map((h) => `<button class="rp-hero-btn" data-pr="${h.id}"><img src="${ART.getHeroPortrait(h.id)}" alt="${h.name}" /><span>${h.name}</span></button>`).join("")}</div>`);
    document.querySelectorAll("[data-pr]").forEach((b) => b.addEventListener("click", () => { if (GAME.pickRedHero(b.dataset.pr)) closeModal(); }));
  }

  function openLoginModal() {
    const st = GAME.getState(), can = st.loginClaimedDate !== GAME.todayStr() && st.loginDay < 7;
    openModal(`
      <div class="modal-head" style="background:#fff0d6"><div><h2>📅 Điểm Danh 7 Ngày</h2><div class="hero-subtitle">Ngày 7 tặng Hộp Tướng Đỏ Tự Chọn!</div></div><button class="close-btn" id="modal-close">✕</button></div>
      <div class="login-grid">${DATA.LOGIN_7_DAYS.map((d) => `<div class="login-day ${d.day <= st.loginDay ? "done" : d.day === st.loginDay + 1 && can ? "today" : ""}"><b>Ngày ${d.day}</b><div>${d.label}</div></div>`).join("")}</div>
      <button class="game-btn gold full" id="btn-claim-login" ${!can ? "disabled" : ""}>${can ? `Nhận Quà Ngày ${st.loginDay + 1}!` : "Đã điểm danh hôm nay"}</button>`);
    $("btn-claim-login").addEventListener("click", () => { if (GAME.claimDailyLogin()) openLoginModal(); });
  }

  function openQuestModal() {
    const st = GAME.getState();
    openModal(`
      <div class="modal-head" style="background:#e2f8e8"><div><h2>📋 Nhiệm Vụ &amp; Thành Tựu</h2></div><button class="close-btn" id="modal-close">✕</button></div>
      <h4 style="margin-bottom:5px">Nhiệm vụ hàng ngày</h4>
      ${DATA.DAILY_QUESTS.map((q) => {
        const cur = st.daily[q.stat] || 0, cl = !!st.daily.claimed[q.id], ok = cur >= q.target && !cl;
        return `<div class="milestone-row ${cl ? "claimed" : ""}"><div><b>${q.label}</b> (${Math.min(cur, q.target)}/${q.target})</div><button class="chip-btn ${ok ? "primary" : ""}" data-q="${q.id}" ${!ok ? "disabled" : ""}>${cl ? "Xong" : ok ? "Nhận" : "Chưa"}</button></div>`;
      }).join("")}
      <h4 style="margin:8px 0 5px">Thành tựu vĩnh viễn</h4>
      ${DATA.ACHIEVEMENTS.map((a) => {
        const cur = a.stat === "ownedCount" ? Object.keys(st.heroes).length : a.stat === "arenaRankLow" ? (st.arenaRankLow <= a.target ? a.target : st.arenaRankLow) : (st[a.stat] || 0);
        const done = a.stat === "arenaRankLow" ? st.arenaRankLow <= a.target : cur >= a.target;
        const cl = !!st.achClaimed[a.id], ok = done && !cl;
        return `<div class="milestone-row ${cl ? "claimed" : ""}"><div><b>${a.label}</b></div><button class="chip-btn ${ok ? "gold" : ""}" data-a="${a.id}" ${!ok ? "disabled" : ""}>${cl ? "Xong" : ok ? "Nhận" : "Chưa"}</button></div>`;
      }).join("")}`);
    document.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => { if (GAME.claimQuest(b.dataset.q)) openQuestModal(); }));
    document.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => { if (GAME.claimAchievement(b.dataset.a)) openQuestModal(); }));
  }

  function openShopModal() {
    const st = GAME.getState();
    const cname = { jade: "Ngọc", gold: "Vàng", medal: "Huy Chương" };
    openModal(`
      <div class="modal-head" style="background:#fff0d6"><div><h2>🛒 Cửa Hàng Tam Quốc</h2><div class="hero-subtitle">Ngọc: <b>${DATA.formatNumber(st.jade)}</b> · Huy Chương: <b>${st.medal}</b></div></div><button class="close-btn" id="modal-close">✕</button></div>
      ${DATA.SHOP_ITEMS.map((it) => `<div class="list-card"><div class="list-card-info"><h4>${it.name}</h4><p>Giá: ${it.price} ${cname[it.currency]}</p></div><button class="chip-btn gold" data-buy="${it.id}">Mua</button></div>`).join("")}`);
    document.querySelectorAll("[data-buy]").forEach((b) => b.addEventListener("click", () => { if (GAME.buyShopItem(b.dataset.buy)) openShopModal(); }));
  }

  function openGachaResultModal(results, bestRarity) {
    const rb = DATA.RARITIES[bestRarity];
    openModal(`
      <div class="modal-head" style="background:${rb.bg}"><div><h2>🎉 Kết Quả Nồi Lẩu (${results.length})</h2><div class="hero-subtitle">Cao nhất: <b style="color:${rb.color}">${rb.name} - ${rb.label}</b></div></div><button class="close-btn" id="modal-close">✕</button></div>
      <div class="gacha-result-grid">${results.map((it, idx) => {
        const h = DATA.HERO_MAP[it.heroId], r = DATA.RARITIES[it.rarity];
        return `<div class="gr-card rarity-${r.id} flip-reveal" style="animation-delay:${idx * 60}ms;background:${r.bg}"><img src="${ART.getHeroPortrait(it.heroId)}" alt="${h.name}" /><div class="gr-name">${h.name}</div><div class="gr-tag" style="background:${it.isNew ? "#d61c2b" : "#5c6773"}">${it.isNew ? "MỚI!" : "+" + it.shards}</div></div>`;
      }).join("")}</div>
      <button class="game-btn orange full" id="modal-ok">Nhận &amp; Quẩy Tiếp!</button>`);
    $("modal-ok").addEventListener("click", closeModal);
  }

  function openChestResultModal(reward) {
    const tier = DATA.CHEST_TIERS[reward.tierIdx];
    openModal(`
      <div class="modal-head" style="background:${tier.bg}"><div><h2>🎁 Mở ${reward.count} ${tier.name}</h2></div><button class="close-btn" id="modal-close">✕</button></div>
      <div class="reward-pills">
        <div class="rp-item">${ART.iconSVG("gold", 20)} +${DATA.formatNumber(reward.gold)}</div>
        <div class="rp-item">${ART.iconSVG("baozi", 20)} +${DATA.formatNumber(reward.baozi)}</div>
        <div class="rp-item">${ART.iconSVG("jade", 20)} +${reward.jade}</div>
        ${reward.stone > 0 ? `<div class="rp-item">${ART.iconSVG("stone", 20)} +${reward.stone}</div>` : ""}
        ${reward.gearCount > 0 ? `<div class="rp-item">⚔️ +${reward.gearCount} Trang Bị</div>` : ""}
      </div>
      <button class="game-btn gold full" id="modal-ok">Tuyệt Vời!</button>`);
    $("modal-ok").addEventListener("click", closeModal);
  }

  function openOfflineModal(reward) {
    openModal(`
      <div class="modal-head" style="background:#fff0d6"><div><h2>😴 Thu Hoạch AFK Offline</h2><div class="hero-subtitle">Treo máy: <b>${formatDuration(reward.durationSec)}</b></div></div></div>
      <div class="reward-pills">
        <div class="rp-item">${ART.iconSVG("gold", 20)} +${DATA.formatNumber(reward.gold)}</div>
        <div class="rp-item">${ART.iconSVG("baozi", 20)} +${DATA.formatNumber(reward.baozi)}</div>
        ${reward.jade > 0 ? `<div class="rp-item">${ART.iconSVG("jade", 20)} +${reward.jade}</div>` : ""}
        ${reward.tickets > 0 ? `<div class="rp-item">${ART.iconSVG("ticket", 20)} +${reward.tickets}</div>` : ""}
        ${reward.stone > 0 ? `<div class="rp-item">${ART.iconSVG("stone", 20)} +${reward.stone}</div>` : ""}
      </div>
      <button class="game-btn gold full" id="btn-claim-off">Nhận Ngay!</button>`);
    $("btn-claim-off").addEventListener("click", () => { GAME.claimOfflineRewards(); closeModal(); });
  }

  function switchTab(tab) {
    activeTab = tab; AUDIO.unlock(); AUDIO.playClick();
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${tab}`));
    $("app-shell").dataset.tab = tab;
    const area = document.querySelector(".content-area"); if (area) area.scrollTop = 0;
    renderCurrentTab();
  }

  function renderCurrentTab() {
    renderTopBar(); renderBattleHud();
    if (activeTab === "heroes") renderHeroesTab();
    else if (activeTab === "gacha") renderGachaTab();
    else if (activeTab === "activities") renderActivitiesTab();
    else if (activeTab === "bag") renderBagTab();
  }

  function boot() {
    $("ico-gold").innerHTML = ART.iconSVG("gold", 18); $("ico-baozi").innerHTML = ART.iconSVG("baozi", 18);
    $("ico-jade").innerHTML = ART.iconSVG("jade", 18); $("ico-tickets").innerHTML = ART.iconSVG("ticket", 18);
    $("drum-icon-wrap").innerHTML = ART.iconSVG("drum", 46);
    $("nav-ico-battle").innerHTML = ART.iconSVG("sword", 20); $("nav-ico-heroes").innerHTML = ART.iconSVG("hero", 20);
    $("nav-ico-gacha").innerHTML = ART.iconSVG("gacha", 20); $("nav-ico-act").innerHTML = ART.iconSVG("tower", 20); $("nav-ico-bag").innerHTML = ART.iconSVG("bag", 20);

    GAME.init($("battle-canvas"), {
      onStateChange: (k) => { if (k === "hud") { renderTopBar(); renderBattleHud(); } else if (k === "farm_tick") { renderTopBar(); if (activeTab === "activities" && actSubTab === "farm") updateFarmTimers(); } else renderCurrentTab(); },
      onToast: showToast, onOfflineModal: openOfflineModal, onGachaResult: openGachaResultModal, onChestResult: openChestResultModal,
      onSimpleModal: (title, html) => { openModal(`<div class="modal-head" style="background:#fff0d6"><h2>${title}</h2><button class="close-btn" id="modal-close">✕</button></div><p style="margin:10px 0;font-size:13px;line-height:1.55">${html}</p><button class="game-btn gold full" id="modal-ok">Đóng</button>`); $("modal-ok").addEventListener("click", closeModal); }
    });

    const drumBtn = $("btn-drum");
    drumBtn.addEventListener("pointerdown", () => { drumBtn.classList.remove("bonk"); void drumBtn.offsetWidth; drumBtn.classList.add("bonk"); GAME.tapDrum(); $("drum-combo-label").textContent = GAME.getDrumCombo() > 1 ? `COMBO x${GAME.getDrumCombo()}!` : "GÕ LIÊN TỤC!"; });
    $("battle-canvas").addEventListener("pointerdown", (e) => { const r = e.currentTarget.getBoundingClientRect(); GAME.tapDrum(e.clientX - r.left, e.clientY - r.top); });
    $("btn-speed").addEventListener("click", () => GAME.cycleSpeed());
    $("btn-autoboss").addEventListener("click", () => GAME.toggleAutoBoss());
    $("btn-go-boss").addEventListener("click", () => GAME.challengeBossManually());
    $("qf-1000").addEventListener("click", open1000Modal);
    $("qf-login").addEventListener("click", openLoginModal);
    $("qf-quest").addEventListener("click", openQuestModal);
    $("qf-shop").addEventListener("click", openShopModal);
    $("modal-overlay").addEventListener("click", (e) => { if (e.target === $("modal-overlay")) closeModal(); });
    document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
    renderCurrentTab();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
