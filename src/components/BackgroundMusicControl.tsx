import { AnimatePresence, motion } from 'motion/react';
import { Music, Pause, Play, RefreshCw, Volume2, VolumeX, X } from 'lucide-react';
import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';

// Official YouTube Art Tracks for "Lebih Dari Sekedar Cantik" — Kahitna (Kahitna - Topic)
const PRIMARY_YOUTUBE_VIDEO_ID = '6gWppgdwCSY';
const FALLBACK_YOUTUBE_VIDEO_ID = '_ddpyGl71ps';
const MUSIC_PREFS_STORAGE_KEY = 'aca_al_music_prefs_v1';

const ROMANTIC_PLAYLIST = [
  { title: 'Lebih Dari Sekedar Cantik', artist: 'Kahitna', videoId: 'oIFZ5KlOTG0' },
  { title: 'Dan', artist: 'Sheila On 7', videoId: 'dGcGbF4ex5o' },
  { title: 'Anugerah Terindah Yang Pernah Kumiliki', artist: 'Sheila On 7', videoId: 'wUiOtiJ09-o' },
  { title: 'Cantik', artist: 'Kahitna', videoId: 'MAu23hR2z_k' },
  { title: 'Andai Dia Tahu', artist: 'Kahitna', videoId: 'KZnHy5ytdQ0' },
  { title: 'Die For You', artist: 'The Weeknd', videoId: 'uPD0QOGTmMI' },
  { title: 'Out Of Time', artist: 'The Weeknd', videoId: '2fDzCWNS3ig' },
  { title: 'Sesuatu Yang Indah', artist: 'Padi', videoId: '-qpS3vC41_A' },
  { title: 'Akad', artist: 'Payung Teduh', videoId: 'viW0M5R2BLo' },
];

interface MusicPrefs {
  status: 'unset' | 'playing' | 'paused';
  volume: number;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (videoId: string) => void;
  destroy: () => void;
}

interface YTPlayerOptions {
  height?: string | number;
  width?: string | number;
  videoId: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: (event: { target: YTPlayerInstance }) => void;
    onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
    onAutoplayBlocked?: () => void;
    onError?: () => void;
  };
}

interface YTNamespace {
  Player: new (element: HTMLElement | string, options: YTPlayerOptions) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function loadMusicPrefs(): MusicPrefs {
  try {
    const raw = window.sessionStorage.getItem(MUSIC_PREFS_STORAGE_KEY);
    if (!raw) return { status: 'unset', volume: 45 };
    const parsed = JSON.parse(raw) as Partial<MusicPrefs>;
    const volume =
      typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
        ? Math.min(100, Math.max(0, Math.round(parsed.volume)))
        : 45;
    const status =
      parsed.status === 'playing' || parsed.status === 'paused' ? parsed.status : 'unset';
    return { status, volume };
  } catch {
    return { status: 'unset', volume: 45 };
  }
}

function saveMusicPrefs(prefs: MusicPrefs): void {
  try {
    window.sessionStorage.setItem(MUSIC_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Abaikan error storage dengan aman
  }
}

export interface BackgroundMusicController {
  isPlaying: boolean;
  isBuffering: boolean;
  autoplayBlocked: boolean;
  volume: number;
  errorMessage: string | null;
  status: 'unset' | 'playing' | 'paused';
  play: () => void;
  pause: () => void;
  toggle: () => void;
  setVolume: (nextVolume: number) => void;
  selectTrack: (index: number) => void;
  currentTrackIndex: number;
  retry: () => void;
  dismissError: () => void;
  dismissAutoplayBlocked: () => void;
  startAutoplayAfterLogin: () => void;
  startOnReadingBegin: () => void;
  resetForLogout: () => void;
}

export function useBackgroundMusic(): {
  controller: BackgroundMusicController;
  playerHostWrapperRef: RefObject<HTMLDivElement | null>;
} {
  const initialPrefs = useRef<MusicPrefs>(loadMusicPrefs());
  const [status, setStatus] = useState<'unset' | 'playing' | 'paused'>(initialPrefs.current.status);
  const [volume, setVolumeState] = useState<number>(initialPrefs.current.volume);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const playerHostWrapperRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const currentTrackIndexRef = useRef(0);
  const isReadyRef = useRef(false);
  const wantPlayRef = useRef(false);
  const isPlayingRef = useRef(false);
  const loginAutoplayAttemptRef = useRef(false);
  const volumeRef = useRef(volume);
  const usedFallbackRef = useRef(false);
  const loadTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    volumeRef.current = volume;
    saveMusicPrefs({ status, volume });
  }, [status, volume]);

