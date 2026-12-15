import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { LogOut } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import {
  BackgroundMusicControl,
  MusicAutoplayFallback,
  useBackgroundMusic,
} from './components/BackgroundMusicControl';
import { EnvelopeOpening } from './components/EnvelopeOpening';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FinalQuestion } from './components/FinalQuestion';
import { NotReadyResponseFlow, YesResponseFlow } from './components/ResponseFlows';
import { SecretLoginGate } from './components/SecretLoginGate';
import { StoryChapters } from './components/StoryChapters';
import { auth } from './firebase';
import type {
  AccessSession,
  NotReadyDraft,
  StoryStageId,
  SubmittedReceipt,
  YesDraft,
} from './types/story';

const STORAGE_KEY = 'aca_al_story_state_v2';

const STORY_ORDER: StoryStageId[] = [
  'opening',
  'ch1',
  'ch2',
  'ch3',
  'ch4',
  'ch5',
  'ch6',
  'ch7',
  'ch8',
  'ch9',
  'ch10',
  'ch11',
  'ch12',
  'ch13',
  'ch14',
  'ch15',
  'ch16',
  'final',
];

const CHAPTER_LABELS: Record<StoryStageId, string> = {
  opening: 'Pembuka',
  ch1: 'Chapter 01 dari 16',
  ch2: 'Chapter 02 dari 16',
  ch3: 'Chapter 03 dari 16',
  ch4: 'Chapter 04 dari 16',
  ch5: 'Chapter 05 dari 16',
  ch6: 'Chapter 06 dari 16',
  ch7: 'Chapter 07 dari 16',
  ch8: 'Chapter 08 dari 16',
  ch9: 'Chapter 09 dari 16',
  ch10: 'Chapter 10 dari 16',
  ch11: 'Chapter 11 dari 16',
  ch12: 'Chapter 12 dari 16',
  ch13: 'Chapter 13 dari 16',
  ch14: 'Chapter 14 dari 16',
  ch15: 'Chapter 15 dari 16',
  ch16: 'Chapter 16 dari 16',
  final: 'Halaman Terakhir',
  'yes-flow': 'Jawaban Kamu',
  'not-ready-flow': 'Jawaban Kamu',
};

interface PersistedState {
  stage: StoryStageId;
  highestIndex: number;
  abunReply: string;
  yesDraft: YesDraft;
  notReadyDraft: NotReadyDraft;
  submittedReceipt: SubmittedReceipt | null;
}

const DEFAULT_PERSISTED: PersistedState = {
  stage: 'opening',
  highestIndex: 0,
  abunReply: '',
  yesDraft: { wishlist: '', firstActivity: '', personalMessage: '' },
  notReadyDraft: { notReadyResponse: '', personalMessage: '' },
  submittedReceipt: null,
};

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      stage: parsed.stage && parsed.stage in CHAPTER_LABELS ? parsed.stage : 'opening',
      highestIndex:
        typeof parsed.highestIndex === 'number'
          ? Math.min(Math.max(parsed.highestIndex, 0), STORY_ORDER.length - 1)
          : 0,
      abunReply: typeof parsed.abunReply === 'string' ? parsed.abunReply : '',
      yesDraft: {
        wishlist: parsed.yesDraft?.wishlist ?? '',
        firstActivity: parsed.yesDraft?.firstActivity ?? '',
        personalMessage: parsed.yesDraft?.personalMessage ?? '',
      },
      notReadyDraft: {
        notReadyResponse: parsed.notReadyDraft?.notReadyResponse ?? '',
        personalMessage: parsed.notReadyDraft?.personalMessage ?? '',
      },
      submittedReceipt: parsed.submittedReceipt ?? null,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

