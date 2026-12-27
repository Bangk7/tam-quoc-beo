/* ============================================================
   Tam Quốc Béo - Static Data & Balance Configuration (js/data.js)
   V2.0: Clean hero names (no "Béo" suffix), richer rarity tiers,
   18 distinct Three Kingdoms heroes, bosses, chests, farm & codes.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};

  const FACTIONS = {
    thuc: {
      id: "thuc",
      name: "Thục",
      seal: "蜀",
      color: "#228b4d",
      colorLight: "#43c477",
      bg: "#daf7e6",
      border: "#155930",
      desc: "Nghĩa khí đầy bụng"
    },
    nguy: {
      id: "nguy",
      name: "Ngụy",
      seal: "魏",
      color: "#235fb3",
      colorLight: "#4c91ed",
      bg: "#daeaff",
      border: "#163b73",
      desc: "Đa mưu bụng bự"
    },
    ngo: {
      id: "ngo",
      name: "Ngô",
      seal: "吳",
      color: "#cf4b1f",
      colorLight: "#f57c45",
      bg: "#ffe5d6",
      border: "#8a2d0e",
      desc: "Lửa cháy chảo dầu"
    },
    quan: {
      id: "quan",
      name: "Quần",
      seal: "群",
      color: "#7c32b5",
      colorLight: "#b46be8",
      bg: "#f2dcff",
      border: "#4d1a75",
      desc: "Bựa vô đối thủ"
    }
  };

  const FACTION_AURAS = [
    { count: 5, hp: 0.30, atk: 0.25, def: 0.25, label: "5 cùng phe: +30% HP, +25% Công/Thủ" },
    { count: 4, hp: 0.20, atk: 0.16, def: 0.16, label: "4 cùng phe: +20% HP, +16% Công/Thủ" },
    { count: 3, hp: 0.12, atk: 0.10, def: 0.10, label: "3 cùng phe: +12% HP, +10% Công/Thủ" }
  ];

  const ROLES = {
    tank: { id: "tank", name: "Đỡ Đòn", short: "Tank", color: "#b57614" },
    dps: { id: "dps", name: "Cận Chiến", short: "DPS", color: "#c92a2a" },
    mage: { id: "mage", name: "Mưu Sĩ", short: "AoE", color: "#3b5bdb" },
    support: { id: "support", name: "Hỗ Trợ", short: "SP", color: "#1c8a6c" }
  };

  // 5 Rarities: Lục (Phổ thông) -> Lam (Hiếm) -> Tím (Tinh anh) -> Cam (Truyền kỳ) -> Đỏ (Thần tướng)
  const RARITIES = [
    { id: "luc", idx: 0, name: "Lục", label: "Phổ thông", color: "#2d9e49", colorLight: "#65d981", bg: "#e2f8e8", border: "#1b612d", mult: 0.90, shardDup: 10 },
    { id: "lam", idx: 1, name: "Lam", label: "Hiếm", color: "#226fd1", colorLight: "#63aef7", bg: "#dfeeff", border: "#144280", mult: 1.05, shardDup: 15 },
    { id: "tim", idx: 2, name: "Tím", label: "Tinh anh", color: "#8634cc", colorLight: "#c484fa", bg: "#f2e2ff", border: "#4e1a7a", mult: 1.25, shardDup: 20 },
    { id: "cam", idx: 3, name: "Cam", label: "Truyền kỳ", color: "#eb6f0e", colorLight: "#ffbc52", bg: "#fff0d6", border: "#9c4400", mult: 1.50, shardDup: 30 },
    { id: "do", idx: 4, name: "Đỏ", label: "Thần tướng", color: "#d61c2b", colorLight: "#ff6b78", bg: "#ffe0e3", border: "#820e17", mult: 1.85, shardDup: 50 }
  ];

  const STAR_SHARDS_REQ = [0, 15, 30, 50, 80, 120, 180, 260, 360, 500];
  const MAX_STARS = 10;

  // 18 Distinct Three Kingdoms Heroes (clean names without "Béo")
  const HEROES = [
    // --- THỤC (5) ---
    {
      id: "luu_bi",
      name: "Lưu Bị",
      title: "Hoàng Thúc Tai Dài",
      faction: "thuc",
      role: "support",
      rarity: 3,
      baseHp: 1120,
      baseAtk: 105,
      baseDef: 58,
      atkSpeed: 0.95,
      range: "melee",
      ultName: "Khóc Lóc Cầu Hòa",
      ultDesc: "Rơi nước mắt cá sấu hồi 32% HP cả đội & tăng +25% Công trong 5s.",
      ultType: "team_heal_buff",
      ultPower: 0.32,
      quote: "Đừng đánh ta mà, ta hiền khô à (cười híp mắt)!",
      palette: { primary: "#228b4d", secondary: "#f5c542", skin: "#ffddc4", accent: "#8ef0b5", dark: "#165930" }
    },
    {
      id: "quan_vu",
      name: "Quan Vũ",
      title: "Mỹ Nhiêm Công",
      faction: "thuc",
      role: "dps",
      rarity: 4,
      baseHp: 1220,
      baseAtk: 175,
      baseDef: 64,
      atkSpeed: 1.0,
      range: "melee",
      ultName: "Thanh Long Phá Trận",
      ultDesc: "Quét Thanh Long Yển Nguyệt Đao gây 320% sát thương xuyên 2 địch (dễ CRIT!).",
      ultType: "cleave_crit",
      ultPower: 3.2,
      quote: "Râu dài ba chòm quét sạch cả chiến trường lẫn bụi!",
      palette: { primary: "#1e7a42", secondary: "#f0be3e", skin: "#d95645", accent: "#52e695", dark: "#124224" }
    },
    {
      id: "truong_phi",
      name: "Trương Phi",
      title: "Mãnh Tướng Trường Bản",
      faction: "thuc",
      role: "tank",
      rarity: 3,
      baseHp: 1580,
      baseAtk: 118,
      baseDef: 84,
      atkSpeed: 0.88,
      range: "melee",
      ultName: "Hét Vỡ Màng Nhĩ",
      ultDesc: "Gầm một tiếng gây 190% ST toàn địch, làm choáng 2.2s & tạo khiên 25% HP.",
      ultType: "aoe_stun_shield",
      ultPower: 1.9,
      quote: "Ê thằng kia! Có giỏi ra đây làm một chén với ta!",
      palette: { primary: "#263f33", secondary: "#de9f33", skin: "#916244", accent: "#f24e3d", dark: "#15241c" }
    },
    {
      id: "trieu_van",
      name: "Triệu Vân",
      title: "Thường Sơn Bạch Bào",
      faction: "thuc",
      role: "dps",
      rarity: 3,
      baseHp: 1160,
      baseAtk: 152,
      baseDef: 60,
      atkSpeed: 1.18,
      range: "melee",
      ultName: "Long Đảm Liên Kích",
      ultDesc: "Lao tới chọc 4 nhát liên hoàn gây tổng 340% ST và hồi 15% HP bản thân.",
      ultType: "multi_strike",
      ultPower: 3.4,
      quote: "Bụng hơi tròn mà lăn nhanh lắm nha, né không kịp đâu!",
      palette: { primary: "#eaf3f7", secondary: "#2c7bd4", skin: "#ffe2c8", accent: "#6ebeff", dark: "#2b4d78" }
    },
    {
      id: "gia_cat_luong",
      name: "Gia Cát Lượng",
      title: "Ngọa Long Quân Sư",
      faction: "thuc",
      role: "mage",
      rarity: 4,
      baseHp: 980,
      baseAtk: 185,
      baseDef: 48,
      atkSpeed: 0.92,
      range: "ranged",
      ultName: "Gọi Gió Mưa Bão Bụi",
      ultDesc: "Phẩy quạt lông tạo bão bụi gây 250% ST toàn phe địch & giảm 35% tốc đánh 4s.",
      ultType: "aoe_storm",
      ultPower: 2.5,
      quote: "Quạt nhẹ một cái thôi là bay màu cả đội hình địch!",
      palette: { primary: "#f2f8f4", secondary: "#246652", skin: "#ffe1c7", accent: "#6bd1b4", dark: "#1a4236" }
    },

    // --- NGỤY (4) ---
    {
      id: "tao_thao",
      name: "Tào Tháo",
      title: "Gian Hùng Loạn Thế",
      faction: "nguy",
      role: "support",
      rarity: 4,
      baseHp: 1200,
      baseAtk: 148,
      baseDef: 64,
      atkSpeed: 1.0,
      range: "ranged",
      ultName: "Thà Ta Phụ Thiên Hạ",
      ultDesc: "Cười Ha Ha Ha gây 200% ST toàn địch & tăng +30% Công cho cả đội 5s.",
      ultType: "aoe_buff",
      ultPower: 2.0,
      quote: "Ha ha ha! Ăn thêm bát nữa rồi tính chuyện thiên hạ!",
      palette: { primary: "#3f2966", secondary: "#f0be3e", skin: "#ffe1c7", accent: "#a46ef5", dark: "#211438" }
    },
    {
      id: "tu_ma_y",
      name: "Tư Mã Ý",
      title: "Trọng Đạt Ẩn Nhẫn",
      faction: "nguy",
      role: "mage",
      rarity: 3,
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
      palette: { primary: "#254073", secondary: "#9d5be3", skin: "#f7dac8", accent: "#60fa95", dark: "#142342" }
    },
    {
      id: "hua_chu",
      name: "Hứa Chử",
      title: "Hổ Si Bụng Mỡ",
      faction: "nguy",
      role: "tank",
      rarity: 2,
      baseHp: 1480,
      baseAtk: 102,
      baseDef: 76,
      atkSpeed: 0.85,
      range: "melee",
      ultName: "Bụng Mỡ Phản Đòn",
      ultDesc: "Đập bụng cái BỘP tạo khiên 35% HP & gây 200% ST quanh mình.",
      ultType: "shield_slam",
      ultPower: 2.0,
      quote: "Đấm vào bụng tui nảy ra tận cổng thành đó nghen!",
      palette: { primary: "#365f96", secondary: "#de953a", skin: "#f5c7a3", accent: "#e85a48", dark: "#1f3759" }
    },
    {
      id: "ha_hau_don",
      name: "Hạ Hầu Đôn",
      title: "Độc Nhãn Mãnh Tướng",
      faction: "nguy",
      role: "dps",
      rarity: 1,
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
      palette: { primary: "#22467a", secondary: "#d44b39", skin: "#f5c8a8", accent: "#5090e6", dark: "#122645" }
    },

    // --- NGÔ (4) ---
    {
      id: "chu_du",
      name: "Chu Du",
      title: "Mỹ Chu Lang Đô Đốc",
      faction: "ngo",
      role: "mage",
      rarity: 3,
      baseHp: 990,
      baseAtk: 168,
      baseDef: 48,
      atkSpeed: 1.02,
      range: "ranged",
      ultName: "Hỏa Thiêu Xích Bích",
      ultDesc: "Phóng bão lửa Xích Bích gây 245% ST toàn địch & thiêu đốt 4s.",
      ultType: "aoe_burn",
      ultPower: 2.45,
      quote: "Gió đông tới rồi, quạt bếp than lên anh em!",
      palette: { primary: "#d94326", secondary: "#f7c948", skin: "#ffe2c6", accent: "#ff9b3d", dark: "#7a1f0f" }
    },
    {
      id: "ton_quyen",
      name: "Tôn Quyền",
      title: "Chúa Tể Giang Đông",
      faction: "ngo",
      role: "support",
      rarity: 2,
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
      palette: { primary: "#c93d1c", secondary: "#f5c542", skin: "#ffd8b8", accent: "#ff9d57", dark: "#6e1f0d" }
    },
    {
      id: "cam_ninh",
      name: "Cam Ninh",
      title: "Cẩm Phàm Hải Tặc",
      faction: "ngo",
      role: "dps",
      rarity: 2,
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
      palette: { primary: "#e0691f", secondary: "#283047", skin: "#f0bfa0", accent: "#ffd43b", dark: "#7a360d" }
    },
    {
      id: "hoang_cai",
      name: "Hoàng Cái",
      title: "Lão Tướng Khổ Nhục",
      faction: "ngo",
      role: "tank",
      rarity: 0,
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
      palette: { primary: "#b53f1d", secondary: "#ebdec7", skin: "#f2be99", accent: "#ff7a29", dark: "#631e0a" }
    },

    // --- QUẦN HÙNG (5) ---
    {
      id: "lu_bo",
      name: "Lữ Bố",
      title: "Chiến Thần Vô Song",
      faction: "quan",
      role: "dps",
      rarity: 4,
      baseHp: 1280,
      baseAtk: 196,
      baseDef: 62,
      atkSpeed: 1.08,
      range: "melee",
      ultName: "Vả Bay Xích Thố",
      ultDesc: "Quẩy Phương Thiên Họa Kích giáng 380% ST cực đại (diện rộng + chắc chắn CRIT!).",
      ultType: "lu_bo_smash",
      ultPower: 3.8,
      quote: "Trong thiên hạ, vừa ngầu vừa mũm mĩm chỉ có ta!",
      palette: { primary: "#991b34", secondary: "#f7c948", skin: "#ffddc4", accent: "#ff4757", dark: "#4f0c1a" }
    },
    {
      id: "dieu_thuyen",
      name: "Điêu Thuyền",
      title: "Bế Nguyệt Mỹ Nhân",
      faction: "quan",
      role: "support",
      rarity: 3,
      baseHp: 1020,
      baseAtk: 118,
      baseDef: 52,
      atkSpeed: 1.04,
      range: "ranged",
      ultName: "Mỹ Nhân Ký Nút Vả",
      ultDesc: "Thả tim gây mê toàn địch 1.8s, gây 140% ST & hồi 30% HP đội ta.",
      ultType: "charm_heal",
      ultPower: 0.30,
      quote: "Hứ! Nhìn má phúng phính dễ thương vậy sao nỡ đánh?",
      palette: { primary: "#eb6c9b", secondary: "#ffe0ed", skin: "#fff0e8", accent: "#ff9ec2", dark: "#8c2b52" }
    },
    {
      id: "hoa_da",
      name: "Hoa Đà",
      title: "Thần Y Hồ Lô",
      faction: "quan",
      role: "support",
      rarity: 2,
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
      palette: { primary: "#6239ad", secondary: "#e6f5de", skin: "#ffe0c7", accent: "#4ce07a", dark: "#341b61" }
    },
    {
      id: "dong_trac",
      name: "Đổng Trác",
      title: "Ma Vương Đùi Gà",
      faction: "quan",
      role: "tank",
      rarity: 1,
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
      palette: { primary: "#4c2254", secondary: "#e6b437", skin: "#f5c7a3", accent: "#e0485c", dark: "#29102e" }
    },
    {
      id: "vien_thieu",
      name: "Viên Thiệu",
      title: "Công Tử Rải Tiền",
      faction: "quan",
      role: "mage",
      rarity: 0,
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
      palette: { primary: "#9c6816", secondary: "#ffe066", skin: "#ffddc4", accent: "#9147c4", dark: "#573709" }
    }
  ];

  const HERO_MAP = {};
  HEROES.forEach((h) => { HERO_MAP[h.id] = h; });

  // Enemy Templates for stages
  const ENEMIES = [
    { id: "khan_vang", name: "Lính Khăn Vàng", kind: "grunt", color: "#dfb024", dark: "#8c690b", weapon: "hoe" },
    { id: "cuop_rung", name: "Sơn Tặc Rừng", kind: "bandit", color: "#78573b", dark: "#45301f", weapon: "club" },
    { id: "dao_phu", name: "Đao Phủ Hắc Ám", kind: "brute", color: "#963333", dark: "#571a1a", weapon: "cleaver" },
    { id: "cung_thu", name: "Cung Thủ Khăn Xanh", kind: "archer", color: "#4a783a", dark: "#2a4720", weapon: "bow" },
    { id: "phap_su", name: "Đạo Sĩ Phét", kind: "caster", color: "#5e438a", dark: "#342252", weapon: "staff" }
  ];

  const BOSSES = [
    { id: "boss_truong_giac", name: "Trương Giác", title: "Đại Hiền Lương Sư", color: "#d99d1c", weapon: "staff", heroLike: null },
    { id: "boss_hoa_hung", name: "Hoa Hùng", title: "Tướng Tiên Phong", color: "#8c2626", weapon: "cleaver", heroLike: null },
    { id: "boss_dong_trac", name: "Đổng Trác", title: "Vua Đùi Gà", color: "#59225c", weapon: "drumstick", heroLike: "dong_trac" },
    { id: "boss_nhan_luong", name: "Nhan Lương", title: "Mãnh Tướng Hà Bắc", color: "#965920", weapon: "cleaver", heroLike: null },
    { id: "boss_van_xu", name: "Văn Xú", title: "Cặp Bài Trùng", color: "#28588a", weapon: "club", heroLike: null },
    { id: "boss_lu_bo", name: "Lữ Bố Ma Vương", title: "Chiến Thần Cuồng Nộ", color: "#a31538", weapon: "halberd", heroLike: "lu_bo" },
    { id: "boss_tao_thao", name: "Tào Tháo Ma Chúa", title: "Cười Đểu Vô Song", color: "#3b216b", weapon: "sword", heroLike: "tao_thao" },
    { id: "boss_tu_ma_y", name: "Tư Mã Ý", title: "Quân Sư Bóng Đêm", color: "#203763", weapon: "fan", heroLike: "tu_ma_y" }
  ];

  // Multi-layer Parallax Battlefield Themes
  const ARENA_THEMES = [
    {
      name: "Đào Viên Xuân Sắc",
      skyTop: "#5bb9f5", skyMid: "#bce9ff", skyBot: "#fff4d9",
      farMtn: "#92bcd4", midMtn: "#6ca677", hill1: "#6ebd5d", hill2: "#499442",
      groundTop: "#f0d399", groundMid: "#d9b06a", groundDark: "#b58a48",
      grass: "#59ab3f", flag: "#228b4d", treeType: "peach", petal: "#ffb0c8", fog: "rgba(255,244,217,0.35)"
    },
    {
      name: "Hoàng Cân Hoàng Hôn",
      skyTop: "#d96b43", skyMid: "#ffab61", skyBot: "#ffebad",
      farMtn: "#b57a67", midMtn: "#a36942", hill1: "#c98b3e", hill2: "#8f5922",
      groundTop: "#e6b877", groundMid: "#c99453", groundDark: "#9c6d38",
      grass: "#b0962a", flag: "#e6b82e", treeType: "autumn", petal: "#ff9b54", fog: "rgba(255,220,160,0.32)"
    },
    {
      name: "Xích Bích Lửa Cháy",
      skyTop: "#8f2c2b", skyMid: "#e3643d", skyBot: "#ffcb7d",
      farMtn: "#824542", midMtn: "#73302b", hill1: "#a64533", hill2: "#6b281d",
      groundTop: "#d99a6a", groundMid: "#b57548", groundDark: "#854f2b",
      grass: "#b85c28", flag: "#d94326", treeType: "ember", petal: "#ffdd57", fog: "rgba(255,150,80,0.28)"
    },
    {
      name: "Hổ Lao Quan Thành",
      skyTop: "#5476a8", skyMid: "#9cbbe0", skyBot: "#e6eef7",
      farMtn: "#8899b5", midMtn: "#667891", hill1: "#738699", hill2: "#4d5d70",
      groundTop: "#ded2bd", groundMid: "#bfb097", groundDark: "#94846d",
      grass: "#6e8759", flag: "#7c32b5", treeType: "pine", petal: "#dce8ff", fog: "rgba(230,238,247,0.36)"
    }
  ];

  // 5-Tier Chests
  const CHEST_TIERS = [
    { id: "luc", idx: 0, name: "Rương Lục", short: "Lục", color: "#2d9e49", bg: "#e2f8e8", border: "#1b612d", gold: [60, 120], baozi: [40, 80], jade: [2, 5], tickets: [0, 1], shardChance: 0.25, shardRarities: [0.65, 0.28, 0.07, 0, 0] },
    { id: "lam", idx: 1, name: "Rương Lam", short: "Lam", color: "#226fd1", bg: "#dfeeff", border: "#144280", gold: [130, 240], baozi: [90, 170], jade: [5, 12], tickets: [1, 2], shardChance: 0.40, shardRarities: [0.35, 0.45, 0.16, 0.04, 0] },
    { id: "tim", idx: 2, name: "Rương Tím", short: "Tím", color: "#8634cc", bg: "#f2e2ff", border: "#4e1a7a", gold: [280, 480], baozi: [190, 340], jade: [12, 24], tickets: [2, 4], shardChance: 0.65, shardRarities: [0.10, 0.30, 0.42, 0.15, 0.03] },
    { id: "cam", idx: 3, name: "Rương Cam", short: "Cam", color: "#eb6f0e", bg: "#fff0d6", border: "#9c4400", gold: [550, 950], baozi: [380, 680], jade: [25, 50], tickets: [4, 7], shardChance: 0.85, shardRarities: [0, 0.10, 0.35, 0.43, 0.12] },
    { id: "do", idx: 4, name: "Rương Đỏ", short: "Đỏ", color: "#d61c2b", bg: "#ffe0e3", border: "#820e17", gold: [1200, 2000], baozi: [850, 1400], jade: [60, 110], tickets: [8, 12], shardChance: 1.0, shardRarities: [0, 0, 0.15, 0.45, 0.40] }
  ];

  // Gacha Hotpot rates & pity
  const GACHA_CONFIG = {
    jadeCostPerPull: 100,
    rates: [0.36, 0.30, 0.20, 0.105, 0.035],
    pityCam: 20,
    pityDo: 60
  };

  // Peach Garden Farm Crops
  const FARM_CROPS = [
    { id: "lua_vang", name: "Lúa Vàng", icon: "rice", durationSec: 25, seedCost: 0, rewardType: "gold", rewardAmt: 350, color: "#e8b923" },
    { id: "banh_bao_cay", name: "Cây Bánh Bao", icon: "baozi", durationSec: 40, seedCost: 50, rewardType: "baozi", rewardAmt: 260, color: "#f5e3c3" },
    { id: "dao_tien", name: "Đào Tiên", icon: "peach", durationSec: 75, seedCost: 120, rewardType: "jade", rewardAmt: 45, color: "#ff7fa4" },
    { id: "lenh_bai_mam", name: "Mầm Lệnh Bài", icon: "ticket", durationSec: 110, seedCost: 220, rewardType: "tickets", rewardAmt: 6, color: "#79c7ff" }
  ];

  // Giftcodes (IDs preserved for compatibility)
  const GIFTCODES = {
    TAMQUOCBEO: { label: "Gói Khởi Nghiệp Tân Thủ", jade: 500, tickets: 30, gold: 5000, baozi: 3000, chests: [0, 0, 2, 1, 0] },
    TANTHU999: { label: "Tân Thủ 999 Lượt Quẩy", jade: 999, tickets: 50, gold: 9999, baozi: 5000, chests: [0, 5, 3, 2, 1] },
    LUBOBEO: { label: "Quà Chiến Thần Lữ Bố", jade: 300, tickets: 20, gold: 3000, baozi: 2000, shards: { lu_bo: 25 } },
    BEOGIACAT: { label: "Mưu Kế Gia Cát Lượng", jade: 300, tickets: 20, gold: 3000, baozi: 2000, shards: { gia_cat_luong: 25 } },
    "3QVIP2026": { label: "Tri Ân Đại Gia 3Q", jade: 888, tickets: 40, gold: 8888, baozi: 6000, chests: [0, 0, 0, 2, 2] }
  };

  const HIT_WORDS = ["BỘP!", "CHÁT!", "BỐP!", "PHẬP!"];
  const CRIT_WORDS = ["CRIT!", "XÉ XÁC!", "BAY MÀU!", "Ối GIỜI!"];
  const DRUM_WORDS = ["TÙNG!", "BÙM!", "CẮC!", "XUNG PHONG!", "MÁU LÊN!"];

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
