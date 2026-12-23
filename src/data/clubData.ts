import { ColorThemeId, ColorThemeMeta, DepartmentId, DepartmentMeta, FortuneCard, OrnamentType, WishItem } from '../types';

export const DEPARTMENTS: Record<DepartmentId, DepartmentMeta> = {
  bcn: {
    id: 'bcn',
    name: 'Ban Chủ nhiệm',
    shortName: 'BCN',
    badgeColor: 'from-amber-400/25 to-yellow-500/20 text-amber-200 border-amber-400/50',
    accentHex: '#FBBF24',
    criterionTag: 'Ngọn hải đăng dẫn dắt 5SS',
    rolePraise: 'Những người giữ la bàn chiến lược, kết nối bốn sắc sao thành một bầu trời thống nhất.',
    personalGreeting: (name) =>
      `Gửi ${name} — mảnh ghép nòng cốt của Ban Chủ nhiệm 5SS UET! Cảm ơn bạn đã kiên định đặt những viên gạch đầu tiên cho ngôi nhà Sinh viên 5 Tốt từ những ngày thành lập năm 2026. Chúc bạn mùa Giáng sinh an lành, luôn giữ vững ngọn lửa dẫn dắt để năm 2027 đưa 5SS tỏa sáng rực rỡ khắp Hòa Lạc và Xuân Thủy!`,
  },
  htpt: {
    id: 'htpt',
    name: 'Ban Hỗ trợ Phát triển',
    shortName: 'HTPT',
    badgeColor: 'from-cyan-400/25 to-sky-500/20 text-cyan-200 border-cyan-400/50',
    accentHex: '#22D3EE',
    criterionTag: 'Trái tim chuyên môn 5 Tiêu chí',
    rolePraise: 'Đội ngũ kiến tạo lộ trình học tập, NCKH và đồng hành chuẩn hóa từng bộ hồ sơ 5 Tốt.',
    personalGreeting: (name) =>
      `Giáng sinh ấm áp nhé ${name} của Ban Hỗ trợ Phát triển! Nhờ sự tỉ mỉ và tâm huyết của ban mình mà hành trình chinh phục 5 tiêu chí của sinh viên UET trở nên rõ ràng, gần gũi hơn bao giờ hết. Chúc ${name} kỳ thi cuối kỳ full A+, NCKH thuận buồm xuôi gió và đạt trọn danh hiệu Sinh viên 5 Tốt năm 2027!`,
  },
  'doi-ngoai': {
    id: 'doi-ngoai',
    name: 'Ban Đối ngoại',
    shortName: 'Đối ngoại',
    badgeColor: 'from-purple-400/25 to-fuchsia-500/20 text-purple-200 border-purple-400/50',
    accentHex: '#C084FC',
    criterionTag: 'Sứ giả hình ảnh & Kết nối',
    rolePraise: 'Những bộ óc sáng tạo đứng sau vũ trụ Cosmic 5SS, lan tỏa câu chuyện và mở rộng mạng lưới đối tác.',
    personalGreeting: (name) =>
      `Merry Christmas ${name} — ngôi sao sáng tạo của Ban Đối ngoại! Từng bài viết, khung hình Cosmic và mỗi nhịp cầu hợp tác đều mang dấu ấn của ban mình. Chúc ${name} đêm Noel ngập tràn cảm hứng, năm 2027 bài nào lên cũng viral tự nhiên, Reels chạm đỉnh vạn view và mang về thật nhiều đối tác chất lượng cho 5SS!`,
  },
  'su-kien': {
    id: 'su-kien',
    name: 'Ban Sự kiện',
    shortName: 'Sự kiện',
    badgeColor: 'from-rose-400/25 to-pink-500/20 text-rose-200 border-rose-400/50',
    accentHex: '#FB7185',
    criterionTag: 'Kiến trúc sư trải nghiệm',
    rolePraise: 'Những người biến ý tưởng trên giấy thành sân khấu rực rỡ và kỷ niệm khó quên của tuổi trẻ UET.',
    personalGreeting: (name) =>
      `Chúc mừng Giáng sinh ${name} — nguồn năng lượng bùng nổ của Ban Sự kiện! Từ gian trại Nhập học K71, UET Club Day ở Hòa Lạc đến những chương trình sắp tới, sự xông pha của bạn luôn làm cả CLB tự hào. Chúc ${name} mùa lễ hội thật vui, chạy timeline nào mượt timeline đó và kiến tạo nên những sự kiện cờ đầu rực rỡ nhất năm 2027!`,
  },
  qtnl: {
    id: 'qtnl',
    name: 'Ban Quản trị Nguồn lực',
    shortName: 'QTNL',
    badgeColor: 'from-emerald-400/25 to-teal-500/20 text-emerald-200 border-emerald-400/50',
    accentHex: '#34D399',
    criterionTag: 'Hậu phương gắn kết đại gia đình',
    rolePraise: 'Trái tim giữ nhịp văn hóa nội bộ, phát triển nhân sự và quản trị nguồn lực minh bạch, bền vững.',
    personalGreeting: (name) =>
      `Đêm Noel thật dịu dàng và ấm áp nhé ${name} của Ban Quản trị Nguồn lực! Cảm ơn bạn đã luôn âm thầm chăm chút từng đợt tuyển quân Gen 1, gắn kết các thành viên thành một gia đình thực thụ. Chúc ${name} một mùa đông đầy ắp niềm vui, học tập bứt phá và luôn là chất keo ấm áp nhất của đại gia đình 5SS UET!`,
  },
};