function AppContent() {
  // Sesi autentikasi hanya disimpan di memori React (bukan localStorage/sessionStorage).
  const [accessSession, setAccessSession] = useState<AccessSession | null>(null);
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersistedState());
  const { controller: musicController, playerHostWrapperRef } = useBackgroundMusic();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Abaikan error kuota storage dengan aman
    }
  }, [persisted]);

  const clearClientSession = useCallback(() => {
    musicController.resetForLogout();
    setAccessSession(null);
    setPersisted((prev) => ({
      ...prev,
      stage: 'opening',
    }));
    if (window.location.hash || window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
  }, [musicController]);

  const handleLogout = useCallback(async () => {
    const currentToken = accessSession?.token;
    clearClientSession();

    if (currentToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        });
      } catch {
        // Tetap lanjutkan logout lokal meskipun jaringan terputus
      }
    }

    if (auth.currentUser) {
      try {
        await signOut(auth);
      } catch {
        // Abaikan error signOut
      }
    }
  }, [accessSession, clearClientSession]);

  // Verifikasi ulang masa berlaku sesi & cegah pembukaan ulang lewat tombol Back browser
  useEffect(() => {
    if (!accessSession) {
      if (window.location.hash) {
        window.history.replaceState(null, '', '/');
      }
      return;
    }

    let cancelled = false;
    const verifyServerSession = async () => {
      if (Date.now() >= accessSession.expiresAt) {
        if (!cancelled) clearClientSession();
        return;
      }
      try {
        const res = await fetch('/api/auth/session', {
          headers: {
            Authorization: `Bearer ${accessSession.token}`,
          },
        });
        if (!res.ok && !cancelled) {
          clearClientSession();
        }
      } catch {
        // Jangan logout paksa hanya karena gangguan jaringan sesaat; cek ulang di siklus berikutnya
      }
    };

    const onPopState = () => {
      if (window.location.hash) {
        window.history.replaceState(null, '', '/');
      }
      void verifyServerSession();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void verifyServerSession();
      }
    };

    const intervalId = window.setInterval(() => {
      void verifyServerSession();
    }, 60_000);

    window.addEventListener('popstate', onPopState);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [accessSession, clearClientSession]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [persisted.stage, accessSession]);

  const handleAuthenticated = (nextSession: AccessSession) => {
    if (window.location.hash) {
      window.history.replaceState(null, '', '/');
    }
    setAccessSession(nextSession);
    if (nextSession.role === 'aca') {
      setPersisted((prev) => ({
        ...prev,
        stage: prev.stage in CHAPTER_LABELS ? prev.stage : 'opening',
      }));
    }
  };

  const navigateToStage = (nextStage: StoryStageId) => {
    const orderIdx = STORY_ORDER.indexOf(nextStage);
    setPersisted((prev) => ({
      ...prev,
      stage: nextStage,
      highestIndex: orderIdx >= 0 ? Math.max(prev.highestIndex, orderIdx) : prev.highestIndex,
    }));
  };

  const handleNext = () => {
    const idx = STORY_ORDER.indexOf(persisted.stage);
    if (idx >= 0 && idx < STORY_ORDER.length - 1) {
      navigateToStage(STORY_ORDER[idx + 1]);
    }
  };

  const handlePrev = () => {
    const idx = STORY_ORDER.indexOf(persisted.stage);
    if (idx > 0) {
      navigateToStage(STORY_ORDER[idx - 1]);
    }
  };

  const isAuthenticated = accessSession !== null;
  const isAlSession = accessSession?.role === 'al';
  const isAcaSession = accessSession?.role === 'aca';

  const currentOrderIndex = STORY_ORDER.indexOf(persisted.stage);
  const progressPercent =
    persisted.stage === 'yes-flow' || persisted.stage === 'not-ready-flow'
      ? 100
      : currentOrderIndex <= 0
        ? 0
        : Math.round((currentOrderIndex / (STORY_ORDER.length - 1)) * 100);

  const backdropIntensity = !isAcaSession
    ? 'calm'
    : persisted.stage === 'final' || persisted.stage === 'yes-flow'
      ? 'finale'
      : persisted.stage === 'ch14' || persisted.stage === 'ch15' || persisted.stage === 'ch16'
        ? 'emotional'
        : 'calm';

  return (
    <div className="relative min-h-screen bg-[#10182C] text-[#FFF9FC] flex flex-col">
      <AmbientBackdrop intensity={backdropIntensity} />

      {!isAuthenticated ? (
        <main className="flex-1 flex flex-col">
          <SecretLoginGate
            onAuthenticated={handleAuthenticated}
            onStartStoryMusic={musicController.startAutoplayAfterLogin}
          />
        </main>
      ) : isAlSession ? (
        <main className="flex-1 flex flex-col">
          <AdminDashboard
            user={user}
            authReady={authReady}
            onLogout={() => void handleLogout()}
          />
        </main>
      ) : (
        <>
          {/* Header ringkas untuk sesi cerita Aca */}
          <header className="sticky top-0 z-40 h-14 sm:h-16 bg-[#10182C]/85 backdrop-blur-md border-b border-[#C9BCE8]/15">
            <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
              {/* Zona 1: Judul */}
              <button
                type="button"
                onClick={() => navigateToStage('opening')}
                className="font-serif text-base sm:text-xl font-semibold tracking-tight text-[#FFF9FC] hover:text-[#F2B8CF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cerita Kecil Tentang Kita
              </button>

              {/* Zona 2: Indikator progres */}
              <div className="hidden md:flex items-center gap-4 min-w-0">
                <span className="text-xs text-[#C9BCE8] tabular-nums whitespace-nowrap">
                  {CHAPTER_LABELS[persisted.stage]}
                </span>
                <div className="w-32 h-1 rounded-full bg-[#1B2742] overflow-hidden">
                  <div
                    style={{ width: `${progressPercent}%` }}
                    className="h-full bg-gradient-to-r from-[#C9BCE8] to-[#F2B8CF] transition-all duration-500"
                  />
                </div>
              </div>

              {/* Zona 3: Kontrol musik & tombol keluar */}
              <div className="flex items-center gap-2 shrink-0">
                <BackgroundMusicControl controller={musicController} />

                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label="Keluar dari sesi cerita"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] px-2.5 sm:px-3 rounded-xl bg-[#1B2742]/75 border border-[#C9BCE8]/20 text-xs text-[#C9BCE8] hover:text-[#FFF9FC] hover:border-[#F2B8CF]/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </div>
            </div>

            {/* Bar progres tipis untuk mobile */}
            <div className="md:hidden h-0.5 w-full bg-[#1B2742]">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-gradient-to-r from-[#C9BCE8] to-[#F2B8CF] transition-all duration-500"
              />
            </div>
          </header>

          {/* Indikator chapter untuk tampilan mobile */}
          {persisted.stage !== 'opening' && (
            <div className="md:hidden relative z-20 max-w-6xl mx-auto w-full px-4 sm:px-6 pt-3">
              <span className="text-xs text-[#C9BCE8] tabular-nums">
                {CHAPTER_LABELS[persisted.stage]}
              </span>
            </div>
          )}

          {/* Konten Utama Cerita Aca */}
          <main className="flex-1 flex flex-col">
            <AnimatePresence mode="wait">
              {persisted.stage === 'opening' ? (
                <motion.div
                  key="opening"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <EnvelopeOpening
                    onStartReading={musicController.startOnReadingBegin}
                    onOpenComplete={() => navigateToStage('ch1')}
                  />
                </motion.div>
              ) : persisted.stage === 'final' ? (
                <motion.div
                  key="final"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <FinalQuestion
                    onChooseYes={() => navigateToStage('yes-flow')}
                    onChooseNotReady={() => navigateToStage('not-ready-flow')}
                    onBack={() => navigateToStage('ch16')}
                  />
                </motion.div>
              ) : persisted.stage === 'yes-flow' ? (
                <motion.div
                  key="yes-flow"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <YesResponseFlow
                    abunReply={persisted.abunReply}
                    draft={persisted.yesDraft}
                    onChangeDraft={(yesDraft) => setPersisted((prev) => ({ ...prev, yesDraft }))}
                    submittedReceipt={persisted.submittedReceipt}
                    onSubmitted={(submittedReceipt) =>
                      setPersisted((prev) => ({ ...prev, submittedReceipt }))
                    }
                    onBack={() => navigateToStage('final')}
                  />
                </motion.div>
              ) : persisted.stage === 'not-ready-flow' ? (
                <motion.div
                  key="not-ready-flow"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <NotReadyResponseFlow
                    abunReply={persisted.abunReply}
                    draft={persisted.notReadyDraft}
                    onChangeDraft={(notReadyDraft) =>
                      setPersisted((prev) => ({ ...prev, notReadyDraft }))
                    }
                    submittedReceipt={persisted.submittedReceipt}
                    onSubmitted={(submittedReceipt) =>
                      setPersisted((prev) => ({ ...prev, submittedReceipt }))
                    }
                    onBack={() => navigateToStage('final')}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={persisted.stage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <StoryChapters
                    chapterId={persisted.stage}
                    abunReply={persisted.abunReply}
                    onSaveAbunReply={(abunReply) =>
                      setPersisted((prev) => ({ ...prev, abunReply }))
                    }
                    onNext={handleNext}
                    onPrev={handlePrev}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Footer sederhana tanpa tautan dashboard rahasia */}
          <footer className="relative z-10 border-t border-[#C9BCE8]/10 py-5 px-4 sm:px-6">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#C9BCE8]/65">
              <span>Dari Al, untuk Aca</span>
              <span>A Little Story About Us</span>
            </div>
          </footer>

          {/* Fallback tombol Putar Musik jika browser menahan autoplay */}
          <MusicAutoplayFallback controller={musicController} />
        </>
      )}

      {/* Host pemutar YouTube persisten agar siap saat PIN Aca dikonfirmasi & terus berjalan saat pindah chapter */}
      <div
        ref={playerHostWrapperRef}
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 w-px h-px opacity-0 pointer-events-none overflow-hidden"
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
