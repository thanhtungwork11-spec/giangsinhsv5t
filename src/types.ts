export type DepartmentId = 'bcn' | 'htpt' | 'doi-ngoai' | 'su-kien' | 'qtnl';

export type OrnamentType = 'star' | 'bauble' | 'bell' | 'gift';

export type ColorThemeId = 'gold' | 'cyan' | 'purple' | 'ruby' | 'emerald';

export interface WishItem {
  id: string;
  author_name: string;
  department: DepartmentId;
  is_anonymous: boolean;
  message: string;
  ornament_type: OrnamentType;
  color_theme: ColorThemeId;
  slot_index: number;
  hearts: number;
  created_at: string;
  isNew?: boolean;
}

export interface MemberProfile {
  name: string;
  department: DepartmentId;
}

export interface DepartmentMeta {
  id: DepartmentId;
  name: string;
  shortName: string;
  badgeColor: string;
  accentHex: string;
  criterionTag: string;
  personalGreeting: (memberName: string) => string;
  rolePraise: string;
}

export interface ColorThemeMeta {
  id: ColorThemeId;
  label: string;
  criterion: string;
  hex: string;
  emissiveHex: string;
  glowRgba: string;
  pillClass: string;
}

export interface FortuneCard {
  criterion: string;
  title: string;
  prediction: string;
  luckyMetric: string;
  colorTheme: ColorThemeId;
}
