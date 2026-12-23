import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BlizzardTransition } from './components/BlizzardTransition';
import { ClubWelcomeLetter } from './components/ClubWelcomeLetter';
import { CreateWishModal } from './components/CreateWishModal';
import { CursorStardust } from './components/CursorStardust';
import { SealedEnvelope3D } from './components/SealedEnvelope3D';
import { ThreeChristmasScene } from './components/ThreeChristmasScene';
import { TreeHud } from './components/TreeHud';
import { parseDepartmentParam } from './data/clubData';
import { fireWishLaunchFireworks } from './lib/confettiEffects';
import { soundEngine } from './lib/soundEngine';
import {
  CreateWishPayload,
  createWish,
  fetchWishes,
  heartWish,
  isSupabaseConfigured,
  subscribeToWishes,
} from './lib/supabase';
import { DepartmentId, MemberProfile, WishItem } from './types';

type StageView = 'envelope' | 'letter' | 'tree';

function readInitialProfileFromUrl(): MemberProfile {
  if (typeof window === 'undefined') {
    return { name: '', department: 'doi-ngoai' };
  }
  const params = new URLSearchParams(window.location.search);
  const rawName = params.get('ten') || params.get('name') || '';
  const rawDept = params.get('ban') || params.get('dept');
  return {
    name: rawName.trim(),
    department: parseDepartmentParam(rawDept),
  };
}

