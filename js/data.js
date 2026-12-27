/* ============================================================
   Tam Quốc Béo - V3.0 Complete Game Data Catalog (js/data.js)
   Full Tây Du Béo-parity systems: 36 Heroes (clean names),
   Breakthrough Tiers & Passives, 4-Slot Equipment, 8 Pets,
   5 Formations, 6 Artifacts, 1000-Pull Milestones, 7-Day Login,
   Quests, Achievements, Shop, Dungeons, World Boss, Arena & Fish.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};

  const FACTIONS = {
    thuc: { id: "thuc", name: "Thục", seal: "蜀", color: "#228b4d", colorLight: "#43c477", bg: "#daf7e6", border: "#155930", desc: "Nghĩa khí đầy bụng" },
    nguy: { id: "nguy", name: "Ngụy", seal: "魏", color: "#235fb3", colorLight: "#4c91ed", bg: "#daeaff", border: "#163b73", desc: "Đa mưu bụng bự" },
    ngo:  { id: "ngo",  name: "Ngô",  seal: "吳", color: "#cf4b1f", colorLight: "#f57c45", bg: "#ffe5d6", border: "#8a2d0e", desc: "Lửa cháy chảo dầu" },
    quan: { id: "quan", name: "Quần", seal: "群", color: "#7c32b5", colorLight: "#b46be8", bg: "#f2dcff", border: "#4d1a75", desc: "Bựa vô đối thủ" }
  };

  const FACTION_AURAS = [
    { count: 5, hp: 0.30, atk: 0.25, def: 0.25, label: "5 cùng phe: +30% HP, +25% Công/Thủ" },
    { count: 4, hp: 0.20, atk: 0.16, def: 0.16, label: "4 cùng phe: +20% HP, +16% Công/Thủ" },
    { count: 3, hp: 0.12, atk: 0.10, def: 0.10, label: "3 cùng phe: +12% HP, +10% Công/Thủ" }
  ];

  const ROLES = {
    tank:    { id: "tank",    name: "Đỡ Đòn",    short: "Tank", color: "#b57614", passiveDesc: "+18% Giáp & HP" },
    dps:     { id: "dps",     name: "Cận Chiến", short: "DPS",  color: "#c92a2a", passiveDesc: "+18% Công & +10% CRIT" },
    mage:    { id: "mage",    name: "Mưu Sĩ",    short: "AoE",  color: "#3b5bdb", passiveDesc: "+20% Sát thương nộ" },
    support: { id: "support", name: "Hỗ Trợ",    short: "SP",   color: "#1c8a6c", passiveDesc: "+15% Tốc đánh đội" }
  };

  const RARITIES = [
    { id: "luc", idx: 0, name: "Lục", label: "Phổ thông",  color: "#2d9e49", colorLight: "#65d981", bg: "#e2f8e8", border: "#1b612d", mult: 0.90, shardDup: 10 },
    { id: "lam", idx: 1, name: "Lam", label: "Hiếm",       color: "#226fd1", colorLight: "#63aef7", bg: "#dfeeff", border: "#144280", mult: 1.05, shardDup: 15 },
    { id: "tim", idx: 2, name: "Tím", label: "Tinh anh",   color: "#8634cc", colorLight: "#c484fa", bg: "#f2e2ff", border: "#4e1a7a", mult: 1.25, shardDup: 20 },
    { id: "cam", idx: 3, name: "Cam", label: "Truyền kỳ",  color: "#eb6f0e", colorLight: "#ffbc52", bg: "#fff0d6", border: "#9c4400", mult: 1.50, shardDup: 30 },
    { id: "do",  idx: 4, name: "Đỏ",  label: "Thần tướng", color: "#d61c2b", colorLight: "#ff6b78", bg: "#ffe0e3", border: "#820e17", mult: 1.85, shardDup: 50 }
  ];

  const STAR_SHARDS_REQ = [0, 15, 30, 50, 80, 120, 180, 260, 360, 500];
  const MAX_STARS = 10;
  const MAX_TIER = 10; // Đột phá / Tăng bậc

  // Passive bonus unlocked per breakthrough tier!
  const PASSIVES = {
    atk_pct:  { name: "Cuồng Lực",   desc: "+{v}% Công",         base: 8,  step: 4 },
    hp_pct:   { name: "Thân Bất Hoại", desc: "+{v}% HP tối đa",  base: 10, step: 5 },
    crit:     { name: "Sát Tâm",     desc: "+{v}% Tỷ lệ CRIT",   base: 5,  step: 2.5 },
    lifesteal:{ name: "Hút Sinh Lực", desc: "Hút {v}% ST thành HP", base: 6, step: 2.5 },
    start_rage:{ name: "Khí Thế",    desc: "+{v} Nộ khởi đầu",   base: 15, step: 7 },
    dmg_red:  { name: "Hộ Thể",      desc: "Giảm {v}% ST nhận",  base: 6,  step: 2.5 },
    haste:    { name: "Thần Tốc",    desc: "+{v}% Tốc đánh",     base: 6,  step: 3 }
  };

  function makeHero(id, name, title, faction, role, rarity, hp, atk, def, spd, range, ultName, ultDesc, ultType, ultPower, passive, quote, palette, style) {
    return {
      id, name, title, faction, role, rarity,
      baseHp: hp, baseAtk: atk, baseDef: def, atkSpeed: spd, range,
      ultName, ultDesc, ultType, ultPower, passive, quote, palette, style
    };
  }

  // 36 Distinct Three Kingdoms Heroes (9 per faction, zero "Béo" in hero names!)
  const HEROES = [
    // ==================== THỤC (9) ====================
    makeHero("luu_bi", "Lưu Bị", "Hoàng Thúc Tai Dài", "thuc", "support", 3, 1120, 105, 58, 0.95, "melee",
      "Khóc Lóc Cầu Hòa", "Hồi 32% HP cả đội & tăng +25% Công 5s.", "team_heal_buff", 0.32, "hp_pct",
      "Đừng đánh ta mà, ta hiền khô à!", { primary: "#228b4d", secondary: "#f5c542", skin: "#ffddc4", accent: "#8ef0b5", dark: "#165930" },
      { hat: "luu_bi", beard: "none", eye: "smile", mouth: "smirk", weapon: "twin_swords", ears: "long" }),
    makeHero("quan_vu", "Quan Vũ", "Mỹ Nhiêm Công", "thuc", "dps", 4, 1220, 175, 64, 1.0, "melee",
      "Thanh Long Phá Trận", "Quét Yển Nguyệt Đao gây 320% ST xuyên 2 địch (dễ CRIT).", "cleave_crit", 3.2, "crit",
      "Râu dài ba chòm quét sạch bụi!", { primary: "#1e7a42", secondary: "#f0be3e", skin: "#d95645", accent: "#52e695", dark: "#124224" },
      { hat: "quan_vu", beard: "quan_vu", eye: "phoenix", mouth: "smirk", weapon: "guan_dao", cape: true }),
    makeHero("truong_phi", "Trương Phi", "Mãnh Tướng Trường Bản", "thuc", "tank", 3, 1580, 118, 84, 0.88, "melee",
      "Hét Vỡ Màng Nhĩ", "Gầm gây 190% ST toàn địch, choáng 2.2s & khiên 25% HP.", "aoe_stun_shield", 1.9, "dmg_red",
      "Ra đây uống rượu với ta!", { primary: "#263f33", secondary: "#de9f33", skin: "#916244", accent: "#f24e3d", dark: "#15241c" },
      { hat: "spiky_band", beard: "wild", eye: "bulge", mouth: "scream", weapon: "serpent_spear" }),
    makeHero("trieu_van", "Triệu Vân", "Thường Sơn Bạch Bào", "thuc", "dps", 3, 1160, 152, 60, 1.18, "melee",
      "Long Đảm Liên Kích", "Đâm 4 nhát tổng 340% ST & hồi 15% HP.", "multi_strike", 3.4, "haste",
      "Lăn nhanh né không kịp đâu!", { primary: "#eaf3f7", secondary: "#2c7bd4", skin: "#ffe2c8", accent: "#6ebeff", dark: "#2b4d78" },
      { hat: "plume_helm", beard: "none", eye: "sharp", mouth: "smirk", weapon: "silver_spear", cape: true }),
    makeHero("gia_cat_luong", "Gia Cát Lượng", "Ngọa Long Quân Sư", "thuc", "mage", 4, 980, 185, 48, 0.92, "ranged",
      "Gọi Gió Mưa Bão Bụi", "Bão bụi gây 250% ST toàn địch & giảm 35% tốc đánh.", "aoe_storm", 2.5, "start_rage",
      "Quạt nhẹ cái là bay màu!", { primary: "#f2f8f4", secondary: "#246652", skin: "#ffe1c7", accent: "#6bd1b4", dark: "#1a4236" },
      { hat: "bagua_cap", beard: "goatee", eye: "sage", mouth: "smirk", weapon: "fan_white" }),
    makeHero("ma_sieu", "Mã Siêu", "Cẩm Mã Siêu", "thuc", "dps", 4, 1200, 182, 58, 1.15, "melee",
      "Thiết Kỵ Quét Ngang", "Lao chớp gây 330% ST xuyên 3 địch + CRIT.", "cleave_crit", 3.3, "atk_pct",
      "Sư tử Tây Lương tới đây!", { primary: "#dcecf7", secondary: "#d49c24", skin: "#ffe0c4", accent: "#52d1ff", dark: "#214061" },
      { hat: "lion_helm", beard: "none", eye: "fierce", mouth: "grin", weapon: "silver_spear", cape: true }),
    makeHero("hoang_trung", "Hoàng Trung", "Lão Thần Tiễn", "thuc", "dps", 2, 1020, 148, 48, 1.12, "ranged",
      "Bách Bộ Xuyên Dương", "Bắn mũi tên xuyên giáp 300% ST chắc chắn CRIT.", "lifesteal_hit", 3.0, "crit",
      "Già mà bắn vẫn bách phát bách trúng!", { primary: "#2e7a48", secondary: "#e6b83c", skin: "#f5c8a8", accent: "#9bf272", dark: "#174226" },
      { hat: "bandana_gold", beard: "white_long", eye: "sharp", mouth: "smirk", weapon: "bow" }),
    makeHero("nguy_dien", "Ngụy Diên", "Mãnh Tướng Phản Cốt", "thuc", "tank", 1, 1420, 112, 70, 0.90, "melee",
      "Hắc Đao Xoáy Lốc", "Xoay đao gây 195% ST diện rộng & tạo khiên 28% HP.", "shield_slam", 1.95, "lifesteal",
      "Nhìn gì mà nhìn, chém luôn giờ!", { primary: "#2e543a", secondary: "#b8432b", skin: "#f0bfa0", accent: "#f26b4f", dark: "#172e1e" },
      { hat: "iron_helm", beard: "short", eye: "angry", mouth: "scream", weapon: "cleaver" }),
    makeHero("khuong_duy", "Khương Duy", "Ấu Lân Kỳ Tài", "thuc", "mage", 0, 960, 134, 46, 0.98, "ranged",
      "Kế Phục Binh Bụi Cỏ", "Gây 190% ST toàn địch & rút máu hồi đội.", "aoe_drain", 1.9, "start_rage",
      "Đệ tử Ngọa Long điểm danh!", { primary: "#3d8f5d", secondary: "#f0cf65", skin: "#ffe2c8", accent: "#8ef5bc", dark: "#1d4d30" },
      { hat: "scholar_cap", beard: "none", eye: "sharp", mouth: "smirk", weapon: "fan_white" }),

    // ==================== NGỤY (9) ====================
    makeHero("tao_thao", "Tào Tháo", "Gian Hùng Loạn Thế", "nguy", "support", 4, 1200, 148, 64, 1.0, "ranged",
      "Thà Ta Phụ Thiên Hạ", "Cười Ha Ha Ha gây 200% ST toàn địch & +30% Công đội.", "aoe_buff", 2.0, "atk_pct",
      "Ha ha ha! Ăn thêm bát nữa!", { primary: "#3f2966", secondary: "#f0be3e", skin: "#ffe1c7", accent: "#a46ef5", dark: "#211438" },
      { hat: "emperor_cap", beard: "stache", eye: "sly", mouth: "laugh", weapon: "sword_star", cape: true }),
    makeHero("tu_ma_y", "Tư Mã Ý", "Trọng Đạt Ẩn Nhẫn", "nguy", "mage", 3, 980, 162, 50, 0.96, "ranged",
      "Giả Bệnh Trộm Bánh", "Thả khói độc gây 230% ST toàn địch & hồi máu đội.", "aoe_drain", 2.3, "start_rage",
      "Khụ khụ... xin húp nốt nồi lẩu!", { primary: "#254073", secondary: "#9d5be3", skin: "#f7dac8", accent: "#60fa95", dark: "#142342" },
      { hat: "hood_cap", beard: "goatee", eye: "narrow", mouth: "smirk", weapon: "fan_dark" }),
    makeHero("hua_chu", "Hứa Chử", "Hổ Si Bụng Mỡ", "nguy", "tank", 2, 1480, 102, 76, 0.85, "melee",
      "Bụng Mỡ Phản Đòn", "Đập bụng tạo khiên 35% HP & gây 200% ST.", "shield_slam", 2.0, "hp_pct",
      "Đấm vào bụng nảy ra tận cổng!", { primary: "#365f96", secondary: "#de953a", skin: "#f5c7a3", accent: "#e85a48", dark: "#1f3759" },
      { hat: "topknot", beard: "none", eye: "goofy", mouth: "drool", weapon: "hammer", belly: true }),
    makeHero("ha_hau_don", "Hạ Hầu Đôn", "Độc Nhãn Mãnh Tướng", "nguy", "dps", 1, 1120, 128, 56, 1.05, "melee",
      "Nuốt Đòn Phản Chát", "Chém 270% ST & hút 35% HP.", "lifesteal_hit", 2.7, "lifesteal",
      "Che 1 mắt cho ngầu!", { primary: "#22467a", secondary: "#d44b39", skin: "#f5c8a8", accent: "#5090e6", dark: "#122645" },
      { hat: "spiky", beard: "none", eye: "eyepatch", mouth: "smirk", weapon: "cleaver" }),
    makeHero("truong_lieu", "Trương Liêu", "Oai Chấn Hợp Phì", "nguy", "dps", 4, 1210, 180, 62, 1.12, "melee",
      "Bát Bách Phá Thập Vạn", "Chém 4 nhát liên hoàn 360% ST & hồi HP.", "multi_strike", 3.6, "haste",
      "Nghe tên ta trẻ con nín khóc!", { primary: "#1e4b8a", secondary: "#f0c243", skin: "#ffe0c4", accent: "#78c4ff", dark: "#0f284d" },
      { hat: "iron_helm", beard: "short", eye: "fierce", mouth: "smirk", weapon: "guan_dao", cape: true }),
    makeHero("quach_gia", "Quách Gia", "Quỷ Tài Ngọa Hổ", "nguy", "mage", 3, 950, 174, 46, 0.98, "ranged",
      "Thập Thắng Bão Tuyết", "Bão băng gây 240% ST toàn địch & làm chậm 4s.", "aoe_storm", 2.4, "crit",
      "Tính sẵn 10 nước rồi nhé!", { primary: "#304f87", secondary: "#a8e6ff", skin: "#fff0e8", accent: "#8ce0ff", dark: "#172b52" },
      { hat: "scholar_cap", beard: "none", eye: "sly", mouth: "smirk", weapon: "fan_white" }),
    makeHero("dien_vi", "Điển Vi", "Cổ Lai Ác Lai", "nguy", "tank", 3, 1620, 114, 82, 0.86, "melee",
      "Song Kích Hộ Chúa", "Dậm đất gây 195% ST toàn địch, choáng 1.8s & khiên.", "aoe_stun_shield", 1.95, "dmg_red",
      "Ta đứng đây đố ai qua!", { primary: "#2b3e5c", secondary: "#c99232", skin: "#b8825d", accent: "#ff784f", dark: "#142033" },
      { hat: "bald", beard: "wild", eye: "angry", mouth: "scream", weapon: "hammer" }),
    makeHero("chan_co", "Chân Cơ", "Lạc Thần Mỹ Nhân", "nguy", "support", 2, 1020, 104, 52, 1.04, "ranged",
      "Thủy Mạc Hồi Sinh", "Hồi 30% HP cả đội & tăng +25% tốc đánh.", "team_heal_haste", 0.30, "hp_pct",
      "Nhìn sóng nước cho mát mặt nha!", { primary: "#3e7ec9", secondary: "#d9f0ff", skin: "#fff0e8", accent: "#99d6ff", dark: "#1f4575" },
      { hat: "buns_blue", beard: "none", eye: "sparkle", mouth: "cute", weapon: "fan_silk" }),
    makeHero("ha_hau_uyen", "Hạ Hầu Uyên", "Thần Tốc Xạ Thủ", "nguy", "dps", 0, 980, 136, 46, 1.22, "ranged",
      "Liên Châu Thần Tiễn", "Bắn 4 mũi tên tổng 290% ST.", "multi_strike", 2.9, "haste",
      "Bắn nhanh hơn cả gió mùa!", { primary: "#2c5b94", secondary: "#d99d29", skin: "#f5c8a8", accent: "#73b9ff", dark: "#163254" },
      { hat: "bandana_gold", beard: "short", eye: "sharp", mouth: "grin", weapon: "bow" }),

    // ==================== NGÔ (9) ====================
    makeHero("chu_du", "Chu Du", "Mỹ Chu Lang Đô Đốc", "ngo", "mage", 3, 990, 168, 48, 1.02, "ranged",
      "Hỏa Thiêu Xích Bích", "Bão lửa gây 245% ST toàn địch & thiêu đốt 4s.", "aoe_burn", 2.45, "atk_pct",
      "Quạt bếp than lên anh em!", { primary: "#d94326", secondary: "#f7c948", skin: "#ffe2c6", accent: "#ff9b3d", dark: "#7a1f0f" },
      { hat: "chu_du", beard: "none", eye: "sharp", mouth: "smirk", weapon: "fan_fire", cape: true }),
    makeHero("ton_quyen", "Tôn Quyền", "Chúa Tể Giang Đông", "ngo", "support", 2, 1140, 108, 58, 0.96, "ranged",
      "Gọi Viện Binh Bán Trà", "Hồi 28% HP đội & tăng +30% tốc đánh 4.5s.", "team_heal_haste", 0.28, "hp_pct",
      "Uống trà Giang Đông mát ruột!", { primary: "#c93d1c", secondary: "#f5c542", skin: "#ffd8b8", accent: "#ff9d57", dark: "#6e1f0d" },
      { hat: "jade_crown", beard: "red", eye: "goofy", mouth: "smirk", weapon: "sword" }),
    makeHero("cam_ninh", "Cam Ninh", "Cẩm Phàm Hải Tặc", "ngo", "dps", 2, 1060, 146, 50, 1.24, "melee",
      "Chuông Reo Cướp Vàng", "Loạn trảm 300% ST & rớt thêm túi Vàng!", "coin_slash", 3.0, "crit",
      "Leng keng là bay túi tiền!", { primary: "#e0691f", secondary: "#283047", skin: "#f0bfa0", accent: "#ffd43b", dark: "#7a360d" },
      { hat: "pirate", beard: "none", eye: "sharp", mouth: "grin", weapon: "cleaver" }),
    makeHero("hoang_cai", "Hoàng Cái", "Lão Tướng Khổ Nhục", "ngo", "tank", 0, 1380, 92, 72, 0.85, "melee",
      "Khổ Nhục Kế Đập Mặt", "Mái chèo lửa gây 180% ST & tạo khiên 30% HP.", "shield_slam", 1.8, "dmg_red",
      "Càng đánh ta càng lì đòn!", { primary: "#b53f1d", secondary: "#ebdec7", skin: "#f2be99", accent: "#ff7a29", dark: "#631e0a" },
      { hat: "bald_band", beard: "none", eye: "angry", mouth: "scream", weapon: "oar" }),
    makeHero("luc_ton", "Lục Tốn", "Thư Sinh Phóng Hỏa", "ngo", "mage", 4, 1000, 188, 48, 1.04, "ranged",
      "Hỏa Thiêu Liên Doanh", "Đốt cháy toàn địch 265% ST + thiêu đốt 5s!", "aoe_burn", 2.65, "start_rage",
      "Châm diêm thôi cũng thắng!", { primary: "#e34f24", secondary: "#ffe07a", skin: "#fff0e3", accent: "#ffae42", dark: "#82250b" },
      { hat: "scholar_cap", beard: "none", eye: "sage", mouth: "smirk", weapon: "fan_fire" }),
    makeHero("ton_sach", "Tôn Sách", "Tiểu Bá Vương", "ngo", "dps", 4, 1230, 184, 60, 1.14, "melee",
      "Bá Vương Phá Trận", "Quẩy đại thương gây 345% ST xuyên 2 địch (CRIT).", "cleave_crit", 3.45, "atk_pct",
      "Ai cản đường Tiểu Bá Vương?", { primary: "#cf381f", secondary: "#ffd43b", skin: "#ffe0c4", accent: "#ff8c42", dark: "#751b0c" },
      { hat: "plume_helm", beard: "none", eye: "fierce", mouth: "grin", weapon: "halberd", cape: true }),
    makeHero("thai_su_tu", "Thái Sử Từ", "Mãnh Tướng Đông Ngô", "ngo", "dps", 3, 1140, 158, 56, 1.18, "ranged",
      "Song Kích Xuyên Giáp", "Bắn/phóng 4 phát tổng 330% ST.", "multi_strike", 3.3, "haste",
      "Bắn chuẩn không cần chỉnh!", { primary: "#c44b23", secondary: "#f0be3e", skin: "#f7c9a6", accent: "#ff9b54", dark: "#69230c" },
      { hat: "iron_helm", beard: "short", eye: "sharp", mouth: "smirk", weapon: "bow" }),
    makeHero("dai_kieu", "Đại Kiều", "Quốc Sắc Giang Đông", "ngo", "support", 3, 1020, 110, 52, 1.05, "ranged",
      "Hoa Sen Chữa Lành", "Hồi 36% HP đội & tăng +22% Công.", "team_heal_buff", 0.36, "hp_pct",
      "Uống ngụm nước mát nhé!", { primary: "#f07c48", secondary: "#ffe6cc", skin: "#fff0e8", accent: "#ffb380", dark: "#8c3c19" },
      { hat: "buns_pink", beard: "none", eye: "sparkle", mouth: "cute", weapon: "fan_silk" }),
    makeHero("tieu_kieu", "Tiểu Kiều", "Thiên Hương Mập Mạp", "ngo", "mage", 1, 940, 140, 44, 1.08, "ranged",
      "Pháo Hoa Đốt Lông", "Tung pháo lửa gây 205% ST toàn địch + đốt.", "aoe_burn", 2.05, "crit",
      "Chú Chu Du khen ta đẹp hoài!", { primary: "#f55c47", secondary: "#ffe48f", skin: "#fff0e8", accent: "#ffc266", dark: "#912617" },
      { hat: "buns_pink", beard: "none", eye: "sparkle", mouth: "cute", weapon: "fan_fire" }),

    // ==================== QUẦN HÙNG (9) ====================
    makeHero("lu_bo", "Lữ Bố", "Chiến Thần Vô Song", "quan", "dps", 4, 1280, 196, 62, 1.08, "melee",
      "Vả Bay Xích Thố", "Quẩy Phương Thiên Họa Kích giáng 380% ST (CRIT toàn sân!).", "lu_bo_smash", 3.8, "crit",
      "Vừa ngầu vừa mũm mĩm chỉ có ta!", { primary: "#991b34", secondary: "#f7c948", skin: "#ffddc4", accent: "#ff4757", dark: "#4f0c1a" },
      { hat: "lu_bo", beard: "none", eye: "fierce", mouth: "smirk", weapon: "halberd", cape: true }),
    makeHero("dieu_thuyen", "Điêu Thuyền", "Bế Nguyệt Mỹ Nhân", "quan", "support", 3, 1020, 118, 52, 1.04, "ranged",
      "Mỹ Nhân Ký Nút Vả", "Thả tim gây mê 1.8s, 140% ST & hồi 30% HP đội.", "charm_heal", 0.30, "hp_pct",
      "Má phúng phính vậy sao nỡ đánh?", { primary: "#eb6c9b", secondary: "#ffe0ed", skin: "#fff0e8", accent: "#ff9ec2", dark: "#8c2b52" },
      { hat: "buns_pink", beard: "none", eye: "sparkle", mouth: "cute", weapon: "fan_silk", ribbon: true }),
    makeHero("hoa_da", "Hoa Đà", "Thần Y Hồ Lô", "quan", "support", 2, 1060, 96, 54, 0.94, "ranged",
      "Bơm Thuốc Quá Liều", "Hồi 42% HP toàn đội & +20% Công 4s.", "team_heal_buff", 0.42, "start_rage",
      "Uống lố 1 viên chạy như tên lửa!", { primary: "#6239ad", secondary: "#e6f5de", skin: "#ffe0c7", accent: "#4ce07a", dark: "#341b61" },
      { hat: "med_cap", beard: "white_fluff", eye: "glasses", mouth: "smirk", weapon: "med_staff", gourd: true }),
    makeHero("dong_trac", "Đổng Trác", "Ma Vương Đùi Gà", "quan", "tank", 1, 1500, 96, 74, 0.78, "melee",
      "Đè Bẹp Nhân Gian", "Dậm bụng gây 210% ST toàn địch & choáng 1.5s.", "belly_flop", 2.1, "hp_pct",
      "Ai cướp đùi gà ta đè xẹp lép!", { primary: "#4c2254", secondary: "#e6b437", skin: "#f5c7a3", accent: "#e0485c", dark: "#29102e" },
      { hat: "tyrant_crown", beard: "fan", eye: "goofy", mouth: "laugh", weapon: "drumstick", belly: true, cape: true }),
    makeHero("vien_thieu", "Viên Thiệu", "Công Tử Rải Tiền", "quan", "mage", 0, 940, 132, 44, 0.94, "ranged",
      "Của Cải Đè Chết Địch", "Mưa tiền vàng 195% ST toàn địch & rớt Vàng.", "coin_rain", 1.95, "atk_pct",
      "Nhà ta có mỗi điều kiện!", { primary: "#9c6816", secondary: "#ffe066", skin: "#ffddc4", accent: "#9147c4", dark: "#573709" },
      { hat: "tall_crown", beard: "none", eye: "monocle", mouth: "smirk", weapon: "banner" }),
    makeHero("truong_giac", "Trương Giác", "Đại Hiền Lương Sư", "quan", "mage", 4, 1020, 190, 48, 0.96, "ranged",
      "Hoàng Thiên Đang Lập", "Giáng sét vàng gây 270% ST toàn địch & giảm tốc.", "aoe_storm", 2.7, "start_rage",
      "Thương thiên dĩ tử, hoàng thiên đương lập!", { primary: "#cc9b18", secondary: "#ffe875", skin: "#ffdfc4", accent: "#fff380", dark: "#694d07" },
      { hat: "emperor_cap", beard: "white_long", eye: "sly", mouth: "laugh", weapon: "staff", cape: true }),
    makeHero("ta_tu", "Tả Từ", "Huyền Thuật Tiên Ông", "quan", "support", 4, 1080, 136, 56, 1.0, "ranged",
      "Biến Cừu Hồi Máu", "Choáng toàn địch 1.6s, 150% ST & hồi 35% HP đội.", "charm_heal", 0.35, "dmg_red",
      "Hô biến phát cả đám thành bánh bao!", { primary: "#5a3d8c", secondary: "#f0db9e", skin: "#ffe2c8", accent: "#c799ff", dark: "#2b1c47" },
      { hat: "bagua_cap", beard: "white_long", eye: "glasses", mouth: "smirk", weapon: "med_staff", gourd: true }),
    makeHero("nhan_luong", "Nhan Lương", "Mãnh Tướng Hà Bắc", "quan", "dps", 2, 1140, 144, 54, 1.02, "melee",
      "Đại Đao Chặt Đôi", "Chém mạnh 285% ST & hút 35% HP.", "lifesteal_hit", 2.85, "lifesteal",
      "Văn Xú đâu, xông lên!", { primary: "#8f4d22", secondary: "#e6b83c", skin: "#f2c29d", accent: "#ff9b54", dark: "#4a250d" },
      { hat: "iron_helm", beard: "short", eye: "angry", mouth: "grin", weapon: "cleaver" }),
    makeHero("hoa_hung", "Hoa Hùng", "Tiên Phong Chém Gió", "quan", "tank", 1, 1440, 106, 72, 0.86, "melee",
      "Thiết Chùy Đập Đất", "Gây 190% ST & tạo khiên 32% HP.", "shield_slam", 1.9, "dmg_red",
      "Chưa nóng rượu ta đã thắng rồi!", { primary: "#7d2828", secondary: "#d4a238", skin: "#e6a885", accent: "#ff6666", dark: "#401111" },
      { hat: "iron_helm", beard: "wild", eye: "angry", mouth: "scream", weapon: "hammer" })
  ];

  const HERO_MAP = {};
  HEROES.forEach((h) => { HERO_MAP[h.id] = h; });

  // Enemies & Bosses
  const ENEMIES = [
    { id: "khan_vang", name: "Lính Khăn Vàng", kind: "grunt", color: "#dfb024", dark: "#8c690b", weapon: "hoe" },
    { id: "cuop_rung", name: "Sơn Tặc Rừng", kind: "bandit", color: "#78573b", dark: "#45301f", weapon: "club" },
    { id: "dao_phu", name: "Đao Phủ Hắc Ám", kind: "brute", color: "#963333", dark: "#571a1a", weapon: "cleaver" },
    { id: "cung_thu", name: "Cung Thủ Khăn Xanh", kind: "archer", color: "#4a783a", dark: "#2a4720", weapon: "bow" },
    { id: "phap_su", name: "Đạo Sĩ Phét", kind: "caster", color: "#5e438a", dark: "#342252", weapon: "staff" }
  ];

  const BOSSES = [
    { id: "boss_truong_giac", name: "Trương Giác", title: "Đại Hiền Lương Sư", color: "#d99d1c", weapon: "staff", heroLike: "truong_giac" },
    { id: "boss_hoa_hung", name: "Hoa Hùng", title: "Tướng Tiên Phong", color: "#8c2626", weapon: "hammer", heroLike: "hoa_hung" },
    { id: "boss_dong_trac", name: "Đổng Trác", title: "Vua Đùi Gà", color: "#59225c", weapon: "drumstick", heroLike: "dong_trac" },
    { id: "boss_nhan_luong", name: "Nhan Lương", title: "Mãnh Tướng Hà Bắc", color: "#965920", weapon: "cleaver", heroLike: "nhan_luong" },
    { id: "boss_lu_bo", name: "Lữ Bố Ma Vương", title: "Chiến Thần Cuồng Nộ", color: "#a31538", weapon: "halberd", heroLike: "lu_bo" },
    { id: "boss_tao_thao", name: "Tào Tháo Ma Chúa", title: "Cười Đểu Vô Song", color: "#3b216b", weapon: "sword_star", heroLike: "tao_thao" },
    { id: "boss_tu_ma_y", name: "Tư Mã Ý", title: "Quân Sư Bóng Đêm", color: "#203763", weapon: "fan_dark", heroLike: "tu_ma_y" }
  ];

  const WORLD_BOSSES = [
    { id: "wb_nien_thu", name: "Niên Thú Ma Vương", title: "Boss Thế Giới Hôm Nay", color: "#b51f29", weapon: "halberd", heroLike: null },
    { id: "wb_xich_long", name: "Xích Long Cổ Đại", title: "Thần Long Phá Thiên", color: "#c94d14", weapon: "guan_dao", heroLike: null }
  ];

  const ARENA_THEMES = [
    { name: "Đào Viên Xuân Sắc", skyTop: "#5bb9f5", skyMid: "#bce9ff", skyBot: "#fff4d9", farMtn: "#92bcd4", midMtn: "#6ca677", hill1: "#6ebd5d", hill2: "#499442", groundTop: "#f0d399", groundMid: "#d9b06a", groundDark: "#b58a48", grass: "#59ab3f", flag: "#228b4d", treeType: "peach", petal: "#ffb0c8", fog: "rgba(255,244,217,0.35)" },
    { name: "Hoàng Cân Hoàng Hôn", skyTop: "#d96b43", skyMid: "#ffab61", skyBot: "#ffebad", farMtn: "#b57a67", midMtn: "#a36942", hill1: "#c98b3e", hill2: "#8f5922", groundTop: "#e6b877", groundMid: "#c99453", groundDark: "#9c6d38", grass: "#b0962a", flag: "#e6b82e", treeType: "autumn", petal: "#ff9b54", fog: "rgba(255,220,160,0.32)" },
    { name: "Xích Bích Lửa Cháy", skyTop: "#8f2c2b", skyMid: "#e3643d", skyBot: "#ffcb7d", farMtn: "#824542", midMtn: "#73302b", hill1: "#a64533", hill2: "#6b281d", groundTop: "#d99a6a", groundMid: "#b57548", groundDark: "#854f2b", grass: "#b85c28", flag: "#d94326", treeType: "ember", petal: "#ffdd57", fog: "rgba(255,150,80,0.28)" },
    { name: "Hổ Lao Quan Thành", skyTop: "#5476a8", skyMid: "#9cbbe0", skyBot: "#e6eef7", farMtn: "#8899b5", midMtn: "#667891", hill1: "#738699", hill2: "#4d5d70", groundTop: "#ded2bd", groundMid: "#bfb097", groundDark: "#94846d", grass: "#6e8759", flag: "#7c32b5", treeType: "pine", petal: "#dce8ff", fog: "rgba(230,238,247,0.36)" }
  ];

  // ==================== 4-SLOT EQUIPMENT ====================
  const GEAR_SLOTS = [
    { id: "weapon", name: "Vũ Khí", stat: "atk", icon: "sword", names: ["Kiếm Gỗ", "Thương Thép", "Đao Bạc", "Thanh Long Đao", "Phương Thiên Kích"] },
    { id: "armor",  name: "Áo Giáp", stat: "hp",  icon: "armor", names: ["Áo Vải", "Giáp Da", "Giáp Sắt", "Huyền Thiết Giáp", "Long Lân Giáp"] },
    { id: "helm",   name: "Chiến Khôi", stat: "def", icon: "helm", names: ["Khăn Vải", "Mũ Đồng", "Mũ Sắt", "Kim Khôi", "Phượng Vũ Khôi"] },
    { id: "boots",  name: "Chiến Hài", stat: "hp",  icon: "boots", names: ["Giày Rơm", "Hài Da", "Ủng Thép", "Tật Phong Hài", "Đạp Vân Hài"] }
  ];

  function getGearStats(gear) {
    const rMult = [1, 1.65, 2.5, 3.8, 5.6][gear.rarity] || 1;
    const lvMult = 1 + (gear.level - 1) * 0.22;
    const base = { weapon: { atk: 42, hp: 90, def: 4 }, armor: { atk: 8, hp: 460, def: 14 }, helm: { atk: 6, hp: 240, def: 26 }, boots: { atk: 14, hp: 310, def: 12 } }[gear.slot];
    return {
      atk: Math.round(base.atk * rMult * lvMult),
      hp: Math.round(base.hp * rMult * lvMult),
      def: Math.round(base.def * rMult * lvMult)
    };
  }

  function getGearUpgradeCost(level) {
    return { gold: Math.round(120 * Math.pow(1.22, level - 1)), refine: Math.round(5 + level * 4) };
  }

  // ==================== 8 PETS / LINH SỦNG ====================
  const PETS = [
    { id: "xich_tho", name: "Xích Thố", desc: "Tuấn mã đỏ rực", color: "#d9382e", rarity: 4, bonusHp: 0.14, bonusAtk: 0.18, bonusDef: 0.08, shardsReq: 20 },
    { id: "dich_lu", name: "Đích Lư", desc: "Nhảy qua Đàn Khê", color: "#f0f5f7", rarity: 3, bonusHp: 0.12, bonusAtk: 0.10, bonusDef: 0.12, shardsReq: 15 },
    { id: "tuyet_anh", name: "Tuyệt Ảnh", desc: "Nhanh không bóng", color: "#4f6d9c", rarity: 3, bonusHp: 0.08, bonusAtk: 0.14, bonusDef: 0.08, shardsReq: 15 },
    { id: "trao_hoang", name: "Trảo Hoàng", desc: "Hoàng đế chiến mã", color: "#e6b82e", rarity: 2, bonusHp: 0.09, bonusAtk: 0.08, bonusDef: 0.07, shardsReq: 12 },
    { id: "thanh_long", name: "Thanh Long Hồn", desc: "Thần long Đông phương", color: "#2eb872", rarity: 4, bonusHp: 0.16, bonusAtk: 0.16, bonusDef: 0.14, shardsReq: 25 },
    { id: "bach_ho", name: "Bạch Hổ Đao", desc: "Bá chủ Tây phương", color: "#d9e2ec", rarity: 4, bonusHp: 0.10, bonusAtk: 0.22, bonusDef: 0.10, shardsReq: 25 },
    { id: "chu_tuoc", name: "Chu Tước Hỏa", desc: "Phượng hoàng lửa", color: "#eb5e28", rarity: 3, bonusHp: 0.09, bonusAtk: 0.16, bonusDef: 0.06, shardsReq: 18 },
    { id: "huyen_vu", name: "Huyền Vũ Giáp", desc: "Thần quy bất tử", color: "#3b5bdb", rarity: 2, bonusHp: 0.18, bonusAtk: 0.04, bonusDef: 0.16, shardsReq: 12 }
  ];

  // ==================== 5 FORMATIONS / TRẬN PHÁP ====================
  const FORMATIONS = [
    { id: "nhat_tu", name: "Nhất Tự Trường Xà", desc: "Tăng mạnh Công toàn đội", hp: 0.04, atk: 0.06, def: 0.02, color: "#e05a2b" },
    { id: "bat_quai", name: "Bát Quái Trận Đồ", desc: "Cân bằng công thủ tuyệt đỉnh", hp: 0.05, atk: 0.05, def: 0.05, color: "#2b9e56" },
    { id: "thien_la", name: "Thiên La Địa Võng", desc: "Tăng Giáp & Sinh lực cực dày", hp: 0.07, atk: 0.02, def: 0.07, color: "#2c6ec7" },
    { id: "hoa_long", name: "Hỏa Long Phá Trận", desc: "Bộc phát sát thương cực đại", hp: 0.03, atk: 0.08, def: 0.03, color: "#d61c2b" },
    { id: "bat_bai", name: "Vô Song Bất Bại", desc: "Trận pháp hoàng kim tối thượng", hp: 0.06, atk: 0.06, def: 0.06, color: "#8f3ec9" }
  ];

  // ==================== 6 ARTIFACTS / PHÁP BẢO (THẦN BINH) ====================
  const ARTIFACTS = [
    { id: "ngoc_ty", name: "Ngọc Tỷ Truyền Quốc", desc: "Tăng toàn bộ chỉ số hoàng tộc", hp: 0.06, atk: 0.06, def: 0.05, color: "#3cd0b0", cost: 20 },
    { id: "thanh_long_an", name: "Thanh Long Ấn", desc: "Tăng Công & bạo kích đội hình", hp: 0.03, atk: 0.08, def: 0.03, color: "#2eb863", cost: 15 },
    { id: "binh_phap", name: "Tôn Tử Binh Pháp", desc: "Tăng HP & Trí lực mưu sĩ", hp: 0.07, atk: 0.05, def: 0.04, color: "#f5c542", cost: 15 },
    { id: "ho_lo_tien", name: "Hồ Lô Tiên Đơn", desc: "Tăng mạnh sinh lực cả đội", hp: 0.10, atk: 0.02, def: 0.05, color: "#eb6f0e", cost: 12 },
    { id: "luc_thao", name: "Lục Thao Binh Thư", desc: "Gia tăng phòng ngự thép", hp: 0.05, atk: 0.03, def: 0.09, color: "#2e7dd7", cost: 12 },
    { id: "an_vo_song", name: "Ấn Vô Song", desc: "Sức mạnh tối thượng Tam Quốc", hp: 0.08, atk: 0.09, def: 0.06, color: "#d61c2b", cost: 30 }
  ];

  // ==================== 1000-PULL STAGE MILESTONES ====================
  const MILESTONES_1000 = [
    { stage: 3,   tickets: 30,  jade: 100, stone: 20,  redBox: 0 },
    { stage: 5,   tickets: 40,  jade: 150, stone: 30,  redBox: 0 },
    { stage: 10,  tickets: 60,  jade: 250, stone: 50,  redBox: 1 },
    { stage: 15,  tickets: 50,  jade: 200, stone: 60,  redBox: 0 },
    { stage: 20,  tickets: 80,  jade: 350, stone: 80,  redBox: 0 },
    { stage: 30,  tickets: 100, jade: 450, stone: 120, redBox: 1 },
    { stage: 40,  tickets: 90,  jade: 400, stone: 140, redBox: 0 },
    { stage: 50,  tickets: 120, jade: 600, stone: 180, redBox: 1 },
    { stage: 70,  tickets: 110, jade: 550, stone: 220, redBox: 0 },
    { stage: 90,  tickets: 120, jade: 650, stone: 260, redBox: 0 },
    { stage: 120, tickets: 100, jade: 750, stone: 320, redBox: 1 },
    { stage: 150, tickets: 100, jade: 900, stone: 400, redBox: 1 }
  ]; // Total = 1.000 Lệnh Bài + 5 Hộp Tướng Đỏ Tự Chọn!

  // ==================== 7-DAY LOGIN ====================
  const LOGIN_7_DAYS = [
    { day: 1, label: "50 Vé + Vàng",     tickets: 50, jade: 200, gold: 5000, baozi: 3000 },
    { day: 2, label: "Đá Đột Phá x80",   stone: 80, jade: 300, refine: 60 },
    { day: 3, label: "Rương Cam x3",     chests: [0,0,0,3,0], jade: 300 },
    { day: 4, label: "Mảnh Xích Thố",    petShards: { xich_tho: 10 }, jade: 400 },
    { day: 5, label: "Tinh Hoa + Trận",  artifactEss: 25, formScroll: 20, jade: 400 },
    { day: 6, label: "Rương Đỏ x2",      chests: [0,0,0,0,2], tickets: 40 },
    { day: 7, label: "Hộp Tướng Đỏ!",    redBox: 1, jade: 888, tickets: 60 }
  ];

  // ==================== DAILY QUESTS & ACHIEVEMENTS ====================
  const DAILY_QUESTS = [
    { id: "q_drum",   label: "Gõ Trống Trận 25 lần",      target: 25, stat: "dDrum",   jade: 80,  gold: 1500, tickets: 3 },
    { id: "q_chest",  label: "Mở Rương Báu 5 lần",        target: 5,  stat: "dChest",  jade: 100, stone: 25, tickets: 4 },
    { id: "q_pull",   label: "Chiêu mộ Nồi Lẩu 10 lần",   target: 10, stat: "dPull",   jade: 120, baozi: 1200, tickets: 5 },
    { id: "q_tower",  label: "Khiêu chiến Tháp 1 lần",    target: 1,  stat: "dTower",  jade: 100, stone: 30, refine: 20 },
    { id: "q_arena",  label: "Đánh Đấu Trường 1 lần",     target: 1,  stat: "dArena",  jade: 120, medal: 150, tickets: 3 },
    { id: "q_farm",   label: "Thu hoạch Vườn Đào 1 lần",  target: 1,  stat: "dFarm",   jade: 80,  baozi: 1000, formScroll: 5 },
    { id: "q_fish",   label: "Câu cá ở Ao Cá 2 lần",      target: 2,  stat: "dFish",   jade: 90,  artifactEss: 8 }
  ];

  const ACHIEVEMENTS = [
    { id: "a_stage10", label: "Vượt qua Ải 10",       target: 10,  stat: "maxStage",      jade: 200, tickets: 15 },
    { id: "a_stage30", label: "Vượt qua Ải 30",       target: 30,  stat: "maxStage",      jade: 400, redBox: 1 },
    { id: "a_hero12",  label: "Sở hữu 12 Tướng",      target: 12,  stat: "ownedCount",    jade: 250, stone: 60 },
    { id: "a_hero24",  label: "Sở hữu 24 Tướng",      target: 24,  stat: "ownedCount",    jade: 500, tickets: 30 },
    { id: "a_drum200", label: "Gõ Trống 200 lần",     target: 200, stat: "totalDrumTaps", jade: 200, gold: 8000 },
    { id: "a_pull100", label: "Quẩy Nồi Lẩu 100 lần", target: 100, stat: "totalPulls",    jade: 400, chests: [0,0,0,2,1] },
    { id: "a_rank50",  label: "Đạt Top 50 Đấu Trường", target: 50, stat: "arenaRankLow",  jade: 500, medal: 600 },
    { id: "a_tower20", label: "Leo tới Tháp tầng 20", target: 20,  stat: "towerFloor",    jade: 450, artifactEss: 25 }
  ];

  // ==================== SHOP ITEMS ====================
  const SHOP_ITEMS = [
    { id: "s_tkt10",  name: "10 Lệnh Bài Chiêu Mộ", currency: "jade",  price: 600,  reward: { tickets: 10 } },
    { id: "s_stone",  name: "60 Đá Đột Phá",        currency: "jade",  price: 300,  reward: { stone: 60 } },
    { id: "s_refine", name: "80 Đá Tinh Luyện",     currency: "gold",  price: 2500, reward: { refine: 80 } },
    { id: "s_baozi",  name: "3.000 Bánh Bao",       currency: "gold",  price: 2000, reward: { baozi: 3000 } },
    { id: "s_chestO", name: "Rương Cam x2",         currency: "jade",  price: 450,  reward: { chests: [0,0,0,2,0] } },
    { id: "s_chestR", name: "Rương Đỏ x1",          currency: "medal", price: 500,  reward: { chests: [0,0,0,0,1] } },
    { id: "s_redbox", name: "Hộp Tướng Đỏ Tự Chọn", currency: "medal", price: 1200, reward: { redBox: 1 } },
    { id: "s_pet",    name: "Mảnh Xích Thố x10",    currency: "medal", price: 450,  reward: { petShards: { xich_tho: 10 } } },
    { id: "s_art",    name: "20 Tinh Hoa Thần Binh", currency: "medal", price: 350, reward: { artifactEss: 20 } },
    { id: "s_form",   name: "20 Trận Đồ Cổ",        currency: "gold",  price: 3000, reward: { formScroll: 20 } }
  ];

  // ==================== FISH POND SPECIES ====================
  const FISH_SPECIES = [
    { id: "ca_ro",   name: "Cá Rô Bụng Bự",  rarity: 0, rate: 0.42, gold: 400,  baozi: 180, jade: 5,  color: "#6b9e5e" },
    { id: "ca_tre",  name: "Cá Trê Râu Dài", rarity: 1, rate: 0.28, gold: 800,  baozi: 350, jade: 15, color: "#4d78b5" },
    { id: "ca_chep", name: "Cá Chép Vàng",   rarity: 2, rate: 0.17, gold: 1500, baozi: 600, jade: 35, stone: 15, color: "#f5c542" },
    { id: "rua_ngoc", name: "Rùa Ngọc Bích", rarity: 3, rate: 0.09, gold: 2500, baozi: 900, jade: 70, artifactEss: 8, color: "#3cd0b0" },
    { id: "ca_rong", name: "Cá Rồng Đỏ",     rarity: 4, rate: 0.04, gold: 5000, baozi: 1500, jade: 150, stone: 40, tickets: 5, color: "#e82c42" }
  ];

  // ==================== CHESTS / GACHA / FARM / GIFTCODES ====================
  const CHEST_TIERS = [
    { id: "luc", idx: 0, name: "Rương Lục", short: "Lục", color: "#2d9e49", bg: "#e2f8e8", border: "#1b612d", gold: [60, 120], baozi: [40, 80], jade: [2, 5], tickets: [0, 1], shardChance: 0.28, shardRarities: [0.65, 0.28, 0.07, 0, 0], gearChance: 0.30, stone: [2, 5] },
    { id: "lam", idx: 1, name: "Rương Lam", short: "Lam", color: "#226fd1", bg: "#dfeeff", border: "#144280", gold: [130, 240], baozi: [90, 170], jade: [5, 12], tickets: [1, 2], shardChance: 0.42, shardRarities: [0.35, 0.45, 0.16, 0.04, 0], gearChance: 0.45, stone: [5, 10] },
    { id: "tim", idx: 2, name: "Rương Tím", short: "Tím", color: "#8634cc", bg: "#f2e2ff", border: "#4e1a7a", gold: [280, 480], baozi: [190, 340], jade: [12, 24], tickets: [2, 4], shardChance: 0.65, shardRarities: [0.10, 0.30, 0.42, 0.15, 0.03], gearChance: 0.60, stone: [10, 18] },
    { id: "cam", idx: 3, name: "Rương Cam", short: "Cam", color: "#eb6f0e", bg: "#fff0d6", border: "#9c4400", gold: [550, 950], baozi: [380, 680], jade: [25, 50], tickets: [4, 7], shardChance: 0.85, shardRarities: [0, 0.10, 0.35, 0.43, 0.12], gearChance: 0.78, stone: [18, 30] },
    { id: "do",  idx: 4, name: "Rương Đỏ",  short: "Đỏ",  color: "#d61c2b", bg: "#ffe0e3", border: "#820e17", gold: [1200, 2000], baozi: [850, 1400], jade: [60, 110], tickets: [8, 12], shardChance: 1.0, shardRarities: [0, 0, 0.15, 0.45, 0.40], gearChance: 1.0, stone: [30, 50] }
  ];

  const GACHA_CONFIG = {
    jadeCostPerPull: 100,
    rates: [0.34, 0.29, 0.21, 0.115, 0.045],
    pityCam: 20,
    pityDo: 60
  };

  const FARM_CROPS = [
    { id: "lua_vang",     name: "Lúa Vàng",     icon: "rice",   durationSec: 25,  seedCost: 0,   rewardType: "gold",    rewardAmt: 400, color: "#e8b923" },
    { id: "banh_bao_cay", name: "Cây Bánh Bao", icon: "baozi",  durationSec: 40,  seedCost: 50,  rewardType: "baozi",   rewardAmt: 300, color: "#f5e3c3" },
    { id: "dao_tien",     name: "Đào Tiên",     icon: "peach",  durationSec: 70,  seedCost: 120, rewardType: "jade",    rewardAmt: 50,  color: "#ff7fa4" },
    { id: "lenh_bai_mam", name: "Mầm Lệnh Bài", icon: "ticket", durationSec: 100, seedCost: 220, rewardType: "tickets", rewardAmt: 6,   color: "#79c7ff" }
  ];

  const GIFTCODES = {
    TAMQUOCBEO: { label: "Gói Khởi Nghiệp Tân Thủ", jade: 500, tickets: 30, gold: 5000, baozi: 3000, stone: 40, chests: [0,0,2,1,0] },
    TANTHU999:  { label: "Tân Thủ 999 Lượt Quẩy",   jade: 999, tickets: 50, gold: 9999, baozi: 5000, redBox: 1, chests: [0,5,3,2,1] },
    LUBOBEO:    { label: "Quà Chiến Thần Lữ Bố",    jade: 300, tickets: 20, gold: 3000, baozi: 2000, shards: { lu_bo: 25 }, petShards: { xich_tho: 10 } },
    BEOGIACAT:  { label: "Mưu Kế Gia Cát Lượng",    jade: 300, tickets: 20, gold: 3000, baozi: 2000, shards: { gia_cat_luong: 25 }, formScroll: 15 },
    "3QVIP2026":{ label: "Tri Ân Đại Gia 3Q",       jade: 888, tickets: 40, gold: 8888, baozi: 6000, medal: 500, artifactEss: 20, chests: [0,0,0,2,2] },
    V3CHIEUTHAN:{ label: "Mừng Cập Nhật V3.0",      jade: 666, tickets: 40, redBox: 1, stone: 100, refine: 100 }
  };

  const RIVAL_NAMES = [
    "LữBốFan99", "ĐộcCôCầuBại", "GiaCátNgủGật", "TàoTháoVN", "QuanCôngRâu",
    "TrươngPhiHét", "ĐiêuThuyềnCute", "HoaĐàQuáLiều", "ChuDuBếpThan", "ĐổngTrácGà",
    "TriệuVânPro", "TưMãÝẨn", "MãSiêuVIP", "VôSong3Q", "ChiếnThầnSG"
  ];

  const HIT_WORDS = ["BỘP!", "CHÁT!", "BỐP!", "PHẬP!"];
  const CRIT_WORDS = ["CRIT!", "XÉ XÁC!", "BAY MÀU!", "Ối GIỜI!"];
  const DRUM_WORDS = ["TÙNG!", "BÙM!", "CẮC!", "XUNG PHONG!", "MÁU LÊN!"];

  // Stat & cost calculators
  function getHeroStats(heroId, level, stars, tier, equippedIds, gearMap) {
    const base = HERO_MAP[heroId];
    if (!base) return { maxHp: 100, atk: 10, def: 5, atkSpeed: 1, critBonus: 0, lifesteal: 0, startRage: 25, dmgRed: 0 };
    const rMult = RARITIES[base.rarity].mult;
    const lv = Math.max(1, level || 1);
    const st = Math.max(1, stars || 1);
    const tr = Math.max(0, tier || 0);
    const lvScale = 1 + (lv - 1) * 0.145 + Math.floor((lv - 1) / 10) * 0.12;
    const starScale = 1 + (st - 1) * 0.28;
    const tierScale = 1 + tr * 0.22;

    let maxHp = base.baseHp * rMult * lvScale * starScale * tierScale;
    let atk   = base.baseAtk * rMult * lvScale * tierScale * starScale;
    let def   = base.baseDef * rMult * lvScale * starScale * tierScale;
    let atkSpeed = base.atkSpeed;
    let critBonus = 0, lifesteal = 0, startRage = 25, dmgRed = 0;

    // Passive effect unlocked at tier >= 1
    if (tr >= 1 && base.passive && PASSIVES[base.passive]) {
      const pDef = PASSIVES[base.passive];
      const val = pDef.base + (tr - 1) * pDef.step;
      if (base.passive === "atk_pct") atk *= (1 + val / 100);
      else if (base.passive === "hp_pct") maxHp *= (1 + val / 100);
      else if (base.passive === "crit") critBonus += val / 100;
      else if (base.passive === "lifesteal") lifesteal += val / 100;
      else if (base.passive === "start_rage") startRage += val;
      else if (base.passive === "dmg_red") dmgRed += Math.min(0.45, val / 100);
      else if (base.passive === "haste") atkSpeed *= (1 + val / 100);
    }

    // Add equipped gear stats
    if (equippedIds && gearMap) {
      Object.values(equippedIds).forEach((gid) => {
        const g = gid ? gearMap[gid] : null;
        if (!g) return;
        const gs = getGearStats(g);
        maxHp += gs.hp; atk += gs.atk; def += gs.def;
      });
    }

    return { maxHp: Math.round(maxHp), atk: Math.round(atk), def: Math.round(def), atkSpeed, critBonus, lifesteal, startRage, dmgRed };
  }

  function getGlobalBonuses(state) {
    let hp = 0, atk = 0, def = 0;
    if (!state) return { hp, atk, def };
    // Equipped Pet
    if (state.equippedPet && state.pets && state.pets[state.equippedPet]) {
      const p = PETS.find((x) => x.id === state.equippedPet);
      const star = state.pets[state.equippedPet].stars || 1;
      if (p) {
        const m = 1 + (star - 1) * 0.35;
        hp += p.bonusHp * m; atk += p.bonusAtk * m; def += p.bonusDef * m;
      }
    }
    // Unlocked Formations (passive collection + level!)
    if (state.formations) {
      FORMATIONS.forEach((f) => {
        const lv = state.formations[f.id] || 0;
        if (lv > 0) { hp += f.hp * lv; atk += f.atk * lv; def += f.def * lv; }
      });
    }
    // Unlocked Artifacts (Thần Binh)
    if (state.artifacts) {
      ARTIFACTS.forEach((a) => {
        const lv = state.artifacts[a.id] || 0;
        if (lv > 0) { hp += a.hp * lv; atk += a.atk * lv; def += a.def * lv; }
      });
    }
    return { hp, atk, def };
  }

  function getLevelUpCost(level) {
    const lv = Math.max(1, level || 1);
    return { gold: Math.round(45 * Math.pow(1.135, lv - 1)), baozi: Math.round(32 * Math.pow(1.13, lv - 1)) };
  }
  function getStarUpCost(stars) { return stars >= MAX_STARS ? null : (STAR_SHARDS_REQ[stars] || 600); }
  function getTierUpCost(tier) { return tier >= MAX_TIER ? null : { stone: 20 + tier * 25, gold: 400 + tier * 500 }; }

  function getTeamAura(lineupIds) {
    const counts = { thuc: 0, nguy: 0, ngo: 0, quan: 0 };
    (lineupIds || []).forEach((id) => { if (id && HERO_MAP[id]) counts[HERO_MAP[id].faction]++; });
    let bestFaction = null, bestCount = 0;
    Object.keys(counts).forEach((f) => { if (counts[f] > bestCount) { bestCount = counts[f]; bestFaction = f; } });
    for (const aura of FACTION_AURAS) {
      if (bestCount >= aura.count) return { faction: bestFaction, count: bestCount, hp: aura.hp, atk: aura.atk, def: aura.def, label: FACTIONS[bestFaction].name + " " + aura.label };
    }
    return { faction: null, count: bestCount, hp: 0, atk: 0, def: 0, label: "Chưa kích hoạt (cần 3 tướng cùng phe)" };
  }

  function getHeroPower(heroId, owned, aura, globalB, gearMap) {
    const lv = owned ? owned.level : 1, st = owned ? owned.stars : 1, tr = owned ? (owned.tier || 0) : 0;
    const eq = owned ? owned.gear : null;
    const s = getHeroStats(heroId, lv, st, tr, eq, gearMap);
    const hM = 1 + (aura ? aura.hp : 0) + (globalB ? globalB.hp : 0);
    const aM = 1 + (aura ? aura.atk : 0) + (globalB ? globalB.atk : 0);
    const dM = 1 + (aura ? aura.def : 0) + (globalB ? globalB.def : 0);
    return Math.round(s.maxHp * hM * 0.45 + s.atk * aM * 3.8 + s.def * dM * 2.2);
  }

  function formatNumber(n) {
    const num = Math.floor(Number(n) || 0);
    if (num >= 1e9) return (num / 1e9).toFixed(2).replace(/\.00$/, "") + "B";
    if (num >= 1e6) return (num / 1e6).toFixed(2).replace(/\.00$/, "") + "M";
    if (num >= 1e4) return (num / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
    return num.toLocaleString("vi-VN");
  }

  function getStageTheme(stage) { return ARENA_THEMES[Math.floor((Math.max(1, stage) - 1) / 10) % ARENA_THEMES.length]; }

  window.TQB.DATA = {
    FACTIONS, FACTION_AURAS, ROLES, RARITIES, MAX_STARS, MAX_TIER, PASSIVES,
    HEROES, HERO_MAP, ENEMIES, BOSSES, WORLD_BOSSES, ARENA_THEMES,
    GEAR_SLOTS, getGearStats, getGearUpgradeCost,
    PETS, FORMATIONS, ARTIFACTS, MILESTONES_1000, LOGIN_7_DAYS,
    DAILY_QUESTS, ACHIEVEMENTS, SHOP_ITEMS, FISH_SPECIES,
    CHEST_TIERS, GACHA_CONFIG, FARM_CROPS, GIFTCODES, RIVAL_NAMES,
    HIT_WORDS, CRIT_WORDS, DRUM_WORDS,
    getHeroStats, getGlobalBonuses, getLevelUpCost, getStarUpCost, getTierUpCost,
    getTeamAura, getHeroPower, formatNumber, getStageTheme
  };
})();
