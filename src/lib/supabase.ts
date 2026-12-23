import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ColorThemeId, DepartmentId, OrnamentType, WishItem } from '../types';
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from './supabaseConfig';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || PUBLIC_SUPABASE_URL.trim();
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || PUBLIC_SUPABASE_ANON_KEY.trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('your-project-id')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: { params: { eventsPerSecond: 10 } },
    })
  : null;

if (!isSupabaseConfigured && typeof console !== 'undefined') {
  console.warn(
    '[5SS Noel] Chưa cấu hình Supabase — điều ước chỉ lưu trên máy này. Điền VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY để cả CLB thấy điều ước của nhau.'
  );
}

const LOCAL_STORAGE_KEY = '5ss_cosmic_noel_wishes_v1';
const BROADCAST_CHANNEL_NAME = '5ss_cosmic_noel_sync';

const isDemoWish = (w: WishItem) => typeof w?.id === 'string' && w.id.startsWith('demo-');

function loadLocalWishes(): WishItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WishItem[];
    if (!Array.isArray(parsed)) return [];
    // Dọn sạch 12 điều ước mẫu cũ còn sót trên máy người dùng từ các phiên bản trước
    const cleaned = parsed.filter((w) => !isDemoWish(w));
    if (cleaned.length !== parsed.length) {
      saveLocalWishes(cleaned);
    }
    return cleaned;
  } catch {
    return [];
  }
}

function saveLocalWishes(list: WishItem[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchWishes(): Promise<WishItem[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('wishes')
      .select('*')
      .order('slot_index', { ascending: true })
      .limit(500);

    if (error) {
      console.error('[5SS Noel] Không tải được điều ước từ server:', error.message);
      throw error;
    }
    return (data as WishItem[]) || [];
  }
  return loadLocalWishes();
}

export interface CreateWishPayload {
  author_name: string;
  department: DepartmentId;
  is_anonymous: boolean;
  message: string;
  ornament_type: OrnamentType;
  color_theme: ColorThemeId;
}

export async function createWish(payload: CreateWishPayload, nextSlotHint: number): Promise<WishItem> {
  const cleanPayload = {
    author_name: payload.is_anonymous ? 'Ngôi sao ẩn danh' : payload.author_name.trim() || 'Thành viên 5SS',
    department: payload.department,
    is_anonymous: payload.is_anonymous,
    message: payload.message.trim(),
    ornament_type: payload.ornament_type,
    color_theme: payload.color_theme,
  };

  if (supabase) {
    const { data, error } = await supabase
      .from('wishes')
      .insert([cleanPayload])
      .select('*')
      .single();

    // Không âm thầm lưu vào máy riêng nữa — báo lỗi để người dùng biết điều ước chưa được treo cho cả CLB
    if (error || !data) {
      console.error('[5SS Noel] Treo điều ước thất bại:', error?.message);
      throw new Error(error?.message || 'Không gửi được điều ước lên máy chủ.');
    }
    return { ...(data as WishItem), isNew: true };
  }

  const current = loadLocalWishes();
  const maxSlot = current.reduce((m, item) => Math.max(m, item.slot_index || 0), 0);
  const created: WishItem = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ...cleanPayload,
    slot_index: Math.max(maxSlot + 1, nextSlotHint),
    hearts: 0,
    created_at: new Date().toISOString(),
    isNew: true,
  };
  saveLocalWishes([...current, created]);

  if (typeof BroadcastChannel !== 'undefined') {
    const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    bc.postMessage({ type: 'INSERT', wish: created });
    bc.close();
  }

  return created;
}

export async function heartWish(wishId: string): Promise<number | null> {
  if (supabase && !wishId.startsWith('local-')) {
    const { data, error } = await supabase.rpc('increment_wish_hearts', { wish_id: wishId });
    if (!error && typeof data === 'number') {
      return data;
    }
    return null;
  }

  const current = loadLocalWishes();
  let nextCount: number | null = null;
  const updated = current.map((w) => {
    if (w.id === wishId) {
      nextCount = (w.hearts || 0) + 1;
      return { ...w, hearts: nextCount };
    }
    return w;
  });
  saveLocalWishes(updated);

  if (nextCount !== null && typeof BroadcastChannel !== 'undefined') {
    const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    bc.postMessage({ type: 'HEART', wishId, hearts: nextCount });
    bc.close();
  }
  return nextCount;
}

export function subscribeToWishes(
  onInsert: (wish: WishItem) => void,
  onUpdate: (wish: Partial<WishItem> & { id: string }) => void
): () => void {
  const cleanups: Array<() => void> = [];

  if (supabase) {
    const channel = supabase
      .channel('public:wishes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'wishes' }, (payload) => {
        if (payload.new) {
          onInsert({ ...(payload.new as WishItem), isNew: true });
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'wishes' }, (payload) => {
        if (payload.new && (payload.new as WishItem).id) {
          onUpdate(payload.new as WishItem);
        }
      })
      .subscribe();

    cleanups.push(() => {
      supabase.removeChannel(channel);
    });
  }

  if (typeof BroadcastChannel !== 'undefined') {
    const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    bc.onmessage = (ev) => {
      const msg = ev.data;
      if (msg?.type === 'INSERT' && msg.wish) {
        onInsert({ ...(msg.wish as WishItem), isNew: true });
      } else if (msg?.type === 'HEART' && msg.wishId) {
        onUpdate({ id: msg.wishId, hearts: msg.hearts });
      }
    };
    cleanups.push(() => bc.close());
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
