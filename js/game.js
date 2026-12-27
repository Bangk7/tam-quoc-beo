/* ============================================================
   Tam Quốc Béo - V3.0 Complete Game Engine (js/game.js)
   Seamless V1/V2 -> V3 save migration, 36 heroes, Passives,
   Breakthrough, 4-slot Gear, Pets, Formations, Artifacts,
   1000-Pull Milestones, Red Hero Box, 7-Day Login, Quests,
   Achievements, Shop, Arena PvP, World Boss, Dungeons & Fish.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};
  const DATA = window.TQB.DATA;
  const ART = window.TQB.ART;
  const AUDIO = window.TQB.AUDIO;

  const SAVE_KEY = "tam_quoc_beo_save_v1";
  const MAX_OFFLINE_SEC = 12 * 3600;

  let state = null, canvas = null, ctx = null, rafId = null, lastFrame = 0, simTime = 0;
  let saveTimer = 0, farmTickTimer = 0;
  let drumCombo = 0, drumComboTimer = 0, drumBuffTimer = 0;
  let drumShockwaves = [], particles = [], floatingTexts = [], projectiles = [], speechBubbles = [];
  let screenShake = 0, ultBanner = null, pendingOfflineReward = null;
  let battleMode = "stage"; // stage | tower | arena | worldboss
  let activeTowerFloor = 1, activeArenaRival = null, wbTimer = 0, wbDamage = 0;
  let stageClearTimer = 0, battleState = "fighting";
  let allies = [], enemies = [];

  const hooks = {
    onStateChange: () => {}, onToast: () => {}, onOfflineModal: () => {},
    onGachaResult: () => {}, onChestResult: () => {}, onSimpleModal: () => {}
  };

  function todayStr() { return new Date().toISOString().slice(0, 10); }

  function defaultState() {
    const now = Date.now();
    return {
      version: 3,
      gold: 3500, baozi: 2500, jade: 800, tickets: 35,
      stone: 60, refine: 50, medal: 300, formScroll: 10, artifactEss: 15, redBox: 0,
      stage: 1, maxStage: 1, towerFloor: 1, speed: 1, autoBoss: true,
      soundOn: true, bgmOn: true,
      pityCam: 0, pityDo: 0, totalPulls: 0, totalDrumTaps: 0,
      arenaRank: 500, arenaRankLow: 500, arenaLeft: 5,
      wbLeft: 2, wbBestDmg: 0,
      dungeonLeft: { gold: 2, baozi: 2, stone: 2 },
      stealLeft: 3, fishLeft: 5,
      loginDay: 0, loginClaimedDate: "",
      dailyDate: todayStr(),
      daily: { dDrum: 0, dChest: 0, dPull: 0, dTower: 0, dArena: 0, dFarm: 0, dFish: 0, claimed: {} },
      achClaimed: {},
      milestonesClaimed: {},
      chests: [5, 3, 2, 1, 0],
      gearSeq: 1,
      gearBag: {}, // { gid: { id, slot, rarity, level, name, owner } }
      pets: { trao_hoang: { stars: 1, shards: 5 } },
      petShards: { xich_tho: 5 },
      equippedPet: "trao_hoang",
      formations: { nhat_tu: 1 },
      artifacts: { ho_lo_tien: 1 },
      heroes: {
        luu_bi: { level: 5, stars: 1, tier: 0, shards: 0, gear: {} },
        truong_phi: { level: 5, stars: 1, tier: 0, shards: 0, gear: {} },
        hoang_cai: { level: 3, stars: 1, tier: 0, shards: 0, gear: {} },
        ha_hau_don: { level: 3, stars: 1, tier: 0, shards: 0, gear: {} },
        hoa_da: { level: 3, stars: 1, tier: 0, shards: 0, gear: {} }
      },
      lineup: ["truong_phi", "hoang_cai", "luu_bi", "ha_hau_don", "hoa_da"],
      farm: [
        { cropId: "lua_vang", readyAt: now - 1000 },
        { cropId: "banh_bao_cay", readyAt: now + 15000 },
        { cropId: null, readyAt: 0 }, { cropId: null, readyAt: 0 },
        { cropId: null, readyAt: 0 }, { cropId: null, readyAt: 0 }
      ],
      redeemedCodes: {},
      lastSaveTime: now
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return seedStarterGear(defaultState());
      const p = JSON.parse(raw);
      const base = defaultState();
      const m = Object.assign(base, p);
      m.heroes = Object.assign({}, p.heroes || base.heroes);
      Object.keys(m.heroes).forEach((hid) => {
        if (!DATA.HERO_MAP[hid]) { delete m.heroes[hid]; return; }
        m.heroes[hid].tier = m.heroes[hid].tier || 0;
        m.heroes[hid].shards = m.heroes[hid].shards || 0;
        m.heroes[hid].gear = m.heroes[hid].gear || {};
      });
      if (!Array.isArray(m.chests) || m.chests.length !== 5) m.chests = base.chests;
      if (!Array.isArray(m.lineup) || m.lineup.length !== 5) m.lineup = base.lineup;
      if (!Array.isArray(m.farm) || m.farm.length !== 6) m.farm = base.farm;
      m.gearBag = m.gearBag || {};
      m.pets = m.pets || base.pets;
      m.petShards = m.petShards || {};
      m.formations = m.formations || base.formations;
      m.artifacts = m.artifacts || base.artifacts;
      m.daily = m.daily || base.daily;
      m.daily.claimed = m.daily.claimed || {};
      m.achClaimed = m.achClaimed || {};
      m.milestonesClaimed = m.milestonesClaimed || {};
      m.dungeonLeft = m.dungeonLeft || { gold: 2, baozi: 2, stone: 2 };
      m.redeemedCodes = m.redeemedCodes || {};
      if (m.dailyDate !== todayStr()) {
        m.dailyDate = todayStr();
        m.daily = { dDrum: 0, dChest: 0, dPull: 0, dTower: 0, dArena: 0, dFarm: 0, dFish: 0, claimed: {} };
        m.arenaLeft = 5; m.wbLeft = 2; m.stealLeft = 3; m.fishLeft = 5;
        m.dungeonLeft = { gold: 2, baozi: 2, stone: 2 };
      }
      if (Object.keys(m.heroes).length === 0) { m.heroes = base.heroes; m.lineup = base.lineup; }
      m.version = 3;
      return m;
    } catch (e) {
      return seedStarterGear(defaultState());
    }
  }

  function seedStarterGear(st) {
    // Give 2 starter items so players experience equipment right away
    const g1 = createGearObject(st, "weapon", 1);
    const g2 = createGearObject(st, "armor", 1);
    st.gearBag[g1.id] = g1; st.gearBag[g2.id] = g2;
    g1.owner = "truong_phi"; st.heroes.truong_phi.gear.weapon = g1.id;
    g2.owner = "truong_phi"; st.heroes.truong_phi.gear.armor = g2.id;
    return st;
  }

  function createGearObject(st, slotId, rarityIdx) {
    const slot = DATA.GEAR_SLOTS.find((s) => s.id === slotId) || DATA.GEAR_SLOTS[Math.floor(Math.random() * 4)];
    const r = Math.max(0, Math.min(4, rarityIdx));
    const id = "g" + (st.gearSeq++);
    return { id, slot: slot.id, rarity: r, level: 1, name: slot.names[r], owner: null };
  }

  function grantReward(r) {
    if (!r) return;
    if (r.gold) state.gold += r.gold;
    if (r.baozi) state.baozi += r.baozi;
    if (r.jade) state.jade += r.jade;
    if (r.tickets) state.tickets += r.tickets;
    if (r.stone) state.stone += r.stone;
    if (r.refine) state.refine += r.refine;
    if (r.medal) state.medal += r.medal;
    if (r.formScroll) state.formScroll += r.formScroll;
    if (r.artifactEss) state.artifactEss += r.artifactEss;
    if (r.redBox) state.redBox += r.redBox;
    if (r.chests) for (let i = 0; i < 5; i++) state.chests[i] += r.chests[i] || 0;
    if (r.shards) Object.keys(r.shards).forEach((hid) => {
      if (!DATA.HERO_MAP[hid]) return;
      if (!state.heroes[hid]) state.heroes[hid] = { level: 1, stars: 1, tier: 0, shards: r.shards[hid], gear: {} };
      else state.heroes[hid].shards = (state.heroes[hid].shards || 0) + r.shards[hid];
    });
    if (r.petShards) Object.keys(r.petShards).forEach((pid) => {
      state.petShards[pid] = (state.petShards[pid] || 0) + r.petShards[pid];
    });
  }

  function saveState() {
    if (!state) return;
    state.lastSaveTime = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function resetAllData() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    state = seedStarterGear(defaultState());
    AUDIO.setEnabled(state.soundOn); AUDIO.setBgmEnabled(state.bgmOn);
    battleMode = "stage"; spawnBattle(); saveState();
    hooks.onStateChange("full");
    hooks.onToast("Đã reset toàn bộ dữ liệu! Bắt đầu hành trình mới!");
  }

  function calcOfflineRewards() {
    const diffSec = Math.floor((Date.now() - (state.lastSaveTime || Date.now())) / 1000);
    if (diffSec < 45) return;
    const capped = Math.min(diffSec, MAX_OFFLINE_SEC);
    const sf = 1 + (state.stage - 1) * 0.35;
    pendingOfflineReward = {
      durationSec: capped,
      gold: Math.max(60, Math.round(capped * 2.5 * sf)),
      baozi: Math.max(40, Math.round(capped * 1.6 * sf)),
      jade: Math.floor(capped / 120),
      tickets: Math.floor(capped / 280),
      stone: Math.floor(capped / 180),
      chests: capped >= 600 ? [Math.min(10, Math.floor(capped / 600)), Math.min(5, Math.floor(capped / 1800)), 0, 0, 0] : [0,0,0,0,0]
    };
    hooks.onOfflineModal(pendingOfflineReward);
  }

  function claimOfflineRewards() {
    if (!pendingOfflineReward) return;
    grantReward(pendingOfflineReward);
    pendingOfflineReward = null;
    AUDIO.playLevelUp(); saveState(); hooks.onStateChange("full");
    hooks.onToast("Đã thu hoạch Chiến Lợi Phẩm Offline!");
  }

  function getCanvasSize() {
    if (!canvas) return { w: 400, h: 280 };
    return { w: canvas.clientWidth || 400, h: canvas.clientHeight || 280 };
  }

  function getAllySlotCoords(w, h) {
    return [
      { x: w * 0.34, y: h * 0.72 }, { x: w * 0.30, y: h * 0.87 },
      { x: w * 0.16, y: h * 0.67 }, { x: w * 0.12, y: h * 0.79 }, { x: w * 0.18, y: h * 0.92 }
    ];
  }
  function getEnemySlotCoords(w, h) {
    return [
      { x: w * 0.66, y: h * 0.72 }, { x: w * 0.70, y: h * 0.87 },
      { x: w * 0.84, y: h * 0.67 }, { x: w * 0.88, y: h * 0.79 }, { x: w * 0.82, y: h * 0.92 }
    ];
  }

  function spawnBattle() {
    const { w, h } = getCanvasSize();
    const aura = DATA.getTeamAura(state.lineup);
    const glob = DATA.getGlobalBonuses(state);
    const hM = 1 + aura.hp + glob.hp, aM = 1 + aura.atk + glob.atk, dM = 1 + aura.def + glob.def;
    allies = []; enemies = []; projectiles = []; speechBubbles = [];
    battleState = "fighting"; stageClearTimer = 0;

    const aSlots = getAllySlotCoords(w, h);
    state.lineup.forEach((heroId, idx) => {
      if (!heroId || !state.heroes[heroId]) return;
      const owned = state.heroes[heroId];
      const base = DATA.HERO_MAP[heroId];
      const st = DATA.getHeroStats(heroId, owned.level, owned.stars, owned.tier || 0, owned.gear, state.gearBag);
      const maxHp = Math.round(st.maxHp * hM);
      allies.push({
        side: "ally", slot: idx, heroId, name: base.name, role: base.role, range: base.range,
        x: aSlots[idx].x, y: aSlots[idx].y, homeX: aSlots[idx].x, homeY: aSlots[idx].y,
        hp: maxHp, displayHp: maxHp, maxHp,
        atk: Math.round(st.atk * aM), def: Math.round(st.def * dM), atkSpeed: st.atkSpeed,
        critBonus: st.critBonus, lifesteal: st.lifesteal, dmgRed: st.dmgRed,
        shield: 0, rage: Math.min(100, st.startRage || 25),
        atkCooldown: 0.35 + idx * 0.16, attackAnim: 0, lunge: 0, hitFlash: 0,
        stunTimer: 0, buffAtkTimer: 0, buffHasteTimer: 0, dead: false, phase: Math.random() * 6
      });
    });

    const eSlots = getEnemySlotCoords(w, h);

    if (battleMode === "arena" && activeArenaRival) {
      // Spawn rival bot team using hero sprites!
      activeArenaRival.lineup.forEach((hid, idx) => {
        const base = DATA.HERO_MAP[hid] || DATA.HEROES[idx];
        const scale = activeArenaRival.power / Math.max(1000, getTotalPower());
        const est = DATA.getHeroStats(base.id, Math.max(1, Math.round(10 * scale)), 2, 1, null, null);
        const pos = eSlots[idx];
        enemies.push({
          side: "enemy", isBoss: false, isHeroEnemy: true, heroId: base.id, template: { heroLike: base.id, isBoss: false },
          name: base.name, range: base.range, x: pos.x, y: pos.y, homeX: pos.x, homeY: pos.y,
          hp: Math.round(est.maxHp * 0.9), displayHp: Math.round(est.maxHp * 0.9), maxHp: Math.round(est.maxHp * 0.9),
          atk: Math.round(est.atk * 0.85), def: est.def, atkSpeed: base.atkSpeed,
          shield: 0, atkCooldown: 0.7 + idx * 0.2, attackAnim: 0, lunge: 0, hitFlash: 0,
          stunTimer: 0, burnTimer: 0, slowTimer: 0, dead: false, phase: Math.random() * 6
        });
      });
      return;
    }

    if (battleMode === "worldboss") {
      wbTimer = 25; wbDamage = 0;
      const tpl = Object.assign({ isBoss: true }, DATA.WORLD_BOSSES[new Date().getDate() % DATA.WORLD_BOSSES.length]);
      const bossHp = Math.max(80000, getTotalPower() * 26);
      enemies.push({
        side: "enemy", isBoss: true, template: tpl, name: tpl.name, range: "melee",
        x: w * 0.72, y: h * 0.78, homeX: w * 0.72, homeY: h * 0.78,
        hp: bossHp, displayHp: bossHp, maxHp: bossHp,
        atk: Math.max(120, Math.round(getTotalPower() * 0.045)), def: 60, atkSpeed: 0.85,
        shield: 0, atkCooldown: 1.1, attackAnim: 0, lunge: 0, hitFlash: 0,
        stunTimer: 0, burnTimer: 0, slowTimer: 0, dead: false, phase: 0
      });
      return;
    }

    const isTower = battleMode === "tower";
    const lvl = isTower ? activeTowerFloor : state.stage;
    const isBossStage = isTower ? (lvl % 5 === 0) : (lvl % 10 === 0);
    const scale = isTower ? Math.pow(1.22, lvl - 1) * 1.45 : Math.pow(1.16, lvl - 1);
    const count = isBossStage ? 4 : Math.min(5, 2 + Math.floor((lvl + 1) / 2));

    for (let i = 0; i < count; i++) {
      const isBoss = isBossStage && i === 0;
      const tpl = isBoss
        ? Object.assign({ isBoss: true }, DATA.BOSSES[Math.max(0, Math.floor(lvl / (isTower ? 5 : 10) - 1)) % DATA.BOSSES.length])
        : Object.assign({ isBoss: false }, DATA.ENEMIES[(lvl + i * 2) % DATA.ENEMIES.length]);
      const baseHp = (isBoss ? 1950 : 620) * scale;
      const pos = isBoss ? { x: w * 0.72, y: h * 0.79 } : eSlots[isBossStage ? i + 1 : i];
      enemies.push({
        side: "enemy", isBoss, template: tpl, name: tpl.name,
        range: (tpl.kind === "archer" || tpl.kind === "caster") ? "ranged" : "melee",
        x: pos.x, y: pos.y, homeX: pos.x, homeY: pos.y,
        hp: Math.round(baseHp), displayHp: Math.round(baseHp), maxHp: Math.round(baseHp),
        atk: Math.round((isBoss ? 115 : 54) * scale), def: Math.round((isBoss ? 36 : 16) * scale),
        atkSpeed: isBoss ? 0.88 : 0.78, shield: 0, atkCooldown: 0.9 + i * 0.28,
        attackAnim: 0, lunge: 0, hitFlash: 0, stunTimer: 0, burnTimer: 0, slowTimer: 0,
        dead: false, phase: Math.random() * 6
      });
    }
  }

  function addFloatingText(x, y, text, color, size, isCrit, side) {
    const dir = side === "enemy" ? 1 : side === "ally" ? -1 : (Math.random() < 0.5 ? -1 : 1);
    floatingTexts.push({ x: x + (Math.random() - 0.5) * 14, y, vx: dir * (16 + Math.random() * 14), vy: isCrit ? -58 : -42, text, color: color || "#fff", size: size || 13, isCrit: !!isCrit, life: 0.85, maxLife: 0.85 });
  }

  function spawnParticles(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2, spd = (speed || 100) * (0.4 + Math.random() * 0.8);
      particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 35, size: 3 + Math.random() * 4, color: Array.isArray(color) ? color[i % color.length] : color, life: 0.45 + Math.random() * 0.35, maxLife: 0.8 });
    }
  }

  function applyDamage(target, rawDmg, isCrit, labelOverride, source) {
    if (!target || target.dead) return 0;
    const defMit = target.def / (target.def + 220);
    let dmg = Math.max(8, Math.round(rawDmg * (1 - defMit) * (1 - (target.dmgRed || 0)) * (0.92 + Math.random() * 0.16)));
    if (isCrit) dmg = Math.round(dmg * 1.75);
    if (target.shield > 0) { const a = Math.min(target.shield, dmg); target.shield -= a; dmg -= a; }

    target.hp = Math.max(0, target.hp - dmg);
    target.hitFlash = 0.88;
    if (battleMode === "worldboss" && target.side === "enemy") wbDamage += dmg;
    if (source && source.side === "ally" && source.lifesteal > 0 && dmg > 0) healUnit(source, dmg * source.lifesteal);

    screenShake = Math.max(screenShake, isCrit ? 6.0 : 2.2);
    const txtColor = target.side === "enemy" ? (isCrit ? "#ffe14d" : "#fff8e8") : "#ff7373";
    addFloatingText(target.x, target.y - 78, (isCrit ? "CRIT! " : (labelOverride ? labelOverride + " " : "")) + "-" + DATA.formatNumber(dmg), txtColor, isCrit ? 16 : 12.5, isCrit, target.side);
    spawnParticles(target.x, target.y - 40, isCrit ? ["#ffd43b", "#ff595e", "#fff"] : ["#fff3d1", "#ffb703"], isCrit ? 9 : 4, isCrit ? 140 : 80);
    if (source && source.side === "ally") AUDIO.playHit(isCrit);

    if (target.hp <= 0) {
      target.dead = true; target.hitFlash = 0;
      spawnParticles(target.x, target.y - 30, ["#ffe066", "#ff922b", "#fff"], 12, 130);
      if (target.side === "enemy" && battleMode === "stage") {
        const bg = Math.round((target.isBoss ? 120 : 28) * (1 + state.stage * 0.15));
        state.gold += bg; addFloatingText(target.x, target.y - 54, "+" + bg + " Vàng", "#ffd43b", 12, false, "enemy");
      }
    }
    return dmg;
  }

  function healUnit(target, amt) {
    if (!target || target.dead) return;
    const real = Math.round(Math.min(target.maxHp - target.hp, amt));
    if (real <= 0) return;
    target.hp += real;
    if (target.displayHp < target.hp) target.displayHp = target.hp;
    addFloatingText(target.x, target.y - 80, "HỒI +" + DATA.formatNumber(real), "#5ef59b", 12.5, false, "ally");
    drumShockwaves.push({ x: target.x, y: target.y - 6, r: 6, maxR: 38, life: 0.45, color: "#5ef59b" });
  }

  function pickTarget(list) {
    const alive = list.filter((u) => !u.dead);
    if (alive.length === 0) return null;
    const mid = getCanvasSize().w / 2;
    return alive.sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid))[0];
  }

  function triggerHeroUlt(unit) {
    const base = DATA.HERO_MAP[unit.heroId];
    if (!base) return;
    const ae = enemies.filter((e) => !e.dead), aa = allies.filter((a) => !a.dead);
    if (ae.length === 0) return;
    unit.rage = 0; unit.attackAnim = 1.0; unit.lunge = 1.0;
    screenShake = Math.max(screenShake, 8.5);
    ultBanner = { name: base.ultName, heroName: base.name, color: DATA.FACTIONS[base.faction].color, timer: 1.4 };
    speechBubbles.push({ x: unit.x, y: unit.y - 98, text: base.quote, life: 1.8 });
    AUDIO.playUlt();
    const atkNow = unit.atk * (unit.buffAtkTimer > 0 ? 1.25 : 1);
    const type = base.ultType;

    if (type === "team_heal_buff") { aa.forEach((a) => { healUnit(a, a.maxHp * base.ultPower); a.buffAtkTimer = 5; }); }
    else if (type === "team_heal_haste") { aa.forEach((a) => { healUnit(a, a.maxHp * base.ultPower); a.buffHasteTimer = 4.5; }); }
    else if (type === "aoe_stun_shield") { unit.shield += Math.round(unit.maxHp * 0.25); ae.forEach((e) => { applyDamage(e, atkNow * base.ultPower, Math.random() < 0.25, "HÉT!", unit); e.stunTimer = Math.max(e.stunTimer, 2.0); }); }
    else if (type === "shield_slam") { unit.shield += Math.round(unit.maxHp * 0.35); ae.slice(0, 3).forEach((e) => applyDamage(e, atkNow * base.ultPower, false, "ĐẬP!", unit)); }
    else if (type === "cleave_crit") { ae.slice(0, 2).forEach((e) => applyDamage(e, atkNow * base.ultPower, true, "CHÉM!", unit)); }
    else if (type === "multi_strike") { const t = pickTarget(enemies); for (let i = 0; i < 4; i++) if (t && !t.dead) applyDamage(t, atkNow * (base.ultPower / 4), i === 3, i === 3 ? "XUYÊN!" : "", unit); healUnit(unit, unit.maxHp * 0.15); }
    else if (type === "aoe_storm") { ae.forEach((e) => { applyDamage(e, atkNow * base.ultPower, Math.random() < 0.3, "BÃO!", unit); e.slowTimer = 4.0; }); drumShockwaves.push({ x: getCanvasSize().w * 0.72, y: getCanvasSize().h * 0.74, r: 10, maxR: 120, life: 0.45, color: "#7ce0ff" }); }
    else if (type === "aoe_buff") { aa.forEach((a) => { a.buffAtkTimer = 5; }); ae.forEach((e) => applyDamage(e, atkNow * base.ultPower, Math.random() < 0.28, "HA HA!", unit)); }
    else if (type === "aoe_drain") { let tot = 0; ae.forEach((e) => { tot += applyDamage(e, atkNow * base.ultPower, false, "ĐỘC!", unit); }); aa.forEach((a) => healUnit(a, (tot * 0.18) / Math.max(1, aa.length))); }
    else if (type === "lifesteal_hit") { const t = pickTarget(enemies); if (t) { const d = applyDamage(t, atkNow * base.ultPower, true, "HÚT!", unit); healUnit(unit, d * 0.35); } }
    else if (type === "aoe_burn") { ae.forEach((e) => { applyDamage(e, atkNow * base.ultPower, Math.random() < 0.3, "CHÁY!", unit); e.burnTimer = 4.5; }); drumShockwaves.push({ x: getCanvasSize().w * 0.72, y: getCanvasSize().h * 0.74, r: 12, maxR: 125, life: 0.45, color: "#ff7833" }); }
    else if (type === "coin_slash") { const t = pickTarget(enemies); if (t) applyDamage(t, atkNow * base.ultPower, true, "CƯỚP!", unit); state.gold += Math.round(90 + state.stage * 18); AUDIO.playCoin(); }
    else if (type === "lu_bo_smash") { ae.forEach((e) => applyDamage(e, atkNow * base.ultPower, true, "VẢ BAY!", unit)); drumShockwaves.push({ x: getCanvasSize().w * 0.72, y: getCanvasSize().h * 0.74, r: 10, maxR: 145, life: 0.48, color: "#ff3b4f" }); }
    else if (type === "charm_heal") { ae.forEach((e) => { applyDamage(e, atkNow * 1.4, false, "MÊ!", unit); e.stunTimer = Math.max(e.stunTimer, 1.8); }); aa.forEach((a) => healUnit(a, a.maxHp * base.ultPower)); }
    else if (type === "belly_flop") { ae.forEach((e) => { applyDamage(e, atkNow * base.ultPower, false, "ĐÈ!", unit); e.stunTimer = Math.max(e.stunTimer, 1.5); }); }
    else if (type === "coin_rain") { ae.forEach((e) => applyDamage(e, atkNow * base.ultPower, false, "TIỀN!", unit)); state.gold += Math.round(60 + state.stage * 12); }
  }

  function tapDrum(canvasX, canvasY) {
    AUDIO.unlock();
    drumCombo = Math.min(99, drumCombo + 1); drumComboTimer = 2.6; drumBuffTimer = Math.min(6.0, drumBuffTimer + 1.8);
    state.totalDrumTaps = (state.totalDrumTaps || 0) + 1; state.daily.dDrum = (state.daily.dDrum || 0) + 1;
    AUDIO.playDrum(drumCombo);
    const { w, h } = getCanvasSize();
    const sx = canvasX || w * 0.5, sy = canvasY || h * 0.68;
    drumShockwaves.push({ x: sx, y: sy, r: 10, maxR: Math.max(w, h) * 0.55, life: 0.45, color: "#ffe066" });
    screenShake = Math.max(screenShake, 3.6);
    const goldGain = Math.max(8, Math.round((14 + state.stage * 5) * (1 + Math.min(1, drumCombo * 0.04))));
    state.gold += goldGain;
    let extraTxt = "+" + goldGain + " Vàng";
    if (state.totalDrumTaps % 5 === 0) { const bz = Math.max(8, Math.round(10 + state.stage * 3)); state.baozi += bz; extraTxt = "+" + bz + " Bánh Bao!"; }
    if (Math.random() < 0.06) { state.jade += 5; extraTxt = "+5 Ngọc!"; AUDIO.playCoin(); }
    else if (Math.random() < 0.03) { state.chests[0] += 1; extraTxt = "+1 Rương Lục!"; AUDIO.playCoin(); }
    addFloatingText(sx, sy - 20, `${DATA.DRUM_WORDS[Math.floor(Math.random() * DATA.DRUM_WORDS.length)]} ${extraTxt}`, "#ffe066", 14.5, drumCombo % 10 === 0);

    if (battleState === "fighting") {
      const front = pickTarget(enemies);
      if (front && !front.dead) {
        const teamAtk = allies.reduce((s, a) => s + (a.dead ? 0 : a.atk), 0);
        const dmg = Math.max(15, Math.round(teamAtk * 0.14));
        front.hp = Math.max(0, front.hp - dmg); front.hitFlash = 0.6;
        if (battleMode === "worldboss") wbDamage += dmg;
        if (front.hp <= 0) { front.dead = true; front.hitFlash = 0; }
      }
      allies.forEach((a) => { if (!a.dead) a.rage = Math.min(100, a.rage + 3.5); });
    }
    hooks.onStateChange("hud");
  }

  function finishWorldBoss() {
    const reward = {
      gold: Math.round(1500 + wbDamage * 0.04),
      baozi: Math.round(800 + wbDamage * 0.02),
      stone: Math.min(120, Math.max(20, Math.floor(wbDamage / 2500))),
      artifactEss: Math.min(25, Math.max(6, Math.floor(wbDamage / 8000))),
      jade: Math.min(200, Math.max(30, Math.floor(wbDamage / 4000))),
      chests: [0, 0, 0, wbDamage > 50000 ? 1 : 0, wbDamage > 120000 ? 1 : 0]
    };
    if (wbDamage > state.wbBestDmg) state.wbBestDmg = wbDamage;
    grantReward(reward);
    battleMode = "stage"; AUDIO.playWin(); saveState(); hooks.onStateChange("full");
    hooks.onSimpleModal("🐉 Tổng Kết Boss Thế Giới", `Tổng sát thương gây ra: <b>${DATA.formatNumber(wbDamage)}</b><br/>Nhận: +${DATA.formatNumber(reward.gold)} Vàng, +${reward.jade} Ngọc, +${reward.stone} Đá Đột Phá, +${reward.artifactEss} Tinh Hoa Thần Binh!`);
  }

  function onBattleWon() {
    AUDIO.playWin();
    const { w, h } = getCanvasSize();
    spawnParticles(w * 0.5, h * 0.45, ["#ffd43b", "#ff6b6b", "#52f28f", "#74c0fc"], 32, 220);

    if (battleMode === "arena" && activeArenaRival) {
      const oldRank = state.arenaRank;
      state.arenaRank = Math.min(state.arenaRank, activeArenaRival.rank);
      if (state.arenaRank < state.arenaRankLow) state.arenaRankLow = state.arenaRank;
      state.medal += 220; state.jade += 120; state.gold += 1800;
      battleMode = "stage";
      const msg = `Chiến thắng <b>${activeArenaRival.name}</b>!<br/>Hạng: #${oldRank} → <b>#${state.arenaRank}</b><br/>Thưởng: +220 Huy Chương, +120 Ngọc, +1.800 Vàng!`;
      activeArenaRival = null; saveState(); hooks.onStateChange("full");
      hooks.onSimpleModal("🏆 Thắng Đấu Trường!", msg);
      return;
    }

    if (battleMode === "worldboss") { finishWorldBoss(); return; }

    if (battleMode === "tower") {
      const floor = activeTowerFloor;
      const baozi = Math.round(240 * Math.pow(1.16, floor - 1)), jade = 30 + floor * 5, stone = 10 + floor * 2, tickets = floor % 5 === 0 ? 5 : 1;
      state.baozi += baozi; state.jade += jade; state.stone += stone; state.tickets += tickets;
      if (floor >= state.towerFloor) state.towerFloor = floor + 1;
      activeTowerFloor = state.towerFloor;
      if (floor % 3 === 0) state.chests[Math.min(4, Math.floor(floor / 6) + 1)] += 1;
      battleMode = "stage"; saveState(); hooks.onStateChange("full");
      hooks.onToast(`Tháp tầng ${floor} hoàn tất! +${DATA.formatNumber(baozi)} Bánh, +${jade} Ngọc, +${stone} Đá ĐP!`);
      return;
    }

    const st = state.stage, isBoss = st % 10 === 0;
    state.gold += Math.round((150 + st * 48) * (isBoss ? 2.5 : 1));
    state.baozi += Math.round((100 + st * 32) * (isBoss ? 2.2 : 1));
    state.jade += isBoss ? 60 : (st % 3 === 0 ? 15 : 5);
    state.tickets += isBoss ? 10 : (st % 2 === 0 ? 3 : 2);
    state.stone += isBoss ? 15 : 2;
    const chestTier = isBoss ? Math.min(4, 2 + Math.floor(st / 20)) : (st % 5 === 0 ? 2 : (Math.random() < 0.4 ? 1 : 0));
    state.chests[chestTier] += isBoss ? 2 : 1;
    if (isBoss) {
      const g = createGearObject(state, null, Math.min(4, 2 + Math.floor(st / 30)));
      state.gearBag[g.id] = g;
    }
    addFloatingText(w * 0.5, h * 0.35, `QUA ẢI ${st}! +Vé +Rương ${DATA.CHEST_TIERS[chestTier].short}`, "#ffe066", 15.5, true);
    const next = st + 1;
    if (!(next % 10 === 0) || state.autoBoss) { state.stage = next; if (state.stage > state.maxStage) state.maxStage = state.stage; }
    saveState(); hooks.onStateChange("hud");
  }

  function onBattleLost() {
    AUDIO.playLose();
    if (battleMode === "arena") {
      battleMode = "stage"; activeArenaRival = null; state.medal += 40;
      hooks.onToast("Thua Đấu Trường! An ủi +40 Huy Chương, hãy mạnh hóa tướng!");
      saveState(); hooks.onStateChange("full");
    } else if (battleMode === "worldboss") {
      finishWorldBoss();
    } else if (battleMode === "tower") {
      battleMode = "stage"; hooks.onToast("Thất bại ở Tháp Tước Đài — hãy nâng cấp tướng/đồ nhé!");
      hooks.onStateChange("full");
    }
  }

  function updateSimulation(rawDt) {
    const dt = Math.min(0.05, rawDt); simTime += dt;
    const speedDt = dt * (state ? state.speed : 1);
    if (drumComboTimer > 0) { drumComboTimer -= dt; if (drumComboTimer <= 0) drumCombo = 0; }
    if (drumBuffTimer > 0) drumBuffTimer = Math.max(0, drumBuffTimer - dt);
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 24);
    if (ultBanner) { ultBanner.timer -= dt; if (ultBanner.timer <= 0) ultBanner = null; }
    saveTimer += dt; if (saveTimer >= 6) { saveTimer = 0; saveState(); }
    farmTickTimer += dt; if (farmTickTimer >= 1) { farmTickTimer = 0; hooks.onStateChange("farm_tick"); }

    for (let i = drumShockwaves.length - 1; i >= 0; i--) { const s = drumShockwaves[i]; s.life -= dt; s.r += (s.maxR - s.r) * Math.min(1, dt * 8); if (s.life <= 0) drumShockwaves.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.life -= dt; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life <= 0) particles.splice(i, 1); }
    for (let i = speechBubbles.length - 1; i >= 0; i--) { speechBubbles[i].life -= dt; if (speechBubbles[i].life <= 0) speechBubbles.splice(i, 1); }
    allies.concat(enemies).forEach((u) => { if (u.displayHp > u.hp) u.displayHp = Math.max(u.hp, u.displayHp - (u.displayHp - u.hp) * Math.min(1, dt * 6) - u.maxHp * 0.12 * dt); });
    for (let i = floatingTexts.length - 1; i >= 0; i--) { const ft = floatingTexts[i]; ft.life -= dt; ft.x += (ft.vx || 0) * dt; ft.vx = (ft.vx || 0) * 0.94; ft.y += ft.vy * dt; ft.vy *= 0.93; if (ft.life <= 0) floatingTexts.splice(i, 1); }
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i]; pr.t += speedDt * 3.2;
      pr.x = pr.x0 + (pr.x1 - pr.x0) * pr.t; pr.y = pr.y0 + (pr.y1 - pr.y0) * pr.t - Math.sin(pr.t * Math.PI) * 32;
      if (pr.t >= 1) { if (pr.target && !pr.target.dead) applyDamage(pr.target, pr.dmg, pr.isCrit, null, pr.source); projectiles.splice(i, 1); }
    }

    if (battleState === "fighting") {
      if (battleMode === "worldboss") { wbTimer -= dt; if (wbTimer <= 0) { battleState = "win_wait"; stageClearTimer = 1.0; finishWorldBoss(); return; } }
      const aa = allies.filter((a) => !a.dead), ae = enemies.filter((e) => !e.dead);
      if (ae.length === 0) { battleState = "win_wait"; stageClearTimer = 1.1; onBattleWon(); return; }
      if (aa.length === 0) { battleState = "lose_wait"; stageClearTimer = 1.3; onBattleLost(); return; }
      const drumHaste = drumBuffTimer > 0 ? Math.min(2.2, 1 + drumCombo * 0.05 + 0.35) : 1;

      allies.forEach((u) => {
        if (u.dead) return;
        u.hitFlash = Math.max(0, u.hitFlash - dt * 4); u.attackAnim = Math.max(0, u.attackAnim - speedDt * 3.6);
        u.lunge = Math.max(0, u.lunge - speedDt * 4.0); u.buffAtkTimer = Math.max(0, u.buffAtkTimer - speedDt);
        u.buffHasteTimer = Math.max(0, u.buffHasteTimer - speedDt);
        if (u.stunTimer > 0) { u.stunTimer -= speedDt; return; }
        u.atkCooldown -= speedDt * u.atkSpeed * drumHaste * (u.buffHasteTimer > 0 ? 1.3 : 1);
        if (u.rage >= 100) { triggerHeroUlt(u); u.atkCooldown = 0.7; return; }
        if (u.atkCooldown <= 0) {
          const target = pickTarget(enemies); if (!target) return;
          u.atkCooldown = 1.05; u.attackAnim = 1.0; u.lunge = u.range === "melee" ? 1.0 : 0.3; u.rage = Math.min(100, u.rage + 18);
          const isCrit = Math.random() < (0.18 + (u.critBonus || 0)), dmg = u.atk * (u.buffAtkTimer > 0 ? 1.25 : 1);
          if (u.range === "ranged") projectiles.push({ x0: u.x + 14, y0: u.y - 36, x1: target.x, y1: target.y - 36, x: u.x, y: u.y - 36, t: 0, color: DATA.FACTIONS[DATA.HERO_MAP[u.heroId].faction].color, target, dmg, isCrit, source: u });
          else applyDamage(target, dmg, isCrit, null, u);
        }
      });

      enemies.forEach((e) => {
        if (e.dead) return;
        e.hitFlash = Math.max(0, e.hitFlash - dt * 4); e.attackAnim = Math.max(0, e.attackAnim - speedDt * 3.4);
        e.lunge = Math.max(0, e.lunge - speedDt * 3.8);
        if (e.burnTimer > 0) { e.burnTimer -= speedDt; if (Math.random() < speedDt * 1.4) applyDamage(e, e.maxHp * 0.032, false, "CHÁY!", null); }
        e.slowTimer = Math.max(0, e.slowTimer - speedDt);
        if (e.stunTimer > 0) { e.stunTimer -= speedDt; return; }
        e.atkCooldown -= speedDt * e.atkSpeed * (e.slowTimer > 0 ? 0.65 : 1);
        if (e.atkCooldown <= 0) {
          const target = pickTarget(allies); if (!target) return;
          e.atkCooldown = 1.35; e.attackAnim = 1.0; e.lunge = e.range === "melee" ? 1.0 : 0.3;
          const isCrit = e.isBoss && Math.random() < 0.2;
          if (e.range === "ranged") projectiles.push({ x0: e.x - 14, y0: e.y - 34, x1: target.x, y1: target.y - 36, x: e.x, y: e.y - 34, t: 0, color: "#ff595e", target, dmg: e.atk, isCrit, source: e });
          else applyDamage(target, e.atk, isCrit, null, e);
        }
      });
    } else {
      stageClearTimer -= dt;
      if (stageClearTimer <= 0) { spawnBattle(); hooks.onStateChange("hud"); }
    }
  }

  function renderArena() {
    if (!canvas || !ctx) return;
    const { w, h } = getCanvasSize();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const aS = getAllySlotCoords(w, h), eS = getEnemySlotCoords(w, h);
      allies.forEach((u) => { if (aS[u.slot]) { u.x = aS[u.slot].x; u.y = aS[u.slot].y; } });
      enemies.forEach((e, i) => { const p = (e.isBoss && battleMode !== "arena") ? { x: w * 0.72, y: h * 0.79 } : (eS[i] || eS[0]); e.x = p.x; e.y = p.y; });
    }
    ctx.save(); ctx.scale(dpr, dpr);
    if (screenShake > 0.2) ctx.translate((Math.random() - 0.5) * screenShake * 2, (Math.random() - 0.5) * screenShake * 1.4);

    const theme = battleMode === "worldboss" ? DATA.ARENA_THEMES[2] : battleMode === "tower" || battleMode === "arena" ? DATA.ARENA_THEMES[3] : DATA.getStageTheme(state.stage);
    ART.drawBackground(ctx, w, h, theme, simTime);

    // Draw equipped Companion Pet floating gracefully above rear line!
    if (state.equippedPet && state.pets[state.equippedPet]) {
      ART.drawPetOnCanvas(ctx, state.equippedPet, w * 0.22, Math.max(54, h * 0.49), simTime);
    }

    drumShockwaves.forEach((s) => {
      const a = Math.max(0, s.life / 0.45);
      ctx.save(); ctx.globalAlpha = a * 0.9; ctx.strokeStyle = s.color || "#ffe066"; ctx.lineWidth = 3.5 * a + 1;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    });

    const compact = h < 185;
    allies.concat(enemies).sort((a, b) => a.y - b.y).forEach((u) => {
      const scale = (compact ? 0.70 : 0.84) + ((u.y / h) - 0.65) * 0.42;
      if (u.side === "ally") ART.drawHero(ctx, u.heroId, u.x, u.y, scale, { time: simTime, phase: u.phase, attackAnim: u.attackAnim, lunge: u.lunge, hitFlash: u.hitFlash, dead: u.dead, hasShield: u.shield > 0 });
      else if (u.isHeroEnemy) ART.drawHero(ctx, u.heroId, u.x, u.y, scale, { flip: true, time: simTime, phase: u.phase, attackAnim: u.attackAnim, lunge: u.lunge, hitFlash: u.hitFlash, dead: u.dead });
      else ART.drawEnemy(ctx, u.template, u.x, u.y, scale, { time: simTime, phase: u.phase, attackAnim: u.attackAnim, lunge: u.lunge, hitFlash: u.hitFlash, dead: u.dead });

      if (!u.dead) {
        const bw = u.isBoss ? 68 : 44, bx = u.x - bw / 2, by = Math.max(38, u.y - (u.isBoss ? 109 : 87) * scale);
        const hpPct = Math.max(0, u.hp / u.maxHp), dispPct = Math.max(hpPct, Math.min(1, (u.displayHp || u.hp) / u.maxHp));
        ctx.fillStyle = "rgba(32,18,12,0.88)"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - 1.5, by - 1.5, bw + 3, 7.5, 4) : ctx.rect(bx - 1.5, by - 1.5, bw + 3, 7.5); ctx.fill();
        ctx.fillStyle = "#fff1a8"; ctx.fillRect(bx, by, bw * dispPct, 4.5);
        ctx.fillStyle = u.side === "ally" ? "#2ecc71" : (u.isBoss ? "#e6192b" : "#ff6b57"); ctx.fillRect(bx, by, bw * hpPct, 4.5);
        if (u.side === "ally") { ctx.fillStyle = "rgba(32,18,12,0.85)"; ctx.fillRect(bx, by + 6, bw, 3); ctx.fillStyle = u.rage >= 85 ? "#fff07a" : "#f5b82e"; ctx.fillRect(bx + 0.5, by + 6.5, (bw - 1) * (u.rage / 100), 2); }
      }
    });

    projectiles.forEach((pr) => {
      const grad = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, 11);
      grad.addColorStop(0, "#fff"); grad.addColorStop(0.5, pr.color || "#ffd43b"); grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(pr.x, pr.y, 11, 0, Math.PI * 2); ctx.fill();
    });
    particles.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;

    // Comic speech bubbles!
    speechBubbles.forEach((sb) => {
      ctx.save(); ctx.globalAlpha = Math.min(1, sb.life * 2);
      ctx.font = "700 10px system-ui, sans-serif";
      const tw = Math.min(165, ctx.measureText(sb.text).width + 14);
      const bx = Math.max(8, Math.min(w - tw - 8, sb.x - tw / 2)), by = Math.max(40, sb.y);
      ctx.fillStyle = "#fffdf2"; ctx.strokeStyle = "#362014"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, tw, 20, 8) : ctx.rect(bx, by, tw, 20); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#362014"; ctx.textAlign = "center"; ctx.fillText(sb.text.slice(0, 28), bx + tw / 2, by + 13.5);
      ctx.restore();
    });

    floatingTexts.forEach((ft) => {
      const a = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.45)), drawY = Math.max(46, ft.y);
      ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${ft.size}px "Baloo 2", system-ui, sans-serif`; ctx.textAlign = "center";
      ctx.lineWidth = ft.isCrit ? 3.8 : 2.8; ctx.strokeStyle = "#2b160e"; ctx.strokeText(ft.text, ft.x, drawY);
      ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, drawY); ctx.restore();
    });

    if (ultBanner) {
      ctx.save(); ctx.globalAlpha = Math.min(1, ultBanner.timer * 2.2);
      ctx.fillStyle = ultBanner.color; ctx.strokeStyle = "#2b1a12"; ctx.lineWidth = 2.6;
      ctx.fillRect(0, h * 0.17, w, 34); ctx.strokeRect(-2, h * 0.17, w + 4, 34);
      ctx.font = `900 14px "Baloo 2", system-ui, sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = "#fff8dc";
      ctx.fillText(`⚡ ${ultBanner.heroName}: ${ultBanner.name}!`, w / 2, h * 0.17 + 22); ctx.restore();
    }

    if (drumBuffTimer > 0) {
      const pct = Math.min(120, drumCombo * 5 + 35), label = `🔥 Tốc +${pct}% (x${drumCombo})`;
      ctx.save(); ctx.font = "800 11.5px system-ui, sans-serif";
      const bw = Math.ceil(ctx.measureText(label).width + 20);
      ctx.fillStyle = "#d9383a"; ctx.strokeStyle = "#2b1a12"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(10, 42, bw, 22, 11) : ctx.rect(10, 42, bw, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffe066"; ctx.textAlign = "left"; ctx.fillText(label, 20, 57); ctx.restore();
    }

    if (battleMode === "worldboss") {
      ctx.save(); ctx.fillStyle = "rgba(38,16,12,0.85)"; ctx.fillRect(w / 2 - 76, 42, 152, 22);
      ctx.font = "800 11px system-ui, sans-serif"; ctx.fillStyle = "#ffe066"; ctx.textAlign = "center";
      ctx.fillText(`⏱ ${Math.ceil(wbTimer)}s · ST: ${DATA.formatNumber(wbDamage)}`, w / 2, 57); ctx.restore();
    }
    ctx.restore();
  }

  function loop(ts) { if (!lastFrame) lastFrame = ts; const raw = (ts - lastFrame) / 1000; lastFrame = ts; updateSimulation(raw); renderArena(); rafId = requestAnimationFrame(loop); }

  // ==================== HERO PROGRESSION ====================
  function levelUpHero(heroId, mode) {
    const owned = state.heroes[heroId]; if (!owned) return false; AUDIO.unlock();
    const tries = mode === "max" ? 200 : mode === "x10" ? 10 : 1; let up = 0;
    for (let i = 0; i < tries; i++) {
      const c = DATA.getLevelUpCost(owned.level);
      if (state.gold >= c.gold && state.baozi >= c.baozi) { state.gold -= c.gold; state.baozi -= c.baozi; owned.level++; up++; } else break;
    }
    if (up > 0) { AUDIO.playLevelUp(); if (state.lineup.includes(heroId)) spawnBattle(); saveState(); hooks.onStateChange("full"); hooks.onToast(`Nâng ${DATA.HERO_MAP[heroId].name} lên Lv.${owned.level}! (+${up})`); return true; }
    hooks.onToast("Không đủ Vàng hoặc Bánh Bao!"); return false;
  }

  function starUpHero(heroId) {
    const owned = state.heroes[heroId]; if (!owned) return false;
    const req = DATA.getStarUpCost(owned.stars);
    if (!req) { hooks.onToast("Đã đạt Sao tối đa!"); return false; }
    if ((owned.shards || 0) < req) { hooks.onToast(`Cần ${req} mảnh để tăng sao!`); return false; }
    owned.shards -= req; owned.stars++; AUDIO.playChestOpen(4);
    if (state.lineup.includes(heroId)) spawnBattle(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`${DATA.HERO_MAP[heroId].name} đột phá ${owned.stars}★!`); return true;
  }

  function tierUpHero(heroId) {
    const owned = state.heroes[heroId]; if (!owned) return false;
    const cost = DATA.getTierUpCost(owned.tier || 0);
    if (!cost) { hooks.onToast("Đã đạt Bậc tối đa!"); return false; }
    if (state.stone < cost.stone || state.gold < cost.gold) { hooks.onToast(`Cần ${cost.stone} Đá Đột Phá & ${cost.gold} Vàng!`); return false; }
    state.stone -= cost.stone; state.gold -= cost.gold; owned.tier = (owned.tier || 0) + 1;
    AUDIO.playChestOpen(4); if (state.lineup.includes(heroId)) spawnBattle(); saveState(); hooks.onStateChange("full");
    const pName = DATA.PASSIVES[DATA.HERO_MAP[heroId].passive].name;
    hooks.onToast(`${DATA.HERO_MAP[heroId].name} lên Bậc +${owned.tier}! (Nâng bị động ${pName})`);
    return true;
  }

  function autoEquipHero(heroId) {
    const owned = state.heroes[heroId]; if (!owned) return false;
    owned.gear = owned.gear || {}; let changed = false;
    DATA.GEAR_SLOTS.forEach((slot) => {
      const curId = owned.gear[slot.id], curScore = curId && state.gearBag[curId] ? (state.gearBag[curId].rarity * 100 + state.gearBag[curId].level) : -1;
      const best = Object.values(state.gearBag).filter((g) => g.slot === slot.id && (!g.owner || g.owner === heroId))
        .sort((a, b) => (b.rarity * 100 + b.level) - (a.rarity * 100 + a.level))[0];
      if (best && (best.rarity * 100 + best.level) > curScore) {
        if (curId && state.gearBag[curId]) state.gearBag[curId].owner = null;
        owned.gear[slot.id] = best.id; best.owner = heroId; changed = true;
      }
    });
    if (changed) { AUDIO.playEquip(); if (state.lineup.includes(heroId)) spawnBattle(); saveState(); hooks.onStateChange("full"); hooks.onToast("Đã tự mặc trang bị mạnh nhất!"); }
    else hooks.onToast("Đang mặc đồ tốt nhất rồi!");
    return changed;
  }

  function upgradeGear(gid) {
    const g = state.gearBag[gid]; if (!g) return false;
    const cost = DATA.getGearUpgradeCost(g.level);
    if (state.gold < cost.gold || state.refine < cost.refine) { hooks.onToast(`Cần ${cost.gold} Vàng & ${cost.refine} Đá Tinh Luyện!`); return false; }
    state.gold -= cost.gold; state.refine -= cost.refine; g.level++; AUDIO.playEquip();
    if (g.owner && state.lineup.includes(g.owner)) spawnBattle(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Cường hóa ${g.name} +${g.level}!`); return true;
  }

  function salvageSpareGear() {
    let count = 0, refine = 0, gold = 0;
    Object.values(state.gearBag).forEach((g) => {
      if (!g.owner) { refine += 8 + g.rarity * 10 + g.level * 2; gold += 80 + g.rarity * 120; delete state.gearBag[g.id]; count++; }
    });
    if (count === 0) { hooks.onToast("Không có trang bị thừa chưa mặc!"); return false; }
    state.refine += refine; state.gold += gold; AUDIO.playCoin(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Phân giải ${count} món: +${refine} Tinh Luyện, +${gold} Vàng!`); return true;
  }

  // ==================== PETS / FORMATIONS / ARTIFACTS ====================
  function unlockOrStarPet(petId) {
    const pet = DATA.PETS.find((p) => p.id === petId); if (!pet) return false;
    const cur = state.pets[petId], req = cur ? pet.shardsReq * cur.stars : pet.shardsReq;
    if ((state.petShards[petId] || 0) < req) { hooks.onToast(`Cần ${req} mảnh ${pet.name}!`); return false; }
    state.petShards[petId] -= req;
    if (cur) cur.stars++; else state.pets[petId] = { stars: 1 };
    state.equippedPet = petId; AUDIO.playChestOpen(4); spawnBattle(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Nâng cấp Thần Thú ${pet.name} thành công!`); return true;
  }
  function equipPet(petId) { if (!state.pets[petId]) return; state.equippedPet = petId; AUDIO.playClick(); saveState(); hooks.onStateChange("full"); hooks.onToast(`Đã cưỡi ${DATA.PETS.find((p) => p.id === petId).name}!`); }
  function upgradeFormation(fid) {
    const f = DATA.FORMATIONS.find((x) => x.id === fid); if (!f) return false;
    const lv = state.formations[fid] || 0, cost = 8 + lv * 6;
    if (state.formScroll < cost) { hooks.onToast(`Cần ${cost} Trận Đồ!`); return false; }
    state.formScroll -= cost; state.formations[fid] = lv + 1; AUDIO.playLevelUp(); spawnBattle(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Nâng ${f.name} lên Lv.${lv + 1}!`); return true;
  }
  function upgradeArtifact(aid) {
    const a = DATA.ARTIFACTS.find((x) => x.id === aid); if (!a) return false;
    const lv = state.artifacts[aid] || 0, cost = a.cost + lv * 10;
    if (state.artifactEss < cost) { hooks.onToast(`Cần ${cost} Tinh Hoa Thần Binh!`); return false; }
    state.artifactEss -= cost; state.artifacts[aid] = lv + 1; AUDIO.playChestOpen(3); spawnBattle(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Cường hóa ${a.name} lên Lv.${lv + 1}!`); return true;
  }

  // ==================== LINEUP / GACHA / CHESTS / RED BOX ====================
  function setLineupSlot(slotIdx, heroId) {
    if (slotIdx < 0 || slotIdx > 4) return;
    if (heroId && !state.heroes[heroId]) return;
    const ex = state.lineup.indexOf(heroId);
    if (ex !== -1 && ex !== slotIdx) state.lineup[ex] = state.lineup[slotIdx];
    state.lineup[slotIdx] = heroId; AUDIO.playClick(); spawnBattle(); saveState(); hooks.onStateChange("full");
  }

  function autoBestLineup() {
    const aura0 = null, glob = DATA.getGlobalBonuses(state);
    const ids = Object.keys(state.heroes).sort((a, b) => DATA.getHeroPower(b, state.heroes[b], aura0, glob, state.gearBag) - DATA.getHeroPower(a, state.heroes[a], aura0, glob, state.gearBag));
    const top5 = ids.slice(0, 5);
    const arranged = top5.filter((id) => DATA.HERO_MAP[id].role === "tank").concat(top5.filter((id) => DATA.HERO_MAP[id].role !== "tank"));
    while (arranged.length < 5) arranged.push(null);
    state.lineup = arranged.slice(0, 5);
    AUDIO.playLevelUp(); spawnBattle(); saveState(); hooks.onStateChange("full"); hooks.onToast("Đã tự xếp đội hình mạnh nhất!");
  }

  function rollRarityWithPity() {
    state.pityCam++; state.pityDo++;
    if (state.pityDo >= DATA.GACHA_CONFIG.pityDo) { state.pityDo = 0; state.pityCam = 0; return 4; }
    if (state.pityCam >= DATA.GACHA_CONFIG.pityCam) { state.pityCam = 0; const r = Math.random() < 0.25 ? 4 : 3; if (r === 4) state.pityDo = 0; return r; }
    const roll = Math.random(); let acc = 0;
    for (let i = 0; i < DATA.GACHA_CONFIG.rates.length; i++) {
      acc += DATA.GACHA_CONFIG.rates[i];
      if (roll <= acc) { if (i === 4) { state.pityDo = 0; state.pityCam = 0; } else if (i === 3) state.pityCam = 0; return i; }
    }
    return 0;
  }

  function pullGacha(count, useJade) {
    AUDIO.unlock(); const n = count === 10 ? 10 : 1;
    if (useJade) { const c = n * DATA.GACHA_CONFIG.jadeCostPerPull; if (state.jade < c) { hooks.onToast(`Cần ${c} Ngọc!`); return null; } state.jade -= c; }
    else { if (state.tickets < n) { hooks.onToast(`Cần ${n} Lệnh Bài!`); return null; } state.tickets -= n; }
    const results = []; let best = 0;
    for (let i = 0; i < n; i++) {
      const r = rollRarityWithPity(); best = Math.max(best, r);
      const pool = DATA.HEROES.filter((h) => h.rarity === r);
      const h = pool[Math.floor(Math.random() * pool.length)];
      state.totalPulls++; state.daily.dPull = (state.daily.dPull || 0) + 1;
      if (state.heroes[h.id]) { const sh = DATA.RARITIES[r].shardDup; state.heroes[h.id].shards = (state.heroes[h.id].shards || 0) + sh; results.push({ heroId: h.id, rarity: r, isNew: false, shards: sh }); }
      else { state.heroes[h.id] = { level: 1, stars: 1, tier: 0, shards: 0, gear: {} }; results.push({ heroId: h.id, rarity: r, isNew: true, shards: 0 }); }
    }
    AUDIO.playChestOpen(best); saveState(); hooks.onStateChange("full"); hooks.onGachaResult(results, best);
    return results;
  }

  function pickRedHero(heroId) {
    if (state.redBox <= 0) { hooks.onToast("Chưa có Hộp Tướng Đỏ!"); return false; }
    const h = DATA.HERO_MAP[heroId]; if (!h || h.rarity !== 4) return false;
    state.redBox--;
    if (state.heroes[heroId]) { state.heroes[heroId].shards += 50; hooks.onToast(`Đã nhận +50 mảnh ${h.name}!`); }
    else { state.heroes[heroId] = { level: 1, stars: 1, tier: 0, shards: 0, gear: {} }; hooks.onToast(`Chúc mừng rước Thần tướng ${h.name}!`); }
    AUDIO.playChestOpen(4); saveState(); hooks.onStateChange("full"); return true;
  }

  function randRange(arr) { return arr[0] + Math.floor(Math.random() * (arr[1] - arr[0] + 1)); }
  function openChest(tierIdx, count) {
    AUDIO.unlock(); const avail = state.chests[tierIdx] || 0; if (avail <= 0) { hooks.onToast("Không có rương cấp này!"); return null; }
    const n = Math.min(avail, count === 10 ? 10 : 1); state.chests[tierIdx] -= n;
    state.daily.dChest = (state.daily.dChest || 0) + n;
    const tier = DATA.CHEST_TIERS[tierIdx], reward = { tierIdx, count: n, gold: 0, baozi: 0, jade: 0, tickets: 0, stone: 0, gearCount: 0, shards: {} };
    for (let i = 0; i < n; i++) {
      reward.gold += randRange(tier.gold); reward.baozi += randRange(tier.baozi); reward.jade += randRange(tier.jade);
      reward.tickets += randRange(tier.tickets); reward.stone += randRange(tier.stone);
      if (Math.random() < tier.gearChance) { const g = createGearObject(state, null, Math.min(4, tierIdx + (Math.random() < 0.12 ? 1 : 0))); state.gearBag[g.id] = g; reward.gearCount++; }
      if (Math.random() < tier.shardChance) {
        const roll = Math.random(); let acc = 0, sr = 0;
        for (let j = 0; j < tier.shardRarities.length; j++) { acc += tier.shardRarities[j]; if (roll <= acc) { sr = j; break; } }
        const pool = DATA.HEROES.filter((h) => h.rarity === sr); const h = pool[Math.floor(Math.random() * pool.length)];
        const amt = 5 + tierIdx * 3; reward.shards[h.id] = (reward.shards[h.id] || 0) + amt;
        if (!state.heroes[h.id]) state.heroes[h.id] = { level: 1, stars: 1, tier: 0, shards: amt, gear: {} };
        else state.heroes[h.id].shards = (state.heroes[h.id].shards || 0) + amt;
      }
    }
    grantReward(reward); AUDIO.playChestOpen(tierIdx); saveState(); hooks.onStateChange("full"); hooks.onChestResult(reward);
    return reward;
  }

  // ==================== ACTIVITIES (ARENA / BOSS / DUNGEONS / FARM / FISH) ====================
  function getArenaRivals() {
    const myRank = state.arenaRank;
    const ranks = [Math.max(1, myRank - Math.max(3, Math.floor(myRank * 0.15))), Math.max(1, myRank - Math.max(1, Math.floor(myRank * 0.06))), Math.min(500, myRank + 4)];
    return ranks.map((rk, i) => {
      const name = DATA.RIVAL_NAMES[(rk + i * 3) % DATA.RIVAL_NAMES.length];
      const pool = DATA.HEROES.filter((h) => h.rarity >= 2);
      const lineup = [0,1,2,3,4].map((k) => pool[(rk + i + k * 5) % pool.length].id);
      const factor = rk < myRank ? (1.02 - i * 0.06) : 0.85;
      return { rank: rk, name, lineup, power: Math.max(3000, Math.round(getTotalPower() * factor)) };
    });
  }
  function fightArena(rival) {
    if (state.arenaLeft <= 0) { hooks.onToast("Hết lượt Đấu Trường hôm nay!"); return false; }
    state.arenaLeft--; state.daily.dArena = (state.daily.dArena || 0) + 1;
    battleMode = "arena"; activeArenaRival = rival; AUDIO.playClick(); spawnBattle(); saveState(); hooks.onStateChange("full"); return true;
  }
  function startWorldBoss() {
    if (state.wbLeft <= 0) { hooks.onToast("Hết lượt Boss Thế Giới hôm nay!"); return false; }
    state.wbLeft--; battleMode = "worldboss"; AUDIO.playUlt(); spawnBattle(); saveState(); hooks.onStateChange("full"); return true;
  }
  function sweepDungeon(type) {
    if ((state.dungeonLeft[type] || 0) <= 0) { hooks.onToast("Hết lượt Bí Cảnh hôm nay!"); return false; }
    state.dungeonLeft[type]--;
    const mult = 1 + state.stage * 0.25;
    if (type === "gold") { const g = Math.round(3500 * mult); state.gold += g; hooks.onToast(`Kho Báu Vàng: +${DATA.formatNumber(g)} Vàng!`); }
    else if (type === "baozi") { const b = Math.round(2200 * mult); state.baozi += b; hooks.onToast(`Động Bánh Bao: +${DATA.formatNumber(b)} Bánh Bao!`); }
    else { const s = Math.round(45 + state.stage * 2); state.stone += s; hooks.onToast(`Mỏ Đá Đột Phá: +${s} Đá Đột Phá!`); }
    AUDIO.playCoin(); saveState(); hooks.onStateChange("full"); return true;
  }
  function stealNeighborPeach() {
    if (state.stealLeft <= 0) { hooks.onToast("Hết lượt hái trộm hôm nay!"); return false; }
    state.stealLeft--;
    const name = DATA.RIVAL_NAMES[Math.floor(Math.random() * DATA.RIVAL_NAMES.length)];
    const jade = 25 + Math.floor(Math.random() * 35), gold = 800 + Math.floor(Math.random() * 800);
    state.jade += jade; state.gold += gold; AUDIO.playHarvest(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Hái trộm vườn ${name}: +${jade} Ngọc, +${gold} Vàng!`); return true;
  }
  function castFishingRod() {
    if (state.fishLeft <= 0) { hooks.onToast("Hết mồi câu hôm nay!"); return null; }
    state.fishLeft--; state.daily.dFish = (state.daily.dFish || 0) + 1;
    const roll = Math.random(); let acc = 0, fish = DATA.FISH_SPECIES[0];
    for (const f of DATA.FISH_SPECIES) { acc += f.rate; if (roll <= acc) { fish = f; break; } }
    grantReward(fish); AUDIO.playSplash(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Câu được ${fish.name}! +${fish.gold} Vàng, +${fish.jade} Ngọc${fish.tickets ? ", +" + fish.tickets + " Vé" : ""}!`);
    return fish;
  }

  // ==================== MILESTONES / LOGIN / QUESTS / SHOP ====================
  function claimMilestone(stageReq) {
    if (state.maxStage < stageReq || state.milestonesClaimed[stageReq]) return false;
    const m = DATA.MILESTONES_1000.find((x) => x.stage === stageReq); if (!m) return false;
    state.milestonesClaimed[stageReq] = true; grantReward(m); AUDIO.playChestOpen(4); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Nhận mốc Ải ${stageReq}: +${m.tickets} Vé${m.redBox ? " +1 Hộp Tướng Đỏ!" : "!"}`); return true;
  }
  function claimDailyLogin() {
    if (state.loginClaimedDate === todayStr()) { hooks.onToast("Hôm nay đã điểm danh rồi!"); return false; }
    if (state.loginDay >= 7) { hooks.onToast("Đã nhận đủ 7 ngày!"); return false; }
    state.loginDay++; state.loginClaimedDate = todayStr();
    const r = DATA.LOGIN_7_DAYS[state.loginDay - 1]; grantReward(r); AUDIO.playChestOpen(3); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Điểm danh Ngày ${state.loginDay}: ${r.label}!`); return true;
  }
  function claimQuest(qid) {
    const q = DATA.DAILY_QUESTS.find((x) => x.id === qid); if (!q || state.daily.claimed[qid]) return false;
    if ((state.daily[q.stat] || 0) < q.target) return false;
    state.daily.claimed[qid] = true; grantReward(q); AUDIO.playCoin(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Hoàn thành: ${q.label}!`); return true;
  }
  function claimAchievement(aid) {
    const a = DATA.ACHIEVEMENTS.find((x) => x.id === aid); if (!a || state.achClaimed[aid]) return false;
    const val = a.stat === "ownedCount" ? Object.keys(state.heroes).length : a.stat === "arenaRankLow" ? (state.arenaRankLow <= a.target ? a.target : 0) : (state[a.stat] || 0);
    if (val < a.target) return false;
    state.achClaimed[aid] = true; grantReward(a); AUDIO.playLevelUp(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Thành tựu: ${a.label}!`); return true;
  }
  function buyShopItem(sid) {
    const it = DATA.SHOP_ITEMS.find((x) => x.id === sid); if (!it) return false;
    if ((state[it.currency] || 0) < it.price) { hooks.onToast("Không đủ tiền tệ để mua!"); return false; }
    state[it.currency] -= it.price; grantReward(it.reward); AUDIO.playCoin(); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Đã mua ${it.name}!`); return true;
  }

  // Farm
  function plantCrop(idx, cropId) {
    const plot = state.farm[idx], crop = DATA.FARM_CROPS.find((c) => c.id === cropId);
    if (!plot || !crop || plot.cropId) return false;
    if (state.gold < crop.seedCost) { hooks.onToast(`Cần ${crop.seedCost} Vàng!`); return false; }
    state.gold -= crop.seedCost; plot.cropId = crop.id; plot.readyAt = Date.now() + crop.durationSec * 1000;
    AUDIO.playClick(); saveState(); hooks.onStateChange("full"); return true;
  }
  function harvestPlot(idx) {
    const plot = state.farm[idx]; if (!plot || !plot.cropId) return false;
    if (Date.now() < plot.readyAt) { plot.readyAt -= 10000; AUDIO.playClick(); saveState(); hooks.onStateChange("full"); hooks.onToast("Tưới nước: -10s!"); return true; }
    const crop = DATA.FARM_CROPS.find((c) => c.id === plot.cropId);
    if (crop) { state[crop.rewardType] = (state[crop.rewardType] || 0) + crop.rewardAmt; state.daily.dFarm = (state.daily.dFarm || 0) + 1; hooks.onToast(`Thu hoạch ${crop.name}: +${crop.rewardAmt}!`); }
    plot.cropId = null; plot.readyAt = 0; AUDIO.playHarvest(); saveState(); hooks.onStateChange("full"); return true;
  }
  function harvestAllFarm() {
    const now = Date.now(); let n = 0;
    state.farm.forEach((p) => { if (p.cropId && now >= p.readyAt) { const c = DATA.FARM_CROPS.find((x) => x.id === p.cropId); if (c) state[c.rewardType] += c.rewardAmt; p.cropId = null; p.readyAt = 0; n++; } });
    if (n > 0) { state.daily.dFarm = (state.daily.dFarm || 0) + n; AUDIO.playHarvest(); saveState(); hooks.onStateChange("full"); hooks.onToast(`Thu hoạch nhanh ${n} ô!`); }
  }

  function redeemCode(raw) {
    const code = (raw || "").trim().toUpperCase();
    if (!code) { hooks.onToast("Hãy nhập mã Giftcode!"); return false; }
    if (state.redeemedCodes[code]) { hooks.onToast("Mã này đã dùng rồi!"); return false; }
    const gift = DATA.GIFTCODES[code]; if (!gift) { hooks.onToast("Mã không hợp lệ! Thử: V3CHIEUTHAN"); return false; }
    state.redeemedCodes[code] = Date.now(); grantReward(gift); AUDIO.playChestOpen(4); saveState(); hooks.onStateChange("full");
    hooks.onToast(`Nhận thành công: ${gift.label}!`); return true;
  }

  function challengeBossManually() { AUDIO.unlock(); battleMode = "stage"; if (state.stage % 10 !== 0) state.stage = Math.min(state.maxStage + 1, Math.ceil(state.stage / 10) * 10); spawnBattle(); hooks.onStateChange("full"); }
  function startTowerBattle() { AUDIO.unlock(); state.daily.dTower = (state.daily.dTower || 0) + 1; battleMode = "tower"; activeTowerFloor = state.towerFloor; spawnBattle(); hooks.onStateChange("full"); }
  function cycleSpeed() { state.speed = state.speed === 1 ? 2 : state.speed === 2 ? 3 : 1; AUDIO.playClick(); saveState(); hooks.onStateChange("hud"); }
  function toggleAutoBoss() { state.autoBoss = !state.autoBoss; AUDIO.playClick(); saveState(); hooks.onStateChange("hud"); }
  function toggleSound() { state.soundOn = !state.soundOn; AUDIO.setEnabled(state.soundOn); if (state.soundOn) AUDIO.playClick(); saveState(); hooks.onStateChange("full"); }
  function toggleBgm() { state.bgmOn = !state.bgmOn; AUDIO.setBgmEnabled(state.bgmOn); saveState(); hooks.onStateChange("full"); }

  function getTotalPower() {
    const aura = DATA.getTeamAura(state.lineup), glob = DATA.getGlobalBonuses(state);
    return state.lineup.reduce((s, id) => s + (id && state.heroes[id] ? DATA.getHeroPower(id, state.heroes[id], aura, glob, state.gearBag) : 0), 0);
  }

  function init(canvasEl, uiHooks) {
    canvas = canvasEl; ctx = canvas.getContext("2d"); Object.assign(hooks, uiHooks || {});
    state = loadState(); AUDIO.setEnabled(state.soundOn); AUDIO.setBgmEnabled(state.bgmOn);
    spawnBattle(); calcOfflineRewards();
    window.addEventListener("visibilitychange", () => { if (document.hidden) saveState(); });
    window.addEventListener("beforeunload", saveState);
    if (rafId) cancelAnimationFrame(rafId); lastFrame = 0; rafId = requestAnimationFrame(loop);
  }

  window.TQB.GAME = {
    init, getState: () => state, getBattleMode: () => battleMode, getActiveTowerFloor: () => activeTowerFloor,
    getDrumCombo: () => drumCombo, getTotalPower, saveState, resetAllData, tapDrum, claimOfflineRewards,
    challengeBossManually, startTowerBattle, levelUpHero, starUpHero, tierUpHero,
    autoEquipHero, upgradeGear, salvageSpareGear,
    unlockOrStarPet, equipPet, upgradeFormation, upgradeArtifact,
    setLineupSlot, autoBestLineup, pullGacha, pickRedHero, openChest,
    getArenaRivals, fightArena, startWorldBoss, sweepDungeon, stealNeighborPeach, castFishingRod,
    claimMilestone, claimDailyLogin, claimQuest, claimAchievement, buyShopItem,
    plantCrop, harvestPlot, harvestAllFarm, redeemCode,
    cycleSpeed, toggleAutoBoss, toggleSound, toggleBgm, todayStr
  };
})();