export const App: React.FC = () => {
  const initialProfile = useMemo(() => readInitialProfileFromUrl(), []);
  const [profile] = useState<MemberProfile>(initialProfile);
  const [stage, setStage] = useState<StageView>('envelope');
  const [hasEnteredOnce, setHasEnteredOnce] = useState(false);
  const [isBlizzardActive, setIsBlizzardActive] = useState(false);

  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [flyingWishId, setFlyingWishId] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmittingWish, setIsSubmittingWish] = useState(false);
  const [filterDepartment, setFilterDepartment] = useState<DepartmentId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [highQualityEffects, setHighQualityEffects] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const selectedWish = useMemo(
    () => wishes.find((w) => w.id === selectedWishId) || null,
    [wishes, selectedWishId]
  );

  // Load initial wishes & subscribe to Realtime updates
  useEffect(() => {
    let active = true;

    const syncFromServer = () => {
      fetchWishes()
        .then((list) => {
          if (!active) return;
          setWishes((prev) => {
            // Giữ trạng thái isNew của các điều ước vừa thêm, cập nhật số tim mới nhất
            const prevMap = new Map(prev.map((w) => [w.id, w]));
            const merged = list.map((w) => ({ ...w, isNew: prevMap.get(w.id)?.isNew }));
            const serverIds = new Set(list.map((w) => w.id));
            const pendingLocal = prev.filter((w) => !serverIds.has(w.id) && w.isNew);
            return [...merged, ...pendingLocal];
          });
        })
        .catch(() => {
          /* lỗi mạng tạm thời — sẽ thử lại ở lần đồng bộ sau */
        });
    };

    syncFromServer();
    // Đồng bộ định kỳ phòng khi kết nối Realtime bị rớt (Wi-Fi trường, 4G yếu...)
    const pollId = isSupabaseConfigured ? window.setInterval(syncFromServer, 15000) : undefined;
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncFromServer();
    };
    document.addEventListener('visibilitychange', onVisible);

    const unsubscribe = subscribeToWishes(
      (inserted) => {
        setWishes((prev) => {
          if (prev.some((w) => w.id === inserted.id)) return prev;
          return [...prev, inserted];
        });
      },
      (updated) => {
        setWishes((prev) =>
          prev.map((w) => (w.id === updated.id ? { ...w, ...updated } : w))
        );
      }
    );

    return () => {
      active = false;
      if (pollId) window.clearInterval(pollId);
      document.removeEventListener('visibilitychange', onVisible);
      unsubscribe();
    };
  }, []);

  // Keyboard Escape support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isCreateModalOpen) setIsCreateModalOpen(false);
        else if (stage === 'letter') handleEnterTree();
        else if (selectedWishId) setSelectedWishId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3600);
  };

  const handleEnterTree = () => {
    if (!hasEnteredOnce) {
      soundEngine.playBlizzardSweepSfx();
      void soundEngine.startHolidayMusic();
      setHasEnteredOnce(true);
      setIsBlizzardActive(true);
    } else {
      soundEngine.playBlizzardSweepSfx();
      setIsBlizzardActive(true);
    }
  };

  const handleBlizzardPeakCover = useCallback(() => {
    setStage('tree');
  }, []);

  const handleBlizzardComplete = useCallback(() => {
    setIsBlizzardActive(false);
  }, []);

  const handleCreateWish = async (payload: CreateWishPayload) => {
    setIsSubmittingWish(true);
    try {
      const created = await createWish(payload, wishes.length + 1);
      setWishes((prev) => {
        if (prev.some((w) => w.id === created.id)) return prev;
        return [...prev, created];
      });
      setIsCreateModalOpen(false);
      setFilterDepartment('all');
      setSearchQuery('');
      setFlyingWishId(created.id);
      soundEngine.playWishLaunchSfx();

      // Trigger fireworks right as ornament lands on the 3D tree branch
      window.setTimeout(() => {
        fireWishLaunchFireworks();
        setSelectedWishId(created.id);
        showToast(
          isSupabaseConfigured
            ? 'Lá thư điều ước của bạn đã được treo lên Cây thông 5SS!'
            : 'Đã treo (chế độ thử: chỉ lưu trên máy này)'
        );
      }, 900);
    } catch {
      showToast('Chưa gửi được điều ước, kiểm tra mạng rồi thử lại nhé!');
    } finally {
      setIsSubmittingWish(false);
    }
  };

  const handleHeartWish = async (wishId: string) => {
    setWishes((prev) =>
      prev.map((w) => (w.id === wishId ? { ...w, hearts: (w.hearts || 0) + 1 } : w))
    );
    const serverCount = await heartWish(wishId);
    if (typeof serverCount === 'number') {
      setWishes((prev) =>
        prev.map((w) => (w.id === wishId ? { ...w, hearts: serverCount } : w))
      );
    }
  };

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#050817]">
      {/* Persistent 3D Nordic Christmas Tree, Chiikawa Friends, Aurora Sky & Village Background */}
      <ThreeChristmasScene
        wishes={wishes}
        selectedWishId={selectedWishId}
        flyingWishId={flyingWishId}
        filterDepartment={filterDepartment}
        searchQuery={searchQuery}
        highQualityEffects={highQualityEffects}
        interactive={stage === 'tree' && !isCreateModalOpen && !selectedWishId}
        onSelectWish={(w) => setSelectedWishId(w.id)}
        onClickSignboard={() => setIsCreateModalOpen(true)}
      />

      {/* Rainbow Stardust Mouse Cursor Trail */}
      <CursorStardust enabled={highQualityEffects} />

      {/* Act 1: Interactive 3D Sealed Vintage Christmas Envelope */}
      {stage === 'envelope' && (
        <SealedEnvelope3D onOpened={() => setStage('letter')} />
      )}

      {/* Act 2: Special Collector's Edition Club Christmas Letter Popup */}
      {stage === 'letter' && (
        <ClubWelcomeLetter
          recipientName={profile.name}
          isFirstVisit={!hasEnteredOnce}
          onEnterTree={handleEnterTree}
        />
      )}

      {/* Full-Screen Horizontal Blizzard Sweep Transition after opening the Club Letter */}
      <BlizzardTransition
        active={isBlizzardActive}
        onPeakCover={handleBlizzardPeakCover}
        onComplete={handleBlizzardComplete}
      />

      {/* Interactive 3D Wishing Tree Floating Dock & Bauble Christmas Letter Reader */}
      {stage === 'tree' && (
        <TreeHud
          wishes={wishes}
          selectedWish={selectedWish}
          filterDepartment={filterDepartment}
          searchQuery={searchQuery}
          highQualityEffects={highQualityEffects}
          onChangeFilter={setFilterDepartment}
          onChangeSearch={setSearchQuery}
          onToggleEffects={() => setHighQualityEffects((v) => !v)}
          onOpenGreetingCard={() => setStage('letter')}
          onOpenCreateWish={() => setIsCreateModalOpen(true)}
          onSelectWish={(w) => setSelectedWishId(w ? w.id : null)}
          onHeartWish={handleHeartWish}
        />
      )}

      {/* Minimal Christmas Letter Wish Composer */}
      {isCreateModalOpen && (
        <CreateWishModal
          profile={profile}
          isSubmitting={isSubmittingWish}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmitWish={handleCreateWish}
        />
      )}

      {/* Spatial Toast Notification (aligned above bottom dock) */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full iphone-xmas-glass-dock text-[12.5px] font-medium text-amber-50 flex items-center gap-2 whitespace-nowrap popover-from-dock"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </main>
  );
};

export default App;