  const clearLoadTimeout = useCallback(() => {
    if (loadTimeoutRef.current !== null) {
      window.clearTimeout(loadTimeoutRef.current);
      loadTimeoutRef.current = null;
    }
  }, []);

  const applyVolumeToPlayer = useCallback((player: YTPlayerInstance, nextVol: number) => {
    try {
      if (nextVol <= 0) {
        player.setVolume(0);
        player.mute();
      } else {
        player.unMute();
        player.setVolume(nextVol);
      }
    } catch {
      // Abaikan jika player belum siap sepenuhnya
    }
  }, []);

  const initPlayer = useCallback(() => {
    const wrapper = playerHostWrapperRef.current;
    const YT = window.YT;
    if (!wrapper || !YT || !YT.Player) return;

    if (playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch {
        // Abaikan error destroy
      }
      playerRef.current = null;
    }

    isReadyRef.current = false;
    usedFallbackRef.current = false;
    wrapper.innerHTML = '';
    const mountEl = document.createElement('div');
    wrapper.appendChild(mountEl);

    playerRef.current = new YT.Player(mountEl, {
      width: '200',
      height: '200',
      videoId: PRIMARY_YOUTUBE_VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
      },
      events: {
        onReady: (event) => {
          isReadyRef.current = true;
          clearLoadTimeout();
          applyVolumeToPlayer(event.target, volumeRef.current);
          if (wantPlayRef.current) {
            try {
              event.target.playVideo();
            } catch {
              setIsBuffering(false);
              setIsPlaying(false);
              if (loginAutoplayAttemptRef.current) {
                loginAutoplayAttemptRef.current = false;
                wantPlayRef.current = false;
                setStatus('unset');
                setAutoplayBlocked(true);
              } else {
                setErrorMessage(
                  'Musik latar belum bisa diputar otomatis. Coba tekan tombol Putar di header ya.',
                );
              }
            }
          }
        },
        onStateChange: (event) => {
          const state = event.data;
          // 1 = PLAYING, 2 = PAUSED, 3 = BUFFERING, 0 = ENDED
          if (state === 1) {
            clearLoadTimeout();
            loginAutoplayAttemptRef.current = false;
            setAutoplayBlocked(false);
            setErrorMessage(null);
            setIsBuffering(false);
            isPlayingRef.current = true;
            setIsPlaying(true);
            applyVolumeToPlayer(event.target, volumeRef.current);
          } else if (state === 3) {
            setIsBuffering(true);
          } else if (state === 2) {
            setIsBuffering(false);
            isPlayingRef.current = false;
            setIsPlaying(false);
            if (loginAutoplayAttemptRef.current) {
              clearLoadTimeout();
              loginAutoplayAttemptRef.current = false;
              wantPlayRef.current = false;
              setStatus('unset');
              setAutoplayBlocked(true);
            }
          } else if (state === 0) {
            if (wantPlayRef.current) {
              try {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } catch {
                isPlayingRef.current = false;
                setIsPlaying(false);
              }
            } else {
              isPlayingRef.current = false;
              setIsPlaying(false);
            }
          }
        },
        onAutoplayBlocked: () => {
          clearLoadTimeout();
          wantPlayRef.current = false;
          loginAutoplayAttemptRef.current = false;
          setIsBuffering(false);
          isPlayingRef.current = false;
          setIsPlaying(false);
          setStatus('unset');
          setAutoplayBlocked(true);
        },
        onError: () => {
          if (!usedFallbackRef.current && playerRef.current) {
            usedFallbackRef.current = true;
            try {
              playerRef.current.loadVideoById(FALLBACK_YOUTUBE_VIDEO_ID);
              if (!wantPlayRef.current) {
                playerRef.current.pauseVideo();
              }
              return;
            } catch {
              // Lanjut ke pesan error wajar di bawah
            }
          }
          clearLoadTimeout();
          loginAutoplayAttemptRef.current = false;
          setIsBuffering(false);
          setIsPlaying(false);
          wantPlayRef.current = false;
          setErrorMessage(
            'Musik latar belum bisa dimuat saat ini. Kamu tetap bisa membaca cerita dengan nyaman.',
          );
        },
      },
    });
  }, [applyVolumeToPlayer, clearLoadTimeout]);

  useEffect(() => {
    let cancelled = false;

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        if (!cancelled) {
          initPlayer();
        }
      };

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => {
          if (!cancelled) {
            clearLoadTimeout();
            setIsBuffering(false);
            setIsPlaying(false);
            if (wantPlayRef.current) {
              setErrorMessage(
                'Pemutar YouTube tidak dapat terhubung saat ini. Cerita tetap bisa dibaca seperti biasa.',
              );
            }
          }
        };
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      clearLoadTimeout();
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Abaikan error saat cleanup
        }
        playerRef.current = null;
      }
      if (playerHostWrapperRef.current) {
        playerHostWrapperRef.current.innerHTML = '';
      }
    };
  }, [initPlayer, clearLoadTimeout, retryToken]);

  const schedulePlaybackTimeout = useCallback(
    (isAutoplayFromLogin = false) => {
      clearLoadTimeout();
      loadTimeoutRef.current = window.setTimeout(
        () => {
          if (wantPlayRef.current && !isPlayingRef.current) {
            wantPlayRef.current = false;
            loginAutoplayAttemptRef.current = false;
            setIsBuffering(false);
            setIsPlaying(false);
            if (isAutoplayFromLogin) {
              setStatus('unset');
              setAutoplayBlocked(true);
            } else {
              setErrorMessage(
                'Musik latar belum bisa dimuat saat ini. Cerita tetap bisa dibaca dengan nyaman.',
              );
            }
          }
        },
        isAutoplayFromLogin ? 3200 : 9000,
      );
    },
    [clearLoadTimeout],
  );

  const play = useCallback(() => {
    loginAutoplayAttemptRef.current = false;
    wantPlayRef.current = true;
    setAutoplayBlocked(false);
    setErrorMessage(null);
    setStatus('playing');
    setIsBuffering(true);
    schedulePlaybackTimeout(false);

    if (playerRef.current && isReadyRef.current) {
      try {
        applyVolumeToPlayer(playerRef.current, volumeRef.current);
        playerRef.current.playVideo();
      } catch {
        clearLoadTimeout();
        wantPlayRef.current = false;
        setIsBuffering(false);
        isPlayingRef.current = false;
        setIsPlaying(false);
        setErrorMessage(
          'Musik latar belum bisa diputar. Coba tekan tombol Putar sekali lagi ya.',
        );
      }
    }
  }, [applyVolumeToPlayer, clearLoadTimeout, schedulePlaybackTimeout]);

  const pause = useCallback(() => {
    loginAutoplayAttemptRef.current = false;
    wantPlayRef.current = false;
    clearLoadTimeout();
    setAutoplayBlocked(false);
    setStatus('paused');
    setIsBuffering(false);
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (playerRef.current && isReadyRef.current) {
      try {
        playerRef.current.pauseVideo();
      } catch {
        // Abaikan error pause
      }
    }
  }, [clearLoadTimeout]);

  const toggle = useCallback(() => {
    if (isPlaying || wantPlayRef.current) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const setVolume = useCallback(
    (nextVolume: number) => {
      const clamped = Math.min(100, Math.max(0, Math.round(nextVolume)));
      setVolumeState(clamped);
      if (playerRef.current && isReadyRef.current) {
        applyVolumeToPlayer(playerRef.current, clamped);
      }
    },
    [applyVolumeToPlayer],
  );

  const selectTrack = useCallback(
    (index: number) => {
      const track = ROMANTIC_PLAYLIST[index];
      if (!track) return;

      setCurrentTrackIndex(index);
      usedFallbackRef.current = false;
      setErrorMessage(null);
      setAutoplayBlocked(false);
      wantPlayRef.current = true;
      setStatus('playing');
      setIsBuffering(true);

      schedulePlaybackTimeout(false);

      if (playerRef.current && isReadyRef.current) {
        try {
          applyVolumeToPlayer(playerRef.current, volumeRef.current);
          playerRef.current.loadVideoById(track.videoId);
        } catch {
          setIsBuffering(false);
          setErrorMessage('Lagu belum bisa dimuat. Coba pilih lagi ya.');
        }
      }
    },
    [applyVolumeToPlayer, schedulePlaybackTimeout],
  );

  const retry = useCallback(() => {
    loginAutoplayAttemptRef.current = false;
    setAutoplayBlocked(false);
    setErrorMessage(null);
    wantPlayRef.current = true;
    setStatus('playing');
    setIsBuffering(true);
    setRetryToken((prev) => prev + 1);
    schedulePlaybackTimeout(false);
  }, [schedulePlaybackTimeout]);

  const dismissError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const dismissAutoplayBlocked = useCallback(() => {
    setAutoplayBlocked(false);
  }, []);

  const startAutoplayAfterLogin = useCallback(() => {
    if (isPlayingRef.current) return;
    loginAutoplayAttemptRef.current = true;
    wantPlayRef.current = true;
    setAutoplayBlocked(false);
    setErrorMessage(null);
    setStatus('playing');
    setIsBuffering(true);
    schedulePlaybackTimeout(true);

    if (playerRef.current && isReadyRef.current) {
      try {
        applyVolumeToPlayer(playerRef.current, volumeRef.current);
        playerRef.current.playVideo();
      } catch {
        clearLoadTimeout();
        loginAutoplayAttemptRef.current = false;
        wantPlayRef.current = false;
        setIsBuffering(false);
        setStatus('unset');
        setAutoplayBlocked(true);
      }
    }
  }, [applyVolumeToPlayer, clearLoadTimeout, schedulePlaybackTimeout]);

  const startOnReadingBegin = useCallback(() => {
    if (status !== 'paused' && !isPlayingRef.current && !wantPlayRef.current) {
      play();
    }
  }, [status, play]);

  const resetForLogout = useCallback(() => {
    loginAutoplayAttemptRef.current = false;
    wantPlayRef.current = false;
    clearLoadTimeout();
    setAutoplayBlocked(false);
    setErrorMessage(null);
    setStatus('unset');
    setIsBuffering(false);
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (playerRef.current && isReadyRef.current) {
      try {
        playerRef.current.pauseVideo();
      } catch {
        // Abaikan error pause
      }
    }
  }, [clearLoadTimeout]);

  return {
    controller: {
      isPlaying,
      isBuffering,
      autoplayBlocked,
      volume,
      errorMessage,
      status,
      play,
      pause,
      toggle,
      setVolume,
      selectTrack,
      currentTrackIndex,
      retry,
      dismissError,
      dismissAutoplayBlocked,
      startAutoplayAfterLogin,
      startOnReadingBegin,
      resetForLogout,
    },
    playerHostWrapperRef,
  };
}

interface BackgroundMusicControlProps {
  controller: BackgroundMusicController;
}

export function BackgroundMusicControl({ controller }: BackgroundMusicControlProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [lastNonZeroVolume, setLastNonZeroVolume] = useState(() =>
    controller.volume > 0 ? controller.volume : 45,
  );
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (controller.volume > 0) {
      setLastNonZeroVolume(controller.volume);
    }
  }, [controller.volume]);

  useEffect(() => {
    if (!popoverOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [popoverOpen]);

  const handleMuteToggle = () => {
    if (controller.volume === 0) {
      controller.setVolume(lastNonZeroVolume);
    } else {
      controller.setVolume(0);
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center">
      {/* Kontrol ringkas & elegan di header */}
      <div
        className={`inline-flex items-center rounded-xl border transition-colors overflow-hidden ${controller.isPlaying
          ? 'bg-[#F2B8CF]/15 border-[#F2B8CF]/45 text-[#F2B8CF]'
          : 'bg-[#1B2742]/75 border-[#C9BCE8]/20 text-[#C9BCE8]'
          }`}
      >
        <button
          type="button"
          onClick={controller.toggle}
          aria-label={
            controller.isPlaying
              ? 'Jeda musik latar Kahitna - Lebih Dari Sekedar Cantik'
              : 'Putar musik latar Kahitna - Lebih Dari Sekedar Cantik'
          }
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 text-xs font-medium hover:text-[#FFF9FC] transition-colors cursor-pointer whitespace-nowrap"
        >
          {controller.isPlaying ? (
            <EqualizerBars />
          ) : (
            <Music className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="hidden sm:inline">
            {controller.isPlaying
              ? 'Jeda'
              : controller.isBuffering
                ? 'Memuat...'
                : 'Putar'}
          </span>
        </button>

        <span aria-hidden="true" className="w-px h-5 bg-[#C9BCE8]/20" />

        <button
          type="button"
          onClick={() => setPopoverOpen((prev) => !prev)}
          aria-expanded={popoverOpen}
          aria-label="Pengaturan volume dan pemutar musik"
          className="relative inline-flex items-center justify-center min-h-[40px] min-w-[38px] px-2 hover:text-[#FFF9FC] transition-colors cursor-pointer"
        >
          {controller.volume === 0 ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
          {controller.errorMessage && (
            <span
              aria-hidden="true"
              className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#F2B8CF]"
            />
          )}
        </button>
      </div>

      {/* Popover kontrol musik & volume (ramah smartphone & desktop) */}
      <AnimatePresence>
        {popoverOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-label="Pemutar musik latar"
            className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-full sm:mt-2 w-[calc(100vw-1.5rem)] max-w-[300px] sm:w-72 rounded-2xl bg-[#1B2742]/95 backdrop-blur-xl border border-[#F2B8CF]/30 p-4 shadow-[0_20px_48px_rgba(0,0,0,0.55)] z-50 space-y-3.5"
          >
            {/* Info lagu resmi */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#10182C] border border-[#F2B8CF]/30 flex items-center justify-center text-[#F2B8CF] shrink-0">
                  {controller.isPlaying ? (
                    <EqualizerBars />
                  ) : (
                    <Music className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#FFF9FC] truncate">
                    {ROMANTIC_PLAYLIST[controller.currentTrackIndex].title}
                  </p>
                  <p className="text-[11px] text-[#C9BCE8] truncate">
                    {ROMANTIC_PLAYLIST[controller.currentTrackIndex].artist} · YouTube
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={controller.toggle}
                aria-label={controller.isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#F2B8CF] text-[#10182C] hover:bg-[#FFF9FC] transition-colors shrink-0 cursor-pointer"
              >
                {controller.isPlaying ? (
                  <Pause className="w-4 h-4 fill-[#10182C]" />
                ) : (
                  <Play className="w-4 h-4 fill-[#10182C] ml-0.5" />
                )}
              </button>
            </div>

            {/* Pengaturan volume */}
            <div className="rounded-xl bg-[#10182C]/75 border border-[#C9BCE8]/15 px-3 py-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#C9BCE8]">
                <span>Volume</span>
                <span className="tabular-nums text-[#F2B8CF] font-medium">
                  {controller.volume}%
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleMuteToggle}
                  aria-label={controller.volume === 0 ? 'Nyalakan suara' : 'Bisukan suara'}
                  className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] text-[#C9BCE8] hover:text-[#F2B8CF] transition-colors cursor-pointer"
                >
                  {controller.volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={controller.volume}
                  onChange={(e) => controller.setVolume(Number(e.target.value))}
                  aria-label="Atur volume musik latar"
                  className="w-full h-2 rounded-lg accent-[#F2B8CF] cursor-pointer"
                />
              </div>
            </div>

            {/* Playlist lagu romantis */}
            <div className="rounded-xl bg-[#10182C]/75 border border-[#C9BCE8]/15 p-3 space-y-2">
              <p className="text-xs font-semibold text-[#F2B8CF]">
                ♡ Pilihan Lagu Romantis
              </p>

              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {ROMANTIC_PLAYLIST.map((track, index) => (
                  <button
                    key={track.videoId}
                    type="button"
                    onClick={() => controller.selectTrack(index)}
                    className={`w-full flex items-center gap-2 rounded-lg p-2 text-left transition-colors ${controller.currentTrackIndex === index
                        ? 'bg-[#F2B8CF]/15 text-[#F2B8CF]'
                        : 'text-[#FFF9FC] hover:bg-[#C9BCE8]/10'
                      }`}
                  >
                    <Music className="w-3.5 h-3.5 shrink-0" />

                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium truncate">
                        {track.title}
                      </span>
                      <span className="block text-[10px] text-[#C9BCE8] truncate">
                        {track.artist}
                      </span>
                    </span>

                    {controller.currentTrackIndex === index && (
                      <EqualizerBars />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Pesan error wajar jika musik gagal dimuat */}
            {controller.errorMessage && (
              <div className="rounded-xl bg-[#10182C]/90 border border-[#F2B8CF]/25 p-3 space-y-2">
                <p className="text-[11px] text-[#FFF9FC]/85 leading-relaxed">
                  {controller.errorMessage}
                </p>
                <button
                  type="button"
                  onClick={controller.retry}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#F2B8CF] hover:text-[#FFF9FC] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Coba muat ulang musik</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pemberitahuan ringan non-mengganggu jika error muncul saat popover tertutup */}
      <AnimatePresence>
        {!popoverOpen && controller.errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="fixed right-3 sm:right-6 top-16 sm:top-[4.5rem] z-40 max-w-[280px] rounded-xl bg-[#1B2742]/95 border border-[#F2B8CF]/30 px-3.5 py-2.5 shadow-lg flex items-start gap-2.5"
          >
            <p className="text-[11px] text-[#FFF9FC]/90 leading-relaxed flex-1">
              {controller.errorMessage}
            </p>
            <button
              type="button"
              onClick={controller.dismissError}
              aria-label="Tutup pemberitahuan musik"
              className="text-[#C9BCE8] hover:text-[#FFF9FC] p-0.5 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EqualizerBars() {
  return (
    <span aria-hidden="true" className="inline-flex items-end gap-[2px] h-3.5 w-3.5 justify-center">
      <motion.span
        animate={{ height: ['35%', '100%', '45%'] }}
        transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
        className="w-[2.5px] rounded-full bg-[#F2B8CF]"
      />
      <motion.span
        animate={{ height: ['90%', '35%', '85%'] }}
        transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
        className="w-[2.5px] rounded-full bg-[#F2B8CF]"
      />
      <motion.span
        animate={{ height: ['45%', '95%', '40%'] }}
        transition={{ duration: 0.85, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
        className="w-[2.5px] rounded-full bg-[#F2B8CF]"
      />
    </span>
  );
}

export function MusicAutoplayFallback({ controller }: { controller: BackgroundMusicController }) {
  return (
    <AnimatePresence>
      {controller.autoplayBlocked && !controller.isPlaying && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.97 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-[300px] rounded-2xl bg-[#1B2742]/95 backdrop-blur-xl border border-[#F2B8CF]/35 p-3.5 shadow-[0_18px_44px_rgba(0,0,0,0.5)] space-y-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#FFF9FC]">
                Browser menahan pemutaran otomatis
              </p>
              <p className="text-[11px] text-[#C9BCE8] truncate">
                Lebih Dari Sekedar Cantik — Kahitna
              </p>
            </div>
            <button
              type="button"
              onClick={controller.dismissAutoplayBlocked}
              aria-label="Tutup pengingat musik"
              className="text-[#C9BCE8] hover:text-[#FFF9FC] p-0.5 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={controller.play}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#F2B8CF] text-[#10182C] font-semibold text-xs sm:text-sm hover:bg-[#FFF9FC] transition-colors cursor-pointer"
          >
            <Music className="w-3.5 h-3.5" />
            <span>Putar Musik ♡</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
