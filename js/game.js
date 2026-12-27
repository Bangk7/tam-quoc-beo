/* ============================================================
   Tam Quốc Béo - Core Game Engine & State Manager (js/game.js)
   Handles save/load, offline AFK rewards, rAF combat loop,
   drum tap boost, gacha pity, 5-tier chests, tower & peach farm.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};
  const DATA = window.TQB.DATA;
  const ART = window.TQB.ART;
  const AUDIO = window.TQB.AUDIO;

  const SAVE_KEY = "tam_quoc_beo_save_v1";
  const MAX_OFFLINE_SEC = 12 * 3600;

  let state = null;
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastFrame = 0;
  let simTime = 0;
  let saveTimer = 0;
  let farmTickTimer = 0;
  let drumCombo = 0;
  let drumComboTimer = 0;
  let drumBuffTimer = 0; // gives up to +120% attack speed
  let drumShockwaves = [];
  let screenShake = 0;
  let particles = [];
  let floatingTexts = [];
  let projectiles = [];
  let ultBanner = null; // { name, heroId, timer }
  let pendingOfflineReward = null;
  let battleMode = "stage"; // "stage" | "tower"
  let activeTowerFloor = 1;
  let stageClearTimer = 0;
  let battleState = "fighting"; // "fighting" | "win_wait" | "lose_wait"
  let allies = [];
  let enemies = [];

  // UI hooks assigned by ui.js
  const hooks = {
    onStateChange: function () {},
    onToast: function () {},
    onOfflineModal: function () {},
    onGachaResult: function () {},
    onChestResult: function () {}
  };

  function defaultState() {
    const now = Date.now();
    return {
      version: 1,
      gold: 2500,
      baozi: 1800,
      jade: 600,
      tickets: 25,
      stage: 1,
      maxStage: 1,
      towerFloor: 1,
      speed: 1,
      autoBoss: true,
      soundOn: true,
      pityCam: 0,
      pityDo: 0,
      totalPulls: 0,
      totalDrumTaps: 0,
      chests: [5, 3, 2, 1, 0], // Lục, Lam, Tím, Cam, Đỏ
      heroes: {
        luu_bi: { level: 5, stars: 1, shards: 0 },
        truong_phi: { level: 5, stars: 1, shards: 0 },
        hoang_cai: { level: 3, stars: 1, shards: 0 },
        ha_hau_don: { level: 3, stars: 1, shards: 0 },
        hoa_da: { level: 3, stars: 1, shards: 0 }
      },
      // 5 slots: [0,1] front row, [2,3,4] back row
      lineup: ["truong_phi", "hoang_cai", "luu_bi", "ha_hau_don", "hoa_da"],
      farm: [
        { cropId: "lua_vang", readyAt: now - 1000 }, // 1 ready crop to teach!
        { cropId: "banh_bao_cay", readyAt: now + 15000 },
        { cropId: null, readyAt: 0 },
        { cropId: null, readyAt: 0 },
        { cropId: null, readyAt: 0 },
        { cropId: null, readyAt: 0 }
      ],
      redeemedCodes: {},
      lastSaveTime: now
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = Object.assign(base, parsed);
      merged.heroes = Object.assign({}, parsed.heroes || base.heroes);
      if (!Array.isArray(merged.chests) || merged.chests.length !== 5) merged.chests = [3, 2, 1, 0, 0];
      if (!Array.isArray(merged.lineup) || merged.lineup.length !== 5) merged.lineup = base.lineup;
      if (!Array.isArray(merged.farm) || merged.farm.length !== 6) merged.farm = base.farm;
      merged.redeemedCodes = parsed.redeemedCodes || {};
      // Ensure at least 1 hero owned
      if (Object.keys(merged.heroes).length === 0) {
        merged.heroes = base.heroes;
        merged.lineup = base.lineup;
      }
      return merged;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    if (!state) return;
    state.lastSaveTime = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {
      // Storage quota or restricted mode
    }
  }

  function resetAllData() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    state = defaultState();
    AUDIO.setEnabled(state.soundOn);
    battleMode = "stage";
    spawnBattle();
    saveState();
    hooks.onStateChange("full");
    hooks.onToast("Đã reset toàn bộ dữ liệu! Bắt đầu hành trình mới!");
  }

  function calcOfflineRewards() {
    const now = Date.now();
    const diffSec = Math.floor((now - (state.lastSaveTime || now)) / 1000);
    if (diffSec < 45) return; // Require at least 45s away to pop reward modal
    const capped = Math.min(diffSec, MAX_OFFLINE_SEC);
    const stageFactor = 1 + (state.stage - 1) * 0.35;
    const gold = Math.max(50, Math.round(capped * 2.4 * stageFactor));
    const baozi = Math.max(30, Math.round(capped * 1.5 * stageFactor));
    const jade = Math.floor(capped / 120);
    const tickets = Math.floor(capped / 300);
    const chests = capped >= 600 ? [Math.min(10, Math.floor(capped / 600)), Math.min(5, Math.floor(capped / 1800)), 0, 0, 0] : [0, 0, 0, 0, 0];
    pendingOfflineReward = { durationSec: capped, gold, baozi, jade, tickets, chests };
    hooks.onOfflineModal(pendingOfflineReward);
  }

  function claimOfflineRewards() {
    if (!pendingOfflineReward) return;
    const r = pendingOfflineReward;
    state.gold += r.gold;
    state.baozi += r.baozi;
    state.jade += r.jade;
    state.tickets += r.tickets;
    for (let i = 0; i < 5; i++) state.chests[i] += r.chests[i] || 0;
    pendingOfflineReward = null;
    AUDIO.playLevelUp();
    saveState();
    hooks.onStateChange("full");
    hooks.onToast(`Đã nhận thưởng AFK: +${DATA.formatNumber(r.gold)} Vàng, +${DATA.formatNumber(r.baozi)} Bánh Bao!`);
  }

  // --- Combat Setup ---
  function getCanvasSize() {
    if (!canvas) return { w: 400, h: 300 };
    return { w: canvas.clientWidth || 400, h: canvas.clientHeight || 300 };
  }

  function spawnBattle() {
    const { w, h } = getCanvasSize();
    const aura = DATA.getTeamAura(state.lineup);
    allies = [];
    enemies = [];
    projectiles = [];
    battleState = "fighting";
    stageClearTimer = 0;

    // Ally positions (front row = 0,1 ; back row = 2,3,4)
    const allySlots = [
      { x: w * 0.34, y: h * 0.72 },
      { x: w * 0.30, y: h * 0.87 },
      { x: w * 0.16, y: h * 0.67 },
      { x: w * 0.12, y: h * 0.79 },
      { x: w * 0.18, y: h * 0.92 }
    ];

    state.lineup.forEach((heroId, idx) => {
      if (!heroId || !state.heroes[heroId]) return;
      const owned = state.heroes[heroId];
      const base = DATA.HERO_MAP[heroId];
      const st = DATA.getHeroStats(heroId, owned.level, owned.stars);
      const maxHp = Math.round(st.maxHp * (1 + aura.hp));
      const atk = Math.round(st.atk * (1 + aura.atk));
      const def = Math.round(st.def * (1 + aura.def));
      allies.push({
        side: "ally",
        slot: idx,
        heroId,
        name: base.name,
        role: base.role,
        range: base.range,
        x: allySlots[idx].x,
        y: allySlots[idx].y,
        homeX: allySlots[idx].x,
        homeY: allySlots[idx].y,
        hp: maxHp,
        displayHp: maxHp,
        maxHp,
        atk,
        def,
        atkSpeed: st.atkSpeed,
        shield: 0,
        rage: 25,
        atkCooldown: 0.4 + idx * 0.18,
        attackAnim: 0,
        lunge: 0,
        hitFlash: 0,
        stunTimer: 0,
        buffAtkTimer: 0,
        buffHasteTimer: 0,
        dead: false,
        phase: Math.random() * 6
      });
    });

    // Enemy formation scaled to Stage or Tower floor
    const isTower = battleMode === "tower";
    const lvl = isTower ? activeTowerFloor : state.stage;
    const isBossStage = isTower ? (lvl % 5 === 0) : (lvl % 10 === 0);
    const scale = isTower
      ? Math.pow(1.22, lvl - 1) * 1.45
      : Math.pow(1.16, lvl - 1);

    const enemySlots = [
      { x: w * 0.66, y: h * 0.72 },
      { x: w * 0.70, y: h * 0.87 },
      { x: w * 0.84, y: h * 0.67 },
      { x: w * 0.88, y: h * 0.79 },
      { x: w * 0.82, y: h * 0.92 }
    ];

    const count = isBossStage ? 4 : Math.min(5, 2 + Math.floor((lvl + 1) / 2));
    for (let i = 0; i < count; i++) {
      const isBoss = isBossStage && i === 0;
      let tpl;
      if (isBoss) {
        const bIdx = Math.floor((lvl / (isTower ? 5 : 10) - 1)) % DATA.BOSSES.length;
        tpl = Object.assign({ isBoss: true }, DATA.BOSSES[Math.max(0, bIdx)]);
      } else {
        const eIdx = (lvl + i * 2) % DATA.ENEMIES.length;
        tpl = Object.assign({ isBoss: false }, DATA.ENEMIES[eIdx]);
      }
      const baseHp = (isBoss ? 1950 : 620) * scale;
      const baseAtk = (isBoss ? 115 : 54) * scale;
      const baseDef = (isBoss ? 36 : 16) * scale;
      const pos = isBoss ? { x: w * 0.72, y: h * 0.79 } : enemySlots[isBossStage ? i + 1 : i];
      enemies.push({
        side: "enemy",
        isBoss,
        template: tpl,
        name: tpl.name,
        range: (tpl.kind === "archer" || tpl.kind === "caster") ? "ranged" : "melee",
        x: pos.x,
        y: pos.y,
        homeX: pos.x,
        homeY: pos.y,
        hp: Math.round(baseHp),
        maxHp: Math.round(baseHp),
        atk: Math.round(baseAtk),
        def: Math.round(baseDef),
        atkSpeed: isBoss ? 0.88 : 0.78,
        shield: 0,
        atkCooldown: 0.9 + i * 0.28,
        attackAnim: 0,
        lunge: 0,
        hitFlash: 0,
        stunTimer: 0,
        burnTimer: 0,
        slowTimer: 0,
        dead: false,
        phase: Math.random() * 6
      });
    }
  }

  function addFloatingText(x, y, text, color, size, isCrit) {
    floatingTexts.push({
      x: x + (Math.random() - 0.5) * 20,
      y,
      vy: isCrit ? -68 : -46,
      text,
      color: color || "#ffffff",
      size: size || 16,
      isCrit: !!isCrit,
      life: 0.85,
      maxLife: 0.85
    });
  }

  function spawnParticles(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (speed || 100) * (0.4 + Math.random() * 0.8);
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 3 + Math.random() * 4.5,
        color: Array.isArray(color) ? color[i % color.length] : color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function applyDamage(target, rawDmg, isCrit, labelOverride, source) {
    if (!target || target.dead) return 0;
    const defMit = target.def / (target.def + 220);
    let dmg = Math.max(8, Math.round(rawDmg * (1 - defMit) * (0.92 + Math.random() * 0.16)));
    if (isCrit) dmg = Math.round(dmg * 1.75);

    if (target.shield > 0) {
      const absorb = Math.min(target.shield, dmg);
      target.shield -= absorb;
      dmg -= absorb;
    }

    target.hp = Math.max(0, target.hp - dmg);
    target.hitFlash = 0.88;
    screenShake = Math.max(screenShake, isCrit ? 6.0 : 2.2);

    const txtColor = target.side === "enemy" ? (isCrit ? "#ffe14d" : "#fff8e8") : "#ff7373";
    const prefix = isCrit ? "CRIT! " : (labelOverride ? labelOverride + " " : "");
    addFloatingText(target.x, target.y - 78, prefix + "-" + DATA.formatNumber(dmg), txtColor, isCrit ? 16.5 : 13, isCrit, target.side);
    spawnParticles(target.x, target.y - 40, isCrit ? ["#ffd43b", "#ff595e", "#fff"] : ["#fff3d1", "#ffb703"], isCrit ? 10 : 5, isCrit ? 145 : 85);
    if (source && source.side === "ally") AUDIO.playHit(isCrit);

    if (target.hp <= 0) {
      target.dead = true;
      target.hitFlash = 0;
      spawnParticles(target.x, target.y - 30, ["#ffe066", "#ff922b", "#ffffff"], 12, 130);
      if (target.side === "enemy") {
        const bonusGold = Math.round((target.isBoss ? 120 : 28) * (1 + state.stage * 0.15));
        state.gold += bonusGold;
        addFloatingText(target.x, target.y - 54, "+" + bonusGold + " Vàng", "#ffd43b", 12, false, "enemy");
      }
    }
    return dmg;
  }

  function healUnit(target, amt) {
    if (!target || target.dead) return;
    const real = Math.round(Math.min(target.maxHp - target.hp, amt));
    if (real <= 0) return;
    target.hp += real;
    if (target.displayHp !== undefined && target.displayHp < target.hp) target.displayHp = target.hp;
    addFloatingText(target.x, target.y - 80, "HỒI +" + DATA.formatNumber(real), "#5ef59b", 13.5, false, "ally");
    drumShockwaves.push({ x: target.x, y: target.y - 6, r: 6, maxR: 38, life: 0.45, color: "#5ef59b" });
    spawnParticles(target.x, target.y - 42, ["#52f28f", "#d9ffe6"], 6, 70);
  }

  function pickTarget(list, mode) {
    const alive = list.filter((u) => !u.dead);
    if (alive.length === 0) return null;
    if (mode === "lowest") {
      return alive.sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
    }
    // Prefer closest x to center
    return alive.sort((a, b) => Math.abs(a.x - (getCanvasSize().w / 2)) - Math.abs(b.x - (getCanvasSize().w / 2)))[0];
  }

  function triggerHeroUlt(unit) {
    const base = DATA.HERO_MAP[unit.heroId];
    if (!base) return;
    const aliveEnemies = enemies.filter((e) => !e.dead);
    const aliveAllies = allies.filter((a) => !a.dead);
    if (aliveEnemies.length === 0) return;

    unit.rage = 0;
    unit.attackAnim = 1.0;
    unit.lunge = 1.0;
    screenShake = Math.max(screenShake, 9);
    ultBanner = { name: base.ultName, heroName: base.name, heroId: base.id, color: DATA.FACTIONS[base.faction].color, timer: 1.5 };
    AUDIO.playUlt();

    const atkNow = unit.atk * (unit.buffAtkTimer > 0 ? 1.25 : 1);
    const type = base.ultType;

    if (type === "team_heal_buff") {
      aliveAllies.forEach((a) => {
        healUnit(a, a.maxHp * base.ultPower);
        a.buffAtkTimer = 5.0;
      });
      addFloatingText(unit.x, unit.y - 90, "HỒI MÁU + BUFF CÔNG!", "#7ef9b2", 15, true);
    } else if (type === "team_heal_haste") {
      aliveAllies.forEach((a) => {
        healUnit(a, a.maxHp * base.ultPower);
        a.buffHasteTimer = 4.5;
      });
      addFloatingText(unit.x, unit.y - 90, "TRÀ CHANH TỐC ĐÁNH!", "#ffd43b", 15, true);
    } else if (type === "aoe_stun_shield") {
      unit.shield += Math.round(unit.maxHp * 0.25);
      aliveEnemies.forEach((e) => {
        applyDamage(e, atkNow * base.ultPower, Math.random() < 0.25, "HÉT!", unit);
        e.stunTimer = Math.max(e.stunTimer, 2.2);
      });
    } else if (type === "shield_slam") {
      unit.shield += Math.round(unit.maxHp * 0.35);
      aliveEnemies.slice(0, 3).forEach((e) => applyDamage(e, atkNow * base.ultPower, false, "BỤNG MỠ!", unit));
    } else if (type === "cleave_crit") {
      aliveEnemies.slice(0, 2).forEach((e) => applyDamage(e, atkNow * base.ultPower, true, "CHÉM!", unit));
    } else if (type === "multi_strike") {
      const target = pickTarget(enemies);
      for (let i = 0; i < 4; i++) {
        if (target && !target.dead) applyDamage(target, atkNow * (base.ultPower / 4), i === 3, i === 3 ? "XUYÊN!" : "CHỌC!", unit);
      }
      healUnit(unit, unit.maxHp * 0.15);
    } else if (type === "aoe_storm") {
      aliveEnemies.forEach((e) => {
        applyDamage(e, atkNow * base.ultPower, Math.random() < 0.3, "BÃO BỤI!", unit);
        e.slowTimer = 4.0;
      });
      spawnParticles(getCanvasSize().w * 0.72, getCanvasSize().h * 0.72, ["#ffffff", "#a8f0c0", "#7ec850"], 20, 180);
    } else if (type === "aoe_buff") {
      aliveAllies.forEach((a) => { a.buffAtkTimer = 5.0; });
      aliveEnemies.forEach((e) => applyDamage(e, atkNow * base.ultPower, Math.random() < 0.28, "HA HA HA!", unit));
    } else if (type === "aoe_drain") {
      let total = 0;
      aliveEnemies.forEach((e) => { total += applyDamage(e, atkNow * base.ultPower, false, "ĐỘC!", unit); });
      aliveAllies.forEach((a) => healUnit(a, (total * 0.18) / Math.max(1, aliveAllies.length)));
    } else if (type === "lifesteal_hit") {
      const t = pickTarget(enemies);
      if (t) {
        const dealt = applyDamage(t, atkNow * base.ultPower, true, "NUỐT ĐÒN!", unit);
        healUnit(unit, dealt * 0.35);
      }
    } else if (type === "aoe_burn") {
      aliveEnemies.forEach((e) => {
        applyDamage(e, atkNow * base.ultPower, Math.random() < 0.3, "NƯỚNG!", unit);
        e.burnTimer = 4.0;
      });
      spawnParticles(getCanvasSize().w * 0.72, getCanvasSize().h * 0.74, ["#ff595e", "#ff922b", "#ffe066"], 22, 160);
    } else if (type === "coin_slash") {
      const t = pickTarget(enemies);
      if (t) applyDamage(t, atkNow * base.ultPower, true, "CƯỚP TIỀN!", unit);
      const bonus = Math.round(90 + state.stage * 18);
      state.gold += bonus;
      addFloatingText(unit.x, unit.y - 84, "+" + bonus + " Vàng!", "#ffd43b", 16, true);
      AUDIO.playCoin();
    } else if (type === "lu_bo_smash") {
      aliveEnemies.forEach((e) => applyDamage(e, atkNow * base.ultPower * (e.isBoss ? 1.15 : 0.9), true, "VẢ BAY!", unit));
      spawnParticles(getCanvasSize().w * 0.72, getCanvasSize().h * 0.75, ["#e82c42", "#ffd43b", "#fff"], 28, 220);
    } else if (type === "charm_heal") {
      aliveEnemies.forEach((e) => {
        applyDamage(e, atkNow * 1.4, false, "MÊ MẨN!", unit);
        e.stunTimer = Math.max(e.stunTimer, 1.8);
      });
      aliveAllies.forEach((a) => healUnit(a, a.maxHp * base.ultPower));
    } else if (type === "belly_flop") {
      aliveEnemies.forEach((e) => {
        applyDamage(e, atkNow * base.ultPower, false, "ĐÈ BẸP!", unit);
        e.stunTimer = Math.max(e.stunTimer, 1.5);
      });
    } else if (type === "coin_rain") {
      aliveEnemies.forEach((e) => applyDamage(e, atkNow * base.ultPower, false, "TIỀN ĐÈ!", unit));
      const bonus = Math.round(60 + state.stage * 12);
      state.gold += bonus;
      spawnParticles(getCanvasSize().w * 0.72, getCanvasSize().h * 0.65, ["#ffd43b", "#ffe066"], 20, 140);
    }
  }

  // --- Drum Tap ("Gõ Trống Trận" / Gõ Mõ style!) ---
  function tapDrum(canvasX, canvasY) {
    AUDIO.unlock();
    drumCombo = Math.min(99, drumCombo + 1);
    drumComboTimer = 2.6;
    drumBuffTimer = Math.min(6.0, drumBuffTimer + 1.8);
    state.totalDrumTaps = (state.totalDrumTaps || 0) + 1;
    AUDIO.playDrum(drumCombo);

    const { w, h } = getCanvasSize();
    const sx = canvasX || w * 0.5;
    const sy = canvasY || h * 0.68;
    drumShockwaves.push({ x: sx, y: sy, r: 10, maxR: Math.max(w, h) * 0.55, life: 0.45 });
    screenShake = Math.max(screenShake, 3.8);

    // Pop resources every tap!
    const goldGain = Math.max(8, Math.round((12 + state.stage * 5) * (1 + Math.min(1, drumCombo * 0.04))));
    state.gold += goldGain;
    let extraTxt = "+" + goldGain + " Vàng";
    if (state.totalDrumTaps % 5 === 0) {
      const bz = Math.max(6, Math.round(8 + state.stage * 3));
      state.baozi += bz;
      extraTxt = "+" + bz + " Bánh Bao!";
    }
    if (Math.random() < 0.06) {
      state.jade += 5;
      extraTxt = "+5 Ngọc!";
      AUDIO.playCoin();
    } else if (Math.random() < 0.03) {
      state.chests[0] += 1;
      extraTxt = "+1 Rương Lục!";
      AUDIO.playCoin();
    }

    const dw = DATA.DRUM_WORDS[Math.floor(Math.random() * DATA.DRUM_WORDS.length)];
    addFloatingText(sx, sy - 22, `${dw} ${extraTxt}`, "#ffe066", 16, drumCombo % 10 === 0);

    // Deal bonus shockwave damage to front enemy!
    if (battleState === "fighting") {
      const front = pickTarget(enemies);
      if (front && !front.dead) {
        const teamAtk = allies.reduce((s, a) => s + (a.dead ? 0 : a.atk), 0);
        const drumDmg = Math.max(15, Math.round(teamAtk * 0.14));
        front.hp = Math.max(0, front.hp - drumDmg);
        front.hitFlash = 0.6;
        addFloatingText(front.x, front.y - 54, "-" + DATA.formatNumber(drumDmg), "#ffae2b", 13, false);
        if (front.hp <= 0) {
          front.dead = true;
          spawnParticles(front.x, front.y - 30, ["#ffe066", "#ff922b"], 10, 120);
        }
      }
      // Small rage boost to allies!
      allies.forEach((a) => { if (!a.dead) a.rage = Math.min(100, a.rage + 3.5); });
    }

    hooks.onStateChange("hud");
  }

  // --- Stage & Tower Transitions ---
  function onBattleWon() {
    AUDIO.playWin();
    const { w, h } = getCanvasSize();
    spawnParticles(w * 0.5, h * 0.45, ["#ffd43b", "#ff6b6b", "#52f28f", "#74c0fc", "#f783ac"], 32, 220);

    if (battleMode === "tower") {
      const floor = activeTowerFloor;
      const baozi = Math.round(220 * Math.pow(1.16, floor - 1));
      const jade = 25 + floor * 5;
      const tickets = floor % 5 === 0 ? 5 : 1;
      state.baozi += baozi;
      state.jade += jade;
      state.tickets += tickets;
      if (floor >= state.towerFloor) state.towerFloor = floor + 1;
      activeTowerFloor = state.towerFloor;
      addFloatingText(w * 0.5, h * 0.35, `VƯỢT TẦNG ${floor}! +${baozi} Bao, +${jade} Ngọc`, "#ffe066", 17, true);
      hooks.onToast(`Tháp Tước Đài tầng ${floor} hoàn tất! +${DATA.formatNumber(baozi)} Bánh Bao, +${jade} Ngọc, +${tickets} Lệnh Bài!`);
      // Give a bonus chest every 3 floors
      if (floor % 3 === 0) {
        const tier = Math.min(4, Math.floor(floor / 6) + 1);
        state.chests[tier] += 1;
      }
      battleMode = "stage";
      saveState();
      hooks.onStateChange("full");
      return;
    }

    // Main stage clear rewards (generous gacha tickets for Tây Du Béo joy!)
    const st = state.stage;
    const isBoss = st % 10 === 0;
    const gold = Math.round((150 + st * 48) * (isBoss ? 2.5 : 1));
    const baozi = Math.round((100 + st * 32) * (isBoss ? 2.2 : 1));
    const jade = isBoss ? 60 : (st % 3 === 0 ? 15 : 5);
    const tickets = isBoss ? 10 : (st % 2 === 0 ? 3 : 2);
    state.gold += gold;
    state.baozi += baozi;
    state.jade += jade;
    state.tickets += tickets;

    // Drop a chest every stage!
    const chestTier = isBoss ? Math.min(4, 2 + Math.floor(st / 20)) : (st % 5 === 0 ? 2 : (Math.random() < 0.4 ? 1 : 0));
    state.chests[chestTier] += isBoss ? 2 : 1;

    addFloatingText(w * 0.5, h * 0.35, `QUA ẢI ${st}! +${tickets} Vé +1 ${DATA.CHEST_TIERS[chestTier].short}`, "#ffe066", 17, true);

    const nextStage = st + 1;
    const nextIsBoss = nextStage % 10 === 0;
    if (!nextIsBoss || state.autoBoss) {
      state.stage = nextStage;
      if (state.stage > state.maxStage) state.maxStage = state.stage;
    }
    saveState();
    hooks.onStateChange("hud");
  }

  function onBattleLost() {
    AUDIO.playLose();
    const { w, h } = getCanvasSize();
    if (battleMode === "tower") {
      addFloatingText(w * 0.5, h * 0.38, "THUA TẦNG THÁP! NÂNG CẤP TƯỚNG NHÉ", "#ff6b6b", 16, true);
      battleMode = "stage";
      hooks.onToast("Thất bại ở Tháp Tước Đài — hãy nâng cấp tướng hoặc thử đội hình mới!");
      hooks.onStateChange("full");
    } else {
      addFloatingText(w * 0.5, h * 0.38, "BỊ ĐÁNH NGẤT! TỰ THỬ LẠI ẢI NÀY...", "#ff6b6b", 16, true);
    }
  }

  function challengeBossManually() {
    AUDIO.unlock();
    AUDIO.playClick();
    if (battleMode !== "stage") battleMode = "stage";
    if (state.stage % 10 !== 0) {
      state.stage = Math.min(state.maxStage + 1, Math.ceil(state.stage / 10) * 10);
    }
    spawnBattle();
    hooks.onStateChange("full");
  }

  function startTowerBattle() {
    AUDIO.unlock();
    AUDIO.playClick();
    battleMode = "tower";
    activeTowerFloor = state.towerFloor;
    spawnBattle();
    hooks.onStateChange("full");
    hooks.onToast(`Bắt đầu leo Tháp Tước Đài - Tầng ${activeTowerFloor}!`);
  }

  // --- rAF Update & Render Loop ---
  function updateSimulation(rawDt) {
    const dt = Math.min(0.05, rawDt);
    simTime += dt;
    const speedDt = dt * (state ? state.speed : 1);

    if (drumComboTimer > 0) {
      drumComboTimer -= dt;
      if (drumComboTimer <= 0) drumCombo = 0;
    }
    if (drumBuffTimer > 0) drumBuffTimer = Math.max(0, drumBuffTimer - dt);
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 24);
    if (ultBanner) {
      ultBanner.timer -= dt;
      if (ultBanner.timer <= 0) ultBanner = null;
    }

    // Periodic save & farm countdown sync
    saveTimer += dt;
    if (saveTimer >= 6) {
      saveTimer = 0;
      saveState();
    }
    farmTickTimer += dt;
    if (farmTickTimer >= 1) {
      farmTickTimer = 0;
      hooks.onStateChange("farm_tick");
    }

    // Drum shockwaves
    for (let i = drumShockwaves.length - 1; i >= 0; i--) {
      const s = drumShockwaves[i];
      s.life -= dt;
      s.r += (s.maxR - s.r) * Math.min(1, dt * 8);
      if (s.life <= 0) drumShockwaves.splice(i, 1);
    }

    // Particles & floating texts
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      ft.vy *= 0.94;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i];
      pr.t += speedDt * 3.2;
      pr.x = pr.x0 + (pr.x1 - pr.x0) * pr.t;
      pr.y = pr.y0 + (pr.y1 - pr.y0) * pr.t - Math.sin(pr.t * Math.PI) * 32;
      if (pr.t >= 1) {
        if (pr.target && !pr.target.dead) {
          applyDamage(pr.target, pr.dmg, pr.isCrit, null, pr.source);
        }
        projectiles.splice(i, 1);
      }
    }

    // Combat AI
    if (battleState === "fighting") {
      const aliveAllies = allies.filter((a) => !a.dead);
      const aliveEnemies = enemies.filter((e) => !e.dead);

      if (aliveEnemies.length === 0) {
        battleState = "win_wait";
        stageClearTimer = 1.15;
        onBattleWon();
        return;
      }
      if (aliveAllies.length === 0) {
        battleState = "lose_wait";
        stageClearTimer = 1.4;
        onBattleLost();
        return;
      }

      const drumHaste = drumBuffTimer > 0 ? Math.min(2.2, 1 + drumCombo * 0.05 + 0.35) : 1;

      allies.forEach((u) => {
        if (u.dead) return;
        if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt * 4);
        if (u.attackAnim > 0) u.attackAnim = Math.max(0, u.attackAnim - speedDt * 3.6);
        if (u.lunge > 0) u.lunge = Math.max(0, u.lunge - speedDt * 4.0);
        if (u.buffAtkTimer > 0) u.buffAtkTimer = Math.max(0, u.buffAtkTimer - speedDt);
        if (u.buffHasteTimer > 0) u.buffHasteTimer = Math.max(0, u.buffHasteTimer - speedDt);
        if (u.stunTimer > 0) { u.stunTimer -= speedDt; return; }

        const totalHaste = drumHaste * (u.buffHasteTimer > 0 ? 1.3 : 1);
        u.atkCooldown -= speedDt * u.atkSpeed * totalHaste;

        if (u.rage >= 100) {
          triggerHeroUlt(u);
          u.atkCooldown = 0.7;
          return;
        }
        if (u.atkCooldown <= 0) {
          const target = pickTarget(enemies);
          if (!target) return;
          u.atkCooldown = 1.05;
          u.attackAnim = 1.0;
          u.lunge = u.range === "melee" ? 1.0 : 0.3;
          u.rage = Math.min(100, u.rage + 18);
          const isCrit = Math.random() < 0.18;
          const dmg = u.atk * (u.buffAtkTimer > 0 ? 1.25 : 1);
          if (u.range === "ranged") {
            projectiles.push({
              x0: u.x + 14, y0: u.y - 36,
              x1: target.x, y1: target.y - 36,
              x: u.x, y: u.y - 36, t: 0,
              color: DATA.FACTIONS[DATA.HERO_MAP[u.heroId].faction].color,
              target, dmg, isCrit, source: u
            });
          } else {
            applyDamage(target, dmg, isCrit, null, u);
          }
        }
      });

      enemies.forEach((e) => {
        if (e.dead) return;
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 4);
        if (e.attackAnim > 0) e.attackAnim = Math.max(0, e.attackAnim - speedDt * 3.4);
        if (e.lunge > 0) e.lunge = Math.max(0, e.lunge - speedDt * 3.8);
        if (e.burnTimer > 0) {
          e.burnTimer -= speedDt;
          if (Math.random() < speedDt * 1.5) {
            applyDamage(e, e.maxHp * 0.035, false, "CHÁY!", null);
          }
        }
        if (e.slowTimer > 0) e.slowTimer -= speedDt;
        if (e.stunTimer > 0) { e.stunTimer -= speedDt; return; }

        const slowFactor = e.slowTimer > 0 ? 0.65 : 1;
        e.atkCooldown -= speedDt * e.atkSpeed * slowFactor;
        if (e.atkCooldown <= 0) {
          const target = pickTarget(allies);
          if (!target) return;
          e.atkCooldown = 1.35;
          e.attackAnim = 1.0;
          e.lunge = e.range === "melee" ? 1.0 : 0.3;
          const isCrit = e.isBoss && Math.random() < 0.2;
          if (e.range === "ranged") {
            projectiles.push({
              x0: e.x - 14, y0: e.y - 34,
              x1: target.x, y1: target.y - 36,
              x: e.x, y: e.y - 34, t: 0,
              color: "#ff595e", target, dmg: e.atk, isCrit, source: e
            });
          } else {
            applyDamage(target, e.atk, isCrit, null, e);
          }
        }
      });
    } else {
      stageClearTimer -= dt;
      if (stageClearTimer <= 0) {
        spawnBattle();
        hooks.onStateChange("hud");
      }
    }
  }

  function renderArena() {
    if (!canvas || !ctx) return;
    const { w, h } = getCanvasSize();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const allySlots = [
        { x: w * 0.34, y: h * 0.72 }, { x: w * 0.30, y: h * 0.87 },
        { x: w * 0.16, y: h * 0.67 }, { x: w * 0.12, y: h * 0.79 }, { x: w * 0.18, y: h * 0.92 }
      ];
      allies.forEach((u) => {
        if (allySlots[u.slot]) { u.x = allySlots[u.slot].x; u.y = allySlots[u.slot].y; u.homeX = u.x; u.homeY = u.y; }
      });
      const enemySlots = [
        { x: w * 0.66, y: h * 0.72 }, { x: w * 0.70, y: h * 0.87 },
        { x: w * 0.84, y: h * 0.67 }, { x: w * 0.88, y: h * 0.79 }, { x: w * 0.82, y: h * 0.92 }
      ];
      enemies.forEach((e, idx) => {
        const pos = e.isBoss ? { x: w * 0.72, y: h * 0.79 } : (enemySlots[idx] || enemySlots[0]);
        e.x = pos.x; e.y = pos.y; e.homeX = pos.x; e.homeY = pos.y;
      });
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Apply micro screen shake
    if (screenShake > 0.2) {
      ctx.translate((Math.random() - 0.5) * screenShake * 2, (Math.random() - 0.5) * screenShake * 1.4);
    }

    const theme = battleMode === "tower"
      ? DATA.ARENA_THEMES[3]
      : DATA.getStageTheme(state.stage);
    ART.drawBackground(ctx, w, h, theme, simTime);

    // Shockwave / Heal / Ult aura rings
    drumShockwaves.forEach((s) => {
      const alpha = Math.max(0, s.life / 0.45);
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = s.color || "#ffe066";
      ctx.lineWidth = 3.5 * alpha + 1;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.r, s.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Depth sort all units by Y coordinate
    const allUnits = allies.concat(enemies).sort((a, b) => a.y - b.y);
    allUnits.forEach((u) => {
      const compact = h < 185;
      const scale = (compact ? 0.70 : 0.84) + ((u.y / h) - 0.65) * 0.42;
      if (u.side === "ally") {
        ART.drawHero(ctx, u.heroId, u.x, u.y, scale, {
          time: simTime,
          phase: u.phase,
          attackAnim: u.attackAnim,
          lunge: u.lunge,
          hitFlash: u.hitFlash,
          dead: u.dead,
          hasShield: u.shield > 0
        });
      } else {
        ART.drawEnemy(ctx, u.template, u.x, u.y, scale, {
          time: simTime,
          phase: u.phase,
          attackAnim: u.attackAnim,
          lunge: u.lunge,
          hitFlash: u.hitFlash,
          dead: u.dead
        });
      }

      // Sleek rounded HP bar with delayed trailing drain bar!
      if (!u.dead) {
        const bw = u.isBoss ? 66 : 44;
        const bx = u.x - bw / 2;
        const by = Math.max(38, u.y - (u.isBoss ? 109 : 87) * scale);
        const hpPct = Math.max(0, u.hp / u.maxHp);
        const dispPct = Math.max(hpPct, Math.min(1, (u.displayHp || u.hp) / u.maxHp));

        // Dark rounded frame
        ctx.fillStyle = "rgba(32,18,12,0.88)";
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(bx - 1.5, by - 1.5, bw + 3, 7.5, 4) : ctx.rect(bx - 1.5, by - 1.5, bw + 3, 7.5);
        ctx.fill();
        // Delayed trailing drain bar (warm white/yellow)
        ctx.fillStyle = "#fff1a8";
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(bx, by, bw * dispPct, 4.5, 2.5) : ctx.rect(bx, by, bw * dispPct, 4.5);
        ctx.fill();
        // Real HP fill gradient
        const hpCol = ctx.createLinearGradient(bx, by, bx, by + 4.5);
        if (u.side === "ally") { hpCol.addColorStop(0, "#75ffaa"); hpCol.addColorStop(1, "#22b058"); }
        else if (u.isBoss) { hpCol.addColorStop(0, "#ff7885"); hpCol.addColorStop(1, "#cc182a"); }
        else { hpCol.addColorStop(0, "#ff9078"); hpCol.addColorStop(1, "#d9382e"); }
        ctx.fillStyle = hpCol;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(bx, by, bw * hpPct, 4.5, 2.5) : ctx.rect(bx, by, bw * hpPct, 4.5);
        ctx.fill();
        if (u.shield > 0) {
          ctx.fillStyle = "rgba(116,210,255,0.9)";
          ctx.fillRect(bx, by, bw * Math.min(1, u.shield / u.maxHp), 2);
        }
        // Thin glowing rage bar for allies
        if (u.side === "ally") {
          ctx.fillStyle = "rgba(32,18,12,0.85)";
          ctx.fillRect(bx, by + 6, bw, 3.2);
          ctx.fillStyle = u.rage >= 85 ? "#fff07a" : "#f5b82e";
          ctx.fillRect(bx + 0.5, by + 6.6, (bw - 1) * (u.rage / 100), 2);
        }
        if (u.stunTimer > 0) {
          ctx.font = "bold 10.5px sans-serif";
          ctx.textAlign = "center";
          ctx.strokeStyle = "#2b1a12"; ctx.lineWidth = 2.5;
          ctx.strokeText("★ CHOÁNG ★", u.x, by - 5);
          ctx.fillStyle = "#ffe066";
          ctx.fillText("★ CHOÁNG ★", u.x, by - 5);
        }
      }
    });

    // Glowing projectiles with soft trail
    projectiles.forEach((pr) => {
      ctx.save();
      const grad = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, 11);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.5, pr.color || "#ffd43b");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fffdf5";
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Particles
    particles.forEach((p) => {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Refined diagonal floating damage numbers (clamped below top HUD overlay!)
    floatingTexts.forEach((ft) => {
      const a = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.45));
      const drawY = Math.max(46, ft.y);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `900 ${ft.size}px "Baloo 2", "Be Vietnam Pro", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1.5;
      ctx.lineWidth = ft.isCrit ? 3.8 : 2.8;
      ctx.strokeStyle = "#2b160e";
      ctx.strokeText(ft.text, ft.x, drawY);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, drawY);
      ctx.restore();
    });

    // Ultimate Skill Comic Banner
    if (ultBanner) {
      const alpha = Math.min(1, ultBanner.timer * 2.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ultBanner.color;
      ctx.strokeStyle = "#2b1a12";
      ctx.lineWidth = 3;
      ctx.fillRect(0, h * 0.17, w, 38);
      ctx.strokeRect(-2, h * 0.17, w + 4, 38);
      ctx.font = `900 15px "Baloo 2", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff8dc";
      ctx.strokeText(`⚡ ${ultBanner.heroName}: ${ultBanner.name}!`, w * 0.5, h * 0.17 + 25);
      ctx.fillText(`⚡ ${ultBanner.heroName}: ${ultBanner.name}!`, w * 0.5, h * 0.17 + 25);
      ctx.restore();
    }

    // Drum Speed Buff Badge on top-left of canvas
    if (drumBuffTimer > 0) {
      const pct = Math.min(120, drumCombo * 5 + 35);
      const label = `🔥 Tốc +${pct}% (x${drumCombo})`;
      ctx.save();
      ctx.font = "800 12px system-ui, sans-serif";
      const tw = ctx.measureText(label).width;
      const bw = Math.ceil(tw + 20);
      ctx.fillStyle = "#d9383a";
      ctx.strokeStyle = "#2b1a12";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(10, 44, bw, 24, 12) : ctx.rect(10, 44, bw, 24);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffe066";
      ctx.textAlign = "left";
      ctx.fillText(label, 20, 60);
      ctx.restore();
    }

    ctx.restore();
  }

  function loop(ts) {
    if (!lastFrame) lastFrame = ts;
    const rawDt = (ts - lastFrame) / 1000;
    lastFrame = ts;
    updateSimulation(rawDt);
    renderArena();
    rafId = requestAnimationFrame(loop);
  }

  // --- Hero Progression ---
  function levelUpHero(heroId, mode) {
    const owned = state.heroes[heroId];
    if (!owned) return false;
    AUDIO.unlock();
    const tries = mode === "max" ? 200 : mode === "x10" ? 10 : 1;
    let upgraded = 0;
    for (let i = 0; i < tries; i++) {
      const cost = DATA.getLevelUpCost(owned.level);
      if (state.gold >= cost.gold && state.baozi >= cost.baozi) {
        state.gold -= cost.gold;
        state.baozi -= cost.baozi;
        owned.level += 1;
        upgraded++;
      } else {
        break;
      }
    }
    if (upgraded > 0) {
      AUDIO.playLevelUp();
      spawnBattleIfInLineup(heroId);
      saveState();
      hooks.onStateChange("full");
      hooks.onToast(`Đã nâng ${DATA.HERO_MAP[heroId].name} lên Lv.${owned.level}! (+${upgraded})`);
      return true;
    }
    hooks.onToast("Không đủ Vàng hoặc Bánh Bao! Gõ trống hoặc qua ải nhé!");
    return false;
  }

  function starUpHero(heroId) {
    const owned = state.heroes[heroId];
    if (!owned) return false;
    const req = DATA.getStarUpCost(owned.stars);
    if (!req) {
      hooks.onToast("Tướng đã đạt cấp Sao tối đa!");
      return false;
    }
    if ((owned.shards || 0) < req) {
      hooks.onToast(`Cần ${req} mảnh để tăng sao (hiện có ${owned.shards || 0})!`);
      return false;
    }
    owned.shards -= req;
    owned.stars += 1;
    AUDIO.playChestOpen(4);
    spawnBattleIfInLineup(heroId);
    saveState();
    hooks.onStateChange("full");
    hooks.onToast(`Chúc mừng! ${DATA.HERO_MAP[heroId].name} đã đột phá ${owned.stars}★!`);
    return true;
  }

  function spawnBattleIfInLineup(heroId) {
    if (state.lineup.includes(heroId)) spawnBattle();
  }

  function setLineupSlot(slotIdx, heroId) {
    if (slotIdx < 0 || slotIdx > 4) return;
    if (heroId && !state.heroes[heroId]) return;
    const existingIdx = state.lineup.indexOf(heroId);
    if (existingIdx !== -1 && existingIdx !== slotIdx) {
      // Swap positions
      state.lineup[existingIdx] = state.lineup[slotIdx];
    }
    state.lineup[slotIdx] = heroId;
    AUDIO.playClick();
    spawnBattle();
    saveState();
    hooks.onStateChange("full");
  }

  function autoBestLineup() {
    const ownedIds = Object.keys(state.heroes);
    ownedIds.sort((a, b) => {
      const pa = DATA.getHeroPower(a, state.heroes[a].level, state.heroes[a].stars);
      const pb = DATA.getHeroPower(b, state.heroes[b].level, state.heroes[b].stars);
      return pb - pa;
    });
    const top5 = ownedIds.slice(0, 5);
    // Put tanks in front slots [0,1]
    const tanks = top5.filter((id) => DATA.HERO_MAP[id].role === "tank");
    const others = top5.filter((id) => DATA.HERO_MAP[id].role !== "tank");
    const arranged = tanks.concat(others);
    while (arranged.length < 5) arranged.push(null);
    state.lineup = arranged.slice(0, 5);
    AUDIO.playLevelUp();
    spawnBattle();
    saveState();
    hooks.onStateChange("full");
    hooks.onToast("Đã tự động xếp đội hình mạnh nhất!");
  }

  // --- Hotpot Gacha (Nồi Lẩu Tam Quốc) ---
  function rollRarityWithPity() {
    state.pityCam += 1;
    state.pityDo += 1;
    if (state.pityDo >= DATA.GACHA_CONFIG.pityDo) {
      state.pityDo = 0;
      state.pityCam = 0;
      return 4;
    }
    if (state.pityCam >= DATA.GACHA_CONFIG.pityCam) {
      state.pityCam = 0;
      const r = Math.random() < 0.22 ? 4 : 3;
      if (r === 4) state.pityDo = 0;
      return r;
    }
    const roll = Math.random();
    let acc = 0;
    for (let i = 0; i < DATA.GACHA_CONFIG.rates.length; i++) {
      acc += DATA.GACHA_CONFIG.rates[i];
      if (roll <= acc) {
        if (i === 4) { state.pityDo = 0; state.pityCam = 0; }
        else if (i === 3) { state.pityCam = 0; }
        return i;
      }
    }
    return 0;
  }

  function pullGacha(count, useJade) {
    AUDIO.unlock();
    const n = count === 10 ? 10 : 1;
    if (useJade) {
      const cost = n * DATA.GACHA_CONFIG.jadeCostPerPull;
      if (state.jade < cost) {
        hooks.onToast(`Không đủ Kỳ Môn Ngọc (cần ${cost})!`);
        return null;
      }
      state.jade -= cost;
    } else {
      if (state.tickets < n) {
        hooks.onToast(`Không đủ Lệnh Bài Chiêu Mộ (cần ${n})!`);
        return null;
      }
      state.tickets -= n;
    }

    const results = [];
    let bestRarity = 0;
    for (let i = 0; i < n; i++) {
      const rarity = rollRarityWithPity();
      bestRarity = Math.max(bestRarity, rarity);
      const pool = DATA.HEROES.filter((h) => h.rarity === rarity);
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      state.totalPulls += 1;

      if (state.heroes[chosen.id]) {
        const shards = DATA.RARITIES[rarity].shardDup;
        state.heroes[chosen.id].shards = (state.heroes[chosen.id].shards || 0) + shards;
        results.push({ heroId: chosen.id, rarity, isNew: false, shards });
      } else {
        state.heroes[chosen.id] = { level: 1, stars: 1, shards: 0 };
        results.push({ heroId: chosen.id, rarity, isNew: true, shards: 0 });
      }
    }

    AUDIO.playChestOpen(bestRarity);
    saveState();
    hooks.onStateChange("full");
    hooks.onGachaResult(results, bestRarity);
    return results;
  }

  // --- 5-Tier Chest Opening ---
  function randRange(arr) {
    return arr[0] + Math.floor(Math.random() * (arr[1] - arr[0] + 1));
  }

  function openChest(tierIdx, count) {
    AUDIO.unlock();
    const avail = state.chests[tierIdx] || 0;
    if (avail <= 0) {
      hooks.onToast("Không có rương cấp này!");
      return null;
    }
    const n = Math.min(avail, count === 10 ? 10 : 1);
    state.chests[tierIdx] -= n;
    const tier = DATA.CHEST_TIERS[tierIdx];

    const reward = { tierIdx, count: n, gold: 0, baozi: 0, jade: 0, tickets: 0, shards: {} };
    for (let i = 0; i < n; i++) {
      reward.gold += randRange(tier.gold);
      reward.baozi += randRange(tier.baozi);
      reward.jade += randRange(tier.jade);
      reward.tickets += randRange(tier.tickets);
      if (Math.random() < tier.shardChance) {
        const roll = Math.random();
        let acc = 0, sr = 0;
        for (let j = 0; j < tier.shardRarities.length; j++) {
          acc += tier.shardRarities[j];
          if (roll <= acc) { sr = j; break; }
        }
        const pool = DATA.HEROES.filter((h) => h.rarity === sr);
        const h = pool[Math.floor(Math.random() * pool.length)];
        const amt = 5 + tierIdx * 3;
        reward.shards[h.id] = (reward.shards[h.id] || 0) + amt;
        if (!state.heroes[h.id]) state.heroes[h.id] = { level: 1, stars: 1, shards: amt };
        else state.heroes[h.id].shards = (state.heroes[h.id].shards || 0) + amt;
      }
    }

    state.gold += reward.gold;
    state.baozi += reward.baozi;
    state.jade += reward.jade;
    state.tickets += reward.tickets;

    AUDIO.playChestOpen(tierIdx);
    saveState();
    hooks.onStateChange("full");
    hooks.onChestResult(reward);
    return reward;
  }

  // --- Peach Garden Farm (Vườn Đào Kết Nghĩa) ---
  function plantCrop(plotIdx, cropId) {
    AUDIO.unlock();
    const plot = state.farm[plotIdx];
    const crop = DATA.FARM_CROPS.find((c) => c.id === cropId);
    if (!plot || !crop) return false;
    if (plot.cropId) {
      hooks.onToast("Ô đất này đang trồng cây rồi!");
      return false;
    }
    if (state.gold < crop.seedCost) {
      hooks.onToast(`Cần ${crop.seedCost} Vàng để mua hạt giống!`);
      return false;
    }
    state.gold -= crop.seedCost;
    plot.cropId = crop.id;
    plot.readyAt = Date.now() + crop.durationSec * 1000;
    AUDIO.playClick();
    saveState();
    hooks.onStateChange("full");
    return true;
  }

  function harvestPlot(plotIdx) {
    AUDIO.unlock();
    const plot = state.farm[plotIdx];
    if (!plot || !plot.cropId) return false;
    if (Date.now() < plot.readyAt) {
      // Speed up with free gentle watering (-10s!)
      plot.readyAt -= 10000;
      AUDIO.playClick();
      saveState();
      hooks.onStateChange("full");
      hooks.onToast("Đã tưới nước! Giảm 10 giây chờ!");
      return true;
    }
    const crop = DATA.FARM_CROPS.find((c) => c.id === plot.cropId);
    if (crop) {
      state[crop.rewardType] = (state[crop.rewardType] || 0) + crop.rewardAmt;
      hooks.onToast(`Thu hoạch ${crop.name}: +${crop.rewardAmt}!`);
    }
    plot.cropId = null;
    plot.readyAt = 0;
    AUDIO.playHarvest();
    saveState();
    hooks.onStateChange("full");
    return true;
  }

  function harvestAllFarm() {
    AUDIO.unlock();
    const now = Date.now();
    let count = 0;
    state.farm.forEach((plot) => {
      if (plot.cropId && now >= plot.readyAt) {
        const crop = DATA.FARM_CROPS.find((c) => c.id === plot.cropId);
        if (crop) state[crop.rewardType] = (state[crop.rewardType] || 0) + crop.rewardAmt;
        plot.cropId = null;
        plot.readyAt = 0;
        count++;
      }
    });
    if (count > 0) {
      AUDIO.playHarvest();
      saveState();
      hooks.onStateChange("full");
      hooks.onToast(`Đã thu hoạch nhanh ${count} ô Vườn Đào!`);
    } else {
      hooks.onToast("Chưa có cây nào chín để thu hoạch!");
    }
  }

  // --- Giftcode Redemption ---
  function redeemCode(rawCode) {
    AUDIO.unlock();
    const code = (rawCode || "").trim().toUpperCase();
    if (!code) {
      hooks.onToast("Hãy nhập mã Giftcode trước!");
      return false;
    }
    if (state.redeemedCodes[code]) {
      hooks.onToast("Mã Giftcode này đã sử dụng rồi!");
      return false;
    }
    const gift = DATA.GIFTCODES[code];
    if (!gift) {
      hooks.onToast("Mã Giftcode không hợp lệ! Thử: TAMQUOCBEO");
      return false;
    }
    state.redeemedCodes[code] = Date.now();
    if (gift.gold) state.gold += gift.gold;
    if (gift.baozi) state.baozi += gift.baozi;
    if (gift.jade) state.jade += gift.jade;
    if (gift.tickets) state.tickets += gift.tickets;
    if (gift.chests) {
      for (let i = 0; i < 5; i++) state.chests[i] += gift.chests[i] || 0;
    }
    if (gift.shards) {
      Object.keys(gift.shards).forEach((hid) => {
        const amt = gift.shards[hid];
        if (!state.heroes[hid]) state.heroes[hid] = { level: 1, stars: 1, shards: amt };
        else state.heroes[hid].shards = (state.heroes[hid].shards || 0) + amt;
      });
    }
    AUDIO.playChestOpen(4);
    saveState();
    hooks.onStateChange("full");
    hooks.onToast(`Nhập mã thành công: ${gift.label}!`);
    return true;
  }

  // --- Settings / Controls ---
  function cycleSpeed() {
    AUDIO.unlock();
    state.speed = state.speed === 1 ? 2 : state.speed === 2 ? 3 : 1;
    AUDIO.playClick();
    saveState();
    hooks.onStateChange("hud");
  }

  function toggleAutoBoss() {
    AUDIO.unlock();
    state.autoBoss = !state.autoBoss;
    AUDIO.playClick();
    saveState();
    hooks.onStateChange("hud");
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    AUDIO.setEnabled(state.soundOn);
    if (state.soundOn) AUDIO.playClick();
    saveState();
    hooks.onStateChange("full");
  }

  function getTotalPower() {
    const aura = DATA.getTeamAura(state.lineup);
    return state.lineup.reduce((sum, id) => {
      if (!id || !state.heroes[id]) return sum;
      return sum + DATA.getHeroPower(id, state.heroes[id].level, state.heroes[id].stars, aura);
    }, 0);
  }

  function init(canvasEl, uiHooks) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    Object.assign(hooks, uiHooks || {});
    state = loadState();
    AUDIO.setEnabled(state.soundOn);
    spawnBattle();
    calcOfflineRewards();

    window.addEventListener("visibilitychange", () => {
      if (document.hidden) saveState();
    });
    window.addEventListener("beforeunload", saveState);
    window.addEventListener("resize", () => {
      // Reposition alive units gently if viewport resizes
      const { w, h } = getCanvasSize();
      const allySlots = [
        { x: w * 0.34, y: h * 0.72 }, { x: w * 0.30, y: h * 0.87 },
        { x: w * 0.16, y: h * 0.67 }, { x: w * 0.12, y: h * 0.79 }, { x: w * 0.18, y: h * 0.92 }
      ];
      allies.forEach((u) => {
        if (allySlots[u.slot]) { u.x = allySlots[u.slot].x; u.y = allySlots[u.slot].y; u.homeX = u.x; u.homeY = u.y; }
      });
      const enemySlots = [
        { x: w * 0.66, y: h * 0.72 }, { x: w * 0.70, y: h * 0.87 },
        { x: w * 0.84, y: h * 0.67 }, { x: w * 0.88, y: h * 0.79 }, { x: w * 0.82, y: h * 0.92 }
      ];
      enemies.forEach((e, idx) => {
        const pos = e.isBoss ? { x: w * 0.72, y: h * 0.79 } : (enemySlots[idx] || enemySlots[0]);
        e.x = pos.x; e.y = pos.y; e.homeX = pos.x; e.homeY = pos.y;
      });
    });

    if (rafId) cancelAnimationFrame(rafId);
    lastFrame = 0;
    rafId = requestAnimationFrame(loop);
  }

  window.TQB.GAME = {
    init,
    getState: () => state,
    getBattleMode: () => battleMode,
    getActiveTowerFloor: () => activeTowerFloor,
    getDrumCombo: () => drumCombo,
    getTotalPower,
    saveState,
    resetAllData,
    tapDrum,
    claimOfflineRewards,
    challengeBossManually,
    startTowerBattle,
    levelUpHero,
    starUpHero,
    setLineupSlot,
    autoBestLineup,
    pullGacha,
    openChest,
    plantCrop,
    harvestPlot,
    harvestAllFarm,
    redeemCode,
    cycleSpeed,
    toggleAutoBoss,
    toggleSound
  };
})();