export const DEPARTMENT_LIST: DepartmentMeta[] = [
  DEPARTMENTS.bcn,
  DEPARTMENTS.htpt,
  DEPARTMENTS['doi-ngoai'],
  DEPARTMENTS['su-kien'],
  DEPARTMENTS.qtnl,
];

export function parseDepartmentParam(raw: string | null): DepartmentId {
  if (!raw) return 'doi-ngoai';
  const norm = raw.trim().toLowerCase();
  if (norm.includes('bcn') || norm.includes('chu-nhiem')) return 'bcn';
  if (norm.includes('htpt') || norm.includes('ho-tro') || norm.includes('phat-trien')) return 'htpt';
  if (norm.includes('ngoai') || norm.includes('truyen-thong')) return 'doi-ngoai';
  if (norm.includes('kien') || norm.includes('event')) return 'su-kien';
  if (norm.includes('qtnl') || norm.includes('nguon-luc') || norm.includes('nhan-su')) return 'qtnl';
  return 'doi-ngoai';
}

export const COLOR_THEMES: Record<ColorThemeId, ColorThemeMeta> = {
  gold: {
    id: 'gold',
    label: 'Vàng Sao Kim',
    criterion: 'Học tập tốt',
    hex: '#FBBF24',
    emissiveHex: '#F59E0B',
    glowRgba: 'rgba(251, 191, 36, 0.55)',
    pillClass: 'bg-amber-400/20 text-amber-200 border-amber-400/60',
  },
  cyan: {
    id: 'cyan',
    label: 'Xanh Cực Quang',
    criterion: 'Hội nhập tốt',
    hex: '#22D3EE',
    emissiveHex: '#06B6D4',
    glowRgba: 'rgba(34, 211, 238, 0.55)',
    pillClass: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/60',
  },
  purple: {
    id: 'purple',
    label: 'Tím Tinh Vân',
    criterion: 'Đạo đức tốt',
    hex: '#C084FC',
    emissiveHex: '#A855F7',
    glowRgba: 'rgba(192, 132, 252, 0.55)',
    pillClass: 'bg-purple-400/20 text-purple-200 border-purple-400/60',
  },
  ruby: {
    id: 'ruby',
    label: 'Đỏ Hồng Ngọc',
    criterion: 'Tình nguyện tốt',
    hex: '#FB7185',
    emissiveHex: '#F43F5E',
    glowRgba: 'rgba(251, 113, 133, 0.55)',
    pillClass: 'bg-rose-400/20 text-rose-200 border-rose-400/60',
  },
  emerald: {
    id: 'emerald',
    label: 'Xanh Lục Bảo',
    criterion: 'Thể lực tốt',
    hex: '#34D399',
    emissiveHex: '#10B981',
    glowRgba: 'rgba(52, 211, 153, 0.55)',
    pillClass: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/60',
  },
};

export const COLOR_THEME_LIST: ColorThemeMeta[] = [
  COLOR_THEMES.gold,
  COLOR_THEMES.cyan,
  COLOR_THEMES.purple,
  COLOR_THEMES.ruby,
  COLOR_THEMES.emerald,
];

