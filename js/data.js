/* ============================================================
   Tam Quốc Béo - Static Data & Balance Configuration (js/data.js)
   100% self-contained data: Factions, Roles, Rarities, 18 Heroes,
   Enemies, Bosses, Chests, Gacha, Farm Crops, Giftcodes & Formulas.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};

  const FACTIONS = {
    thuc: {
      id: "thuc",
      name: "Thục",
      color: "#2b9e56",
      bg: "#d9f7e3",
      border: "#1c6e3b",
      desc: "Nghĩa khí đầy bụng"
    },
    nguy: {
      id: "nguy",
      name: "Ngụy",
      color: "#2c6ec7",
      bg: "#d9ebff",
      border: "#1b4a8a",
      desc: "Đa mưu bụng bự"
    },
    ngo: {
      id: "ngo",
      name: "Ngô",
      color: "#e05a2b",
      bg: "#ffe4d6",
      border: "#9e3816",
      desc: "Lửa cháy chảo dầu"
    },
    quan: {
      id: "quan",
      name: "Quần",
      color: "#8f3ec9",
      bg: "#f1dcff",
      border: "#5d2287",
      desc: "Bựa vô đối thủ"
    }
  };

  const FACTION_AURAS = [
    { count: 5, hp: 0.30, atk: 0.25, def: 0.25, label: "5 cùng phe: +30% HP, +25% Công/Thủ" },
    { count: 4, hp: 0.20, atk: 0.16, def: 0.16, label: "4 cùng phe: +20% HP, +16% Công/Thủ" },
    { count: 3, hp: 0.12, atk: 0.10, def: 0.10, label: "3 cùng phe: +12% HP, +10% Công/Thủ" }
  ];

  const ROLES = {
    tank: { id: "tank", name: "Đỡ Đòn", short: "Tank", color: "#c98b24" },
    dps: { id: "dps", name: "Cận Chiến", short: "DPS", color: "#d63b3b" },
    mage: { id: "mage", name: "Mưu Sĩ", short: "AoE", color: "#4d6de3" },
    support: { id: "support", name: "Hỗ Trợ", short: "SP", color: "#2b9e7a" }
  };

  // 5 Rarities: Lục -> Lam -> Tím -> Cam -> Đỏ
  const RARITIES = [
    { id: "luc", idx: 0, name: "Lục", label: "Phổ Thông", color: "#3aa655", bg: "#dff7e4", border: "#206b33", mult: 0.90, shardDup: 10 },
    { id: "lam", idx: 1, name: "Lam", label: "Tinh Nhuệ", color: "#2e7dd7", bg: "#dcebff", border: "#1b4e8a", mult: 1.05, shardDup: 15 },
    { id: "tim", idx: 2, name: "Tím", label: "Danh Tướng", color: "#9141d1", bg: "#f1e0ff", border: "#5b208c", mult: 1.25, shardDup: 20 },
    { id: "cam", idx: 3, name: "Cam", label: "Thần Tướng", color: "#f07c19", bg: "#ffecd4", border: "#a84f05", mult: 1.50, shardDup: 30 },
    { id: "do", idx: 4, name: "Đỏ", label: "Vô Song", color: "#e32636", bg: "#ffd9dc", border: "#91121d", mult: 1.85, shardDup: 50 }
  ];

  // Star up shard requirements (index = current star 1->2, 2->3, ..., 6->7)
  const STAR_SHARDS_REQ = [0, 15, 30, 50, 80, 120, 180, 260, 360, 500];
  const MAX_STARS = 10;

  // 18 Distinct Chibi-Fat Three Kingdoms Heroes
  const HEROES = [
    // --- THỤC (5) ---
    {
      id: "luu_bi",
      name: "Lưu Bị Béo",
      title: "Hoàng Thúc Tai Dài",
      faction: "thuc",
      role: "support",
      rarity: 3, // Cam
      baseHp: 1120,
      baseAtk: 105,
      baseDef: 58,
      atkSpeed: 0.95,
      range: "melee",
      ultName: "Khóc Lóc Cầu Hòa",
      ultDesc: "Rơi nước mắt cá sấu hồi 32% HP cả đội & tăng +25% Công trong 5s.",
      ultType: "team_heal_buff",
      ultPower: 0.32,
      quote: "Đừng đánh anh mà, anh hiền lắm (cười đểu)!",
      palette: { primary: "#2e9e5b", secondary: "#f4c542", skin: "#ffd8b8", accent: "#a8f0c0" }
    },
    {
      id: "quan_vu",
      name: "Quan Vũ Béo",
      title: "Mỹ Nhiêm Bụng Bự",
      faction: "thuc",
      role: "dps",
      rarity: 4, // Đỏ
      baseHp: 1220,
      baseAtk: 175,
      baseDef: 64,
      atkSpeed: 1.0,
      range: "melee",
      ultName: "Chém Đứt Râu Gấc",
      ultDesc: "Quét Thanh Long Yển Nguyệt Đao gây 320% sát thương xuyên 2 địch (dễ CRIT!).",
      ultType: "cleave_crit",
      ultPower: 3.2,
      quote: "Râu dài quét sạch cả chiến trường lẫn bụi!",
      palette: { primary: "#248248", secondary: "#e6b83c", skin: "#e05a47", accent: "#1c3323" }
    },
    {
      id: "truong_phi",
      name: "Trương Phi Béo",
      title: "Mãnh Tướng Hét To",
      faction: "thuc",
      role: "tank",
      rarity: 3, // Cam
      baseHp: 1580,
      baseAtk: 118,
      baseDef: 84,
      atkSpeed: 0.88,
      range: "melee",
      ultName: "Hét Vỡ Màng Nhĩ",
      ultDesc: "Gầm một tiếng gây 190% ST toàn địch, làm choáng 2.2s & tạo khiên 25% HP.",
      ultType: "aoe_stun_shield",
      ultPower: 1.9,
      quote: "Ê thằng kia! Có giỏi vào đây uống rượu!",
      palette: { primary: "#2f4f3e", secondary: "#d49b38", skin: "#8d6346", accent: "#f24c3d" }
    },
    {
      id: "trieu_van",
      name: "Triệu Vân Béo",
      title: "Bạch Bào Béo Ú",
      faction: "thuc",
      role: "dps",
      rarity: 3, // Cam
      baseHp: 1160,
      baseAtk: 152,
      baseDef: 60,
      atkSpeed: 1.18,
      range: "melee",
      ultName: "Đâm Xuyên Bụng Địch",
      ultDesc: "Lao tới chọc 4 nhát liên hoàn gây tổng 340% ST và hồi 15% HP bản thân.",
      ultType: "multi_strike",
      ultPower: 3.4,
      quote: "Tròn mà lăn nhanh lắm nha, né không kịp đâu!",
      palette: { primary: "#e8f1f5", secondary: "#3b87d6", skin: "#ffe0c4", accent: "#7cc2ff" }
    },
    {
      id: "gia_cat_luong",
      name: "Gia Cát Lượng Béo",
      title: "Ngọa Long Ngủ Gật",
      faction: "thuc",
      role: "mage",
      rarity: 4, // Đỏ
      baseHp: 980,
      baseAtk: 185,
      baseDef: 48,
      atkSpeed: 0.92,
      range: "ranged",
      ultName: "Gọi Gió Mưa Bão Bụi",
      ultDesc: "Phẩy quạt lông tạo bão bụi gây 250% ST toàn phe địch & giảm 35% tốc đánh 4s.",
      ultType: "aoe_storm",
      ultPower: 2.5,
      quote: "Quạt nhẹ cái thôi là bay màu cả đám!",
      palette: { primary: "#eef7f2", secondary: "#2c6b53", skin: "#ffe0c4", accent: "#394857" }
    },

    // --- NGỤY (4) ---
    {
      id: "tao_thao",
      name: "Tào Tháo Béo",
      title: "Gian Hùng Bụng Tròn",
      faction: "nguy",
      role: "support",
      rarity: 4, // Đỏ
      baseHp: 1200,
      baseAtk: 148,
      baseDef: 64,
      atkSpeed: 1.0,
      range: "ranged",
      ultName: "Thà Ta Phụ Bụng Người",
      ultDesc: "Cười Ha Ha Ha gây 200% ST toàn địch & tăng +30% Công cho cả đội 5s.",
      ultType: "aoe_buff",
      ultPower: 2.0,
      quote: "Ha ha ha! Ăn thêm chén nữa rồi tính chuyện thiên hạ!",
      palette: { primary: "#3a2c5e", secondary: "#e3b341", skin: "#ffe0c4", accent: "#8c5ee6" }
    },
    {
      id: "tu_ma_y",
      name: "Tư Mã Ý Béo",
      title: "Trọng Đạt Giả Bệnh",
      faction: "nguy",
      role: "mage",
      rarity: 3, // Cam
      baseHp: 980,
      baseAtk: 162,
      baseDef: 50,
      atkSpeed: 0.96,
      range: "ranged",
      ultName: "Giả Bệnh Trộm Bánh",
      ultDesc: "Thả khói độc tím gây 230% ST toàn địch & rút máu hồi cho cả phe ta.",
      ultType: "aoe_drain",
      ultPower: 2.3,
      quote: "Khụ khụ... yếu lắm rồi, xin phép húp nốt nồi lẩu!",
      palette: { primary: "#294678", secondary: "#9b5de5", skin: "#f5d7c4", accent: "#50fa7b" }
    },
    {
      id: "hua_chu",
      name: "Hứa Chử Béo",
      title: "Hổ Si Bụng Mỡ",
      faction: "nguy",
      role: "tank",
      rarity: 2, // Tím
      baseHp: 1480,
      baseAtk: 102,
      baseDef: 76,
      atkSpeed: 0.85,
      range: "melee",
      ultName: "Bụng Mỡ Phản Đòn",
      ultDesc: "Đập bụng cái BỘP tạo khiên 35% HP & gây 200% ST quanh mình.",
      ultType: "shield_slam",
      ultPower: 2.0,
      quote: "Đấm vào bụng tui nảy ra xa đó nghen!",
      palette: { primary: "#436d9e", secondary: "#d18f3d", skin: "#f7c9a6", accent: "#e04f3e" }
    },
    {
      id: "ha_hau_don",
      name: "Hạ Hầu Đôn Béo",
      title: "Độc Nhãn Thèm Thịt",
      faction: "nguy",
      role: "dps",
      rarity: 1, // Lam
      baseHp: 1120,
      baseAtk: 128,
      baseDef: 56,
      atkSpeed: 1.05,
      range: "melee",
      ultName: "Nuốt Đòn Phản Chát",
      ultDesc: "Chém cực mạnh 270% ST lên 1 địch & tự hút 35% sát thương thành HP.",
      ultType: "lifesteal_hit",
      ultPower: 2.7,
      quote: "Che một mắt cho nó ngầu, chém vẫn trúng phóc!",
      palette: { primary: "#284c7a", secondary: "#c94a38", skin: "#f5c8a8", accent: "#1d1d1f" }
    },

    // --- NGÔ (4) ---
    {
      id: "chu_du",
      name: "Chu Du Béo",
      title: "Đô Đốc Nướng Thịt",
      faction: "ngo",
      role: "mage",
      rarity: 3, // Cam
      baseHp: 990,
      baseAtk: 168,
      baseDef: 48,
      atkSpeed: 1.02,
      range: "ranged",
      ultName: "Thiêu Cháy Chảo Dầu",
      ultDesc: "Phóng bão lửa Xích Bích gây 245% ST toàn địch & thiêu đốt 4s.",
      ultType: "aoe_burn",
      ultPower: 2.45,
      quote: "Gió đông tới rồi, quạt bếp than lên anh em!",
      palette: { primary: "#d94a2b", secondary: "#f5c542", skin: "#ffe2c6", accent: "#ff9b3d" }
    },
    {
      id: "ton_quyen",
      name: "Tôn Quyền Béo",
      title: "Chủ Tịch Trà Chanh",
      faction: "ngo",
      role: "support",
      rarity: 2, // Tím
      baseHp: 1140,
      baseAtk: 108,
      baseDef: 58,
      atkSpeed: 0.96,
      range: "ranged",
      ultName: "Gọi Viện Binh Bán Trà",
      ultDesc: "Hồi 28% HP toàn đội & tăng +30% tốc đánh trong 4.5s.",
      ultType: "team_heal_haste",
      ultPower: 0.28,
      quote: "Uống ly trà Giang Đông mát ruột rồi đánh tiếp!",
      palette: { primary: "#c9411e", secondary: "#f2c14e", skin: "#ffd8b8", accent: "#9e3c1b" }
    },
    {
      id: "cam_ninh",
      name: "Cam Ninh Béo",
      title: "Hải Tặc Chuông Reo",
      faction: "ngo",
      role: "dps",
      rarity: 2, // Tím
      baseHp: 1060,
      baseAtk: 146,
      baseDef: 50,
      atkSpeed: 1.24,
      range: "melee",
      ultName: "Chuông Reo Cướp Vàng",
      ultDesc: "Loạn trảm 300% ST & rớt thêm túi Vàng ngay trong trận!",
      ultType: "coin_slash",
      ultPower: 3.0,
      quote: "Leng keng! Chuông reo là bay túi tiền!",
      palette: { primary: "#e06d24", secondary: "#2b2f42", skin: "#f0bfa0", accent: "#ffd43b" }
    },
    {
      id: "hoang_cai",
      name: "Hoàng Cái Béo",
      title: "Lão Tướng Tự Vả",
      faction: "ngo",
      role: "tank",
      rarity: 0, // Lục
      baseHp: 1380,
      baseAtk: 92,
      baseDef: 72,
      atkSpeed: 0.85,
      range: "melee",
      ultName: "Khổ Nhục Kế Đập Mặt",
      ultDesc: "Chém mái chèo lửa gây 180% ST diện rộng & tạo khiên 30% HP.",
      ultType: "shield_slam",
      ultPower: 1.8,
      quote: "Đánh tui đi, càng đánh tui càng lì đòn!",
      palette: { primary: "#b84321", secondary: "#e6d8c3", skin: "#f2be99", accent: "#ff7722" }
    },

    // --- QUẦN HÙNG (5) ---
    {
      id: "lu_bo",
      name: "Lữ Bố Béo",
      title: "Chiến Thần Tự Luyến",
      faction: "quan",
      role: "dps",
      rarity: 4, // Đỏ
      baseHp: 1280,
      baseAtk: 196,
      baseDef: 62,
      atkSpeed: 1.08,
      range: "melee",
      ultName: "Vả Bay Xích Thố",
      ultDesc: "Quẩy Phương Thiên Họa Kích giáng 380% ST cực đại (diện rộng + chắc chắn CRIT!).",
      ultType: "lu_bo_smash",
      ultPower: 3.8,
      quote: "Trong thiên hạ, đẹp trai và mập nhất chỉ có ta!",
      palette: { primary: "#8f2447", secondary: "#ffd43b", skin: "#ffddc2", accent: "#e82c42" }
    },
    {
      id: "dieu_thuyen",
      name: "Điêu Thuyền Béo",
      title: "Mỹ Nhân Má Hồng",
      faction: "quan",
      role: "support",
      rarity: 3, // Cam
      baseHp: 1020,
      baseAtk: 118,
      baseDef: 52,
      atkSpeed: 1.04,
      range: "ranged",
      ultName: "Mỹ Nhân Ký Nút Vả",
      ultDesc: "Thả tim gây mê toàn địch 1.8s, gây 140% ST & hồi 30% HP đội ta.",
      ultType: "charm_heal",
      ultPower: 0.30,
      quote: "Hứ! Nhìn mặt tròn dễ thương vậy sao nỡ đánh?",
      palette: { primary: "#f279a6", secondary: "#ffd6e7", skin: "#ffece0", accent: "#d93b6b" }
    },
    {
      id: "hoa_da",
      name: "Hoa Đà Béo",
      title: "Thần Y Quá Liều",
      faction: "quan",
      role: "support",
      rarity: 2, // Tím
      baseHp: 1060,
      baseAtk: 96,
      baseDef: 54,
      atkSpeed: 0.94,
      range: "ranged",
      ultName: "Bơm Thuốc Quá Liều",
      ultDesc: "Rắc thuốc thần hồi 42% HP toàn đội & tăng +20% Công trong 4s.",
      ultType: "team_heal_buff",
      ultPower: 0.42,
      quote: "Uống lố 1 viên thôi mà chạy nhanh như tên lửa!",
      palette: { primary: "#6f42c1", secondary: "#e6f2d9", skin: "#ffdec4", accent: "#4cc970" }
    },
    {
      id: "dong_trac",
      name: "Đổng Trác Béo",
      title: "Trùm Đùi Gà",
      faction: "quan",
      role: "tank",
      rarity: 1, // Lam
      baseHp: 1500,
      baseAtk: 96,
      baseDef: 74,
      atkSpeed: 0.78,
      range: "melee",
      ultName: "Đè Bẹp Nhân Gian",
      ultDesc: "Nhảy lên dậm bụng gây 210% ST toàn địch & choáng 1.5s.",
      ultType: "belly_flop",
      ultPower: 2.1,
      quote: "Ai cướp đùi gà của ta, ta đè cho xẹp lép!",
      palette: { primary: "#5a2a5e", secondary: "#e0b336", skin: "#f5c7a3", accent: "#d1495b" }
    },
    {
      id: "vien_thieu",
      name: "Viên Thiệu Béo",
      title: "Công Tử Rải Tiền",
      faction: "quan",
      role: "mage",
      rarity: 0, // Lục
      baseHp: 940,
      baseAtk: 132,
      baseDef: 44,
      atkSpeed: 0.94,
      range: "ranged",
      ultName: "Của Cải Đè Chết Địch",
      ultDesc: "Ném mưa tiền vàng gây 195% ST toàn địch & nhặt lại ít Vàng lẻ.",
      ultType: "coin_rain",
      ultPower: 1.95,
      quote: "Nghèo thì thua, chứ nhà ta có mỗi điều kiện!",
      palette: { primary: "#9c6d1b", secondary: "#ffe066", skin: "#ffddc2", accent: "#7b3fa0" }
    }
  ];

  const HERO_MAP = {};
  HEROES.forEach((h) => { HERO_MAP[h.id] = h; });

  // Enemy Templates for stages
  const ENEMIES = [
    { id: "khan_vang", name: "Lính Khăn Vàng", kind: "grunt", color: "#e6b82e", weapon: "hoe" },
    { id: "cuop_rung", name: "Sơn Tặc Mập", kind: "bandit", color: "#7a5c3e", weapon: "club" },
    { id: "dao_phu", name: "Đao Phủ Béo", kind: "brute", color: "#9e3c3c", weapon: "cleaver" },
    { id: "cung_thu", name: "Cung Thủ Ngáo", kind: "archer", color: "#4f7a3e", weapon: "bow" },
    { id: "phap_su", name: "Đạo Sĩ Phét", kind: "caster", color: "#5e438a", weapon: "staff" }
  ];

  const BOSSES = [
    { id: "boss_truong_giac", name: "Trương Giác Béo", title: "Đại Hiền Lương Ngáo", color: "#e0a91f", weapon: "staff", heroLike: null },
    { id: "boss_hoa_hung", name: "Hoa Hùng Bụng Phệ", title: "Chúa Chém Gió", color: "#8c2b2b", weapon: "cleaver", heroLike: null },
    { id: "boss_dong_trac", name: "Đổng Trác Đại Béo", title: "Vua Đùi Gà", color: "#612561", weapon: "drumstick", heroLike: "dong_trac" },
    { id: "boss_nhan_luong", name: "Nhan Lương Béo", title: "Tướng Mặt Ngơ", color: "#9c5e24", weapon: "cleaver", heroLike: null },
    { id: "boss_van_xu", name: "Văn Xú Mập", title: "Cặp Bài Trùng", color: "#2d5c8c", weapon: "club", heroLike: null },
    { id: "boss_lu_bo", name: "Lữ Bố Ma Vương", title: "Chiến Thần Cuồng Nộ", color: "#a8193d", weapon: "halberd", heroLike: "lu_bo" },
    { id: "boss_tao_thao", name: "Tào Tháo Béo Chúa", title: "Cười Đểu Vô Song", color: "#3d246e", weapon: "sword", heroLike: "tao_thao" },
    { id: "boss_tu_ma_y", name: "Tư Mã Ý Trùm Cuối", title: "Giả Bệnh Cướp Cúp", color: "#223b66", weapon: "fan", heroLike: "tu_ma_y" }
  ];

  // Stage Arena Themes
  const ARENA_THEMES = [
    { name: "Đồng Cỏ Đào Viên", skyTop: "#8be0ff", skyBot: "#fff3c9", hill1: "#7ec850", hill2: "#5aa13c", ground: "#e8c488", groundDark: "#cfa462", flag: "#2e9e5b", accent: "#ffb3cc" },
    { name: "Hoàng Cân Hoàng Hôn", skyTop: "#ff9b54", skyBot: "#ffe9a8", hill1: "#c98b3e", hill2: "#965e24", ground: "#e0b370", groundDark: "#ba8a4a", flag: "#e6b82e", accent: "#ff7043" },
    { name: "Xích Bích Lửa Cháy", skyTop: "#ff7354", skyBot: "#ffd085", hill1: "#b5523b", hill2: "#7d3124", ground: "#d99f6c", groundDark: "#a87043", flag: "#d94a2b", accent: "#ffdd57" },
    { name: "Hổ Lao Quan Thành", skyTop: "#9cb9e8", skyBot: "#e8eef7", hill1: "#7c8c9e", hill2: "#536273", ground: "#d6cab4", groundDark: "#ad9e84", flag: "#8f3ec9", accent: "#c2d4f0" }
  ];

  // 5-Tier Chests (Rương Béo)
  const CHEST_TIERS = [
    { id: "luc", idx: 0, name: "Rương Lục", short: "Lục", color: "#3aa655", bg: "#dff7e4", border: "#206b33", gold: [60, 120], baozi: [40, 80], jade: [2, 5], tickets: [0, 1], shardChance: 0.25, shardRarities: [0.65, 0.28, 0.07, 0, 0] },
    { id: "lam", idx: 1, name: "Rương Lam", short: "Lam", color: "#2e7dd7", bg: "#dcebff", border: "#1b4e8a", gold: [130, 240], baozi: [90, 170], jade: [5, 12], tickets: [1, 2], shardChance: 0.40, shardRarities: [0.35, 0.45, 0.16, 0.04, 0] },
    { id: "tim", idx: 2, name: "Rương Tím", short: "Tím", color: "#9141d1", bg: "#f1e0ff", border: "#5b208c", gold: [280, 480], baozi: [190, 340], jade: [12, 24], tickets: [2, 4], shardChance: 0.65, shardRarities: [0.10, 0.30, 0.42, 0.15, 0.03] },
    { id: "cam", idx: 3, name: "Rương Cam", short: "Cam", color: "#f07c19", bg: "#ffecd4", border: "#a84f05", gold: [550, 950], baozi: [380, 680], jade: [25, 50], tickets: [4, 7], shardChance: 0.85, shardRarities: [0, 0.10, 0.35, 0.43, 0.12] },
    { id: "do", idx: 4, name: "Rương Đỏ", short: "Đỏ", color: "#e32636", bg: "#ffd9dc", border: "#91121d", gold: [1200, 2000], baozi: [850, 1400], jade: [60, 110], tickets: [8, 12], shardChance: 1.0, shardRarities: [0, 0, 0.15, 0.45, 0.40] }
  ];

  // Gacha Hotpot (Nồi Lẩu Tam Quốc) rates & pity
  const GACHA_CONFIG = {
    jadeCostPerPull: 100,
    rates: [0.36, 0.30, 0.20, 0.105, 0.035], // Lục 36%, Lam 30%, Tím 20%, Cam 10.5%, Đỏ 3.5%
    pityCam: 20, // Guaranteed Cam+ every 20 pulls
    pityDo: 60   // Guaranteed Đỏ every 60 pulls
  };

  // Peach Garden Farm Crops (Vườn Đào Kết Nghĩa)
  const FARM_CROPS = [
    { id: "lua_vang", name: "Lúa Vàng", icon: "rice", durationSec: 25, seedCost: 0, rewardType: "gold", rewardAmt: 350, color: "#e8b923" },
    { id: "banh_bao_cay", name: "Cây Bánh Bao", icon: "baozi", durationSec: 40, seedCost: 50, rewardType: "baozi", rewardAmt: 260, color: "#f5e3c3" },
    { id: "dao_tien", name: "Đào Tiên", icon: "peach", durationSec: 75, seedCost: 120, rewardType: "jade", rewardAmt: 45, color: "#ff7fa4" },
    { id: "lenh_bai_mam", name: "Mầm Lệnh Bài", icon: "ticket", durationSec: 110, seedCost: 220, rewardType: "tickets", rewardAmt: 6, color: "#79c7ff" }
  ];

  // Giftcodes
  const GIFTCODES = {
    TAMQUOCBEO: { label: "Gói Khởi Nghiệp Béo", jade: 500, tickets: 30, gold: 5000, baozi: 3000, chests: [0, 0, 2, 1, 0] },
    TANTHU999: { label: "Tân Thủ 999 Lượt Quẩy", jade: 999, tickets: 50, gold: 9999, baozi: 5000, chests: [0, 5, 3, 2, 1] },
    LUBOBEO: { label: "Quà Chiến Thần Lữ Bố", jade: 300, tickets: 20, gold: 3000, baozi: 2000, shards: { lu_bo: 25 } },
    BEOGIACAT: { label: "Mưu Kế Gia Cát Lượng", jade: 300, tickets: 20, gold: 3000, baozi: 2000, shards: { gia_cat_luong: 25 } },
    "3QVIP2026": { label: "Tri Ân Đại Gia 3Q", jade: 888, tickets: 40, gold: 8888, baozi: 6000, chests: [0, 0, 0, 2, 2] }
  };

  // Funny hit words & ult shouts
  const HIT_WORDS = ["BỘP!", "CHÁT!", "BỐP!", "ĐAU QUÁ!", "ÁI!", "PHẬP!", "VẢ!"];
  const CRIT_WORDS = ["CRIT!", "XÉ XÁC!", "BAY MÀU!", "Ối GIỜI!", "ĐAU RỤNG RĂNG!"];
  const DRUM_WORDS = ["TÙNG!", "BÙM!", "CẮC!", "XUNG PHONG!", "MÁU LÊN!"];

  // Formula helpers
  function getHeroStats(heroId, level, stars) {
    const base = HERO_MAP[heroId];
    if (!base) return { maxHp: 100, atk: 10, def: 5, atkSpeed: 1 };
    const rMult = RARITIES[base.rarity].mult;
    const lv = Math.max(1, level || 1);
    const st = Math.max(1, stars || 1);
    const lvScale = 1 + (lv - 1) * 0.145 + Math.floor((lv - 1) / 10) * 0.12;
    const starScale = 1 + (st - 1) * 0.28;
    return {
      maxHp: Math.round(base.baseHp * rMult * lvScale * starScale),
      atk: Math.round(base.baseAtk * rMult * lvScale * starScale),
      def: Math.round(base.baseDef * rMult * lvScale * starScale),
      atkSpeed: base.atkSpeed
    };
  }

  function getLevelUpCost(level) {
    const lv = Math.max(1, level || 1);
    return {
      gold: Math.round(45 * Math.pow(1.135, lv - 1)),
      baozi: Math.round(32 * Math.pow(1.13, lv - 1))
    };
  }

  function getStarUpCost(stars) {
    if (stars >= MAX_STARS) return null;
    return STAR_SHARDS_REQ[stars] || 600;
  }

  function getTeamAura(lineupIds) {
    const counts = { thuc: 0, nguy: 0, ngo: 0, quan: 0 };
    (lineupIds || []).forEach((id) => {
      if (id && HERO_MAP[id]) counts[HERO_MAP[id].faction]++;
    });
    let bestFaction = null;
    let bestCount = 0;
    Object.keys(counts).forEach((f) => {
      if (counts[f] > bestCount) { bestCount = counts[f]; bestFaction = f; }
    });
    for (const aura of FACTION_AURAS) {
      if (bestCount >= aura.count) {
        return { faction: bestFaction, count: bestCount, hp: aura.hp, atk: aura.atk, def: aura.def, label: FACTIONS[bestFaction].name + " " + aura.label };
      }
    }
    return { faction: null, count: bestCount, hp: 0, atk: 0, def: 0, label: "Chưa kích hoạt (cần 3 tướng cùng phe)" };
  }

  function getHeroPower(heroId, level, stars, aura) {
    const s = getHeroStats(heroId, level, stars);
    const aHp = aura ? aura.hp : 0;
    const aAtk = aura ? aura.atk : 0;
    const aDef = aura ? aura.def : 0;
    return Math.round(s.maxHp * (1 + aHp) * 0.45 + s.atk * (1 + aAtk) * 3.8 + s.def * (1 + aDef) * 2.2);
  }

  function formatNumber(n) {
    const num = Math.floor(Number(n) || 0);
    if (num >= 1e9) return (num / 1e9).toFixed(2).replace(/\.00$/, "") + "B";
    if (num >= 1e6) return (num / 1e6).toFixed(2).replace(/\.00$/, "") + "M";
    if (num >= 1e4) return (num / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
    return num.toLocaleString("vi-VN");
  }

  function getStageTheme(stage) {
    const idx = Math.floor((Math.max(1, stage) - 1) / 10) % ARENA_THEMES.length;
    return ARENA_THEMES[idx];
  }

  window.TQB.DATA = {
    FACTIONS,
    FACTION_AURAS,
    ROLES,
    RARITIES,
    MAX_STARS,
    HEROES,
    HERO_MAP,
    ENEMIES,
    BOSSES,
    ARENA_THEMES,
    CHEST_TIERS,
    GACHA_CONFIG,
    FARM_CROPS,
    GIFTCODES,
    HIT_WORDS,
    CRIT_WORDS,
    DRUM_WORDS,
    getHeroStats,
    getLevelUpCost,
    getStarUpCost,
    getTeamAura,
    getHeroPower,
    formatNumber,
    getStageTheme
  };
})();