export const ORNAMENT_TYPES: { id: OrnamentType; label: string; desc: string }[] = [
  { id: 'bauble', label: 'Thư Sáp Đỏ & Tầm Gửi', desc: 'Phong bì giấy kem cổ điển đóng dấu sáp đỏ & lá tầm gửi' },
  { id: 'gift', label: 'Thư Kẹo Gậy & Nơ Quà', desc: 'Thư gói ruy-băng vàng cài kẹo gậy sọc đỏ–trắng Noel' },
  { id: 'bell', label: 'Thư Chuông & Bánh Gừng', desc: 'Thư giấy Kraft Bắc Âu gắn chuông vàng & bé bánh gừng' },
  { id: 'star', label: 'Thư Sao 5SS & Mũ Noel', desc: 'Thư bầu trời sao 5SS UET đội mũ Ông Già Noel mini' },
];

export const CLUB_COMMON_MESSAGE =
  'Năm 2026 đánh dấu cột mốc đặc biệt khi bầu trời UET chính thức có thêm một chòm sao mang tên 5SS — Câu lạc bộ Sinh viên 5 Tốt. Cảm ơn mỗi thành viên từ Xuân Thủy đến Hòa Lạc đã cùng nhau thắp lên ngọn lửa nhiệt huyết đầu tiên. Chúc đại gia đình 5SS một mùa Giáng sinh rực rỡ, ấm áp và một năm 2027 bứt phá mọi giới hạn — Find your light, become the star!';

export const FORTUNE_CARDS: FortuneCard[] = [
  {
    criterion: 'HỌC TẬP TỐT',
    title: 'Ngôi Sao Học Thuật Toàn Năng',
    prediction: 'Kỳ thi cuối kỳ này đề ra đúng phần tủ đã ôn, code chạy một lần pass hết test case, GPA thẳng tiến mốc 3.6+!',
    luckyMetric: 'GPA 3.75+ • Full A+',
    colorTheme: 'gold',
  },
  {
    criterion: 'HỘI NHẬP TỐT',
    title: 'Tín Hiệu Cực Quang Toàn Cầu',
    prediction: 'Năm 2027 mở ra cơ hội đạt chuẩn ngoại ngữ vượt kỳ vọng và chạm tay tới học bổng giao lưu / thực tập quốc tế!',
    luckyMetric: 'IELTS 7.5 / TOEIC 850+',
    colorTheme: 'cyan',
  },
  {
    criterion: 'ĐẠO ĐỨC TỐT',
    title: 'Tinh Vân Điểm Rèn Luyện Đỉnh Cao',
    prediction: 'Mọi hoạt động đóng góp tại 5SS đều được ghi nhận xứng đáng, Điểm rèn luyện chạm ngưỡng xuất sắc không thiếu 1 điểm!',
    luckyMetric: 'ĐRL 98/100 • Xuất sắc',
    colorTheme: 'purple',
  },
  {
    criterion: 'TÌNH NGUYỆN TỐT',
    title: 'Ngọn Lửa Hồng Ngọc Ấm Áp',
    prediction: 'Những chuyến đi thiện nguyện cùng đồng đội 5SS sẽ mang đến cho bạn những người bạn tri kỷ suốt 4 năm đại học tại UET.',
    luckyMetric: '100% Năng lượng yêu thương',
    colorTheme: 'ruby',
  },
  {
    criterion: 'THỂ LỰC TỐT',
    title: 'Chiến Binh Bền Bỉ Hai Cơ Sở',
    prediction: 'Dù lên Hòa Lạc hay về Xuân Thủy vẫn tràn đầy sinh lực, chạy deadline lẫn chạy giải Bước Chân Sinh Viên đều về đích rực rỡ!',
    luckyMetric: 'Sức bền vô cực • Thanh niên khỏe',
    colorTheme: 'emerald',
  },
  {
    criterion: 'DANH HIỆU 5 TỐT',
    title: 'Chòm Sao 5 Cánh Hội Tụ',
    prediction: 'Năm 2027 chính là năm tên bạn xuất hiện trang trọng trên bảng vàng Vinh danh Sinh viên 5 Tốt cấp Trường & cấp ĐHQGHN!',
    luckyMetric: 'Chứng nhận SV5T 2027',
    colorTheme: 'gold',
  },
];

export function pickFortuneForName(name: string, offset = 0): FortuneCard {
  const clean = name.trim() || '5SS Star';
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return FORTUNE_CARDS[(hash + offset) % FORTUNE_CARDS.length];
}

// Cây thông bắt đầu trống — chỉ hiển thị điều ước thật do thành viên treo lên.
export const INITIAL_DEMO_WISHES: WishItem[] = [];

