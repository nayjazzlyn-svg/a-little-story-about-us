import { AnimatePresence, motion } from 'motion/react';
import {
  Delete,
  Eye,
  EyeOff,
  Heart,
  HelpCircle,
  Loader2,
  Lock,
  Mail,
  RotateCcw,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { AccessSession } from '../types/story';

interface SecretLoginGateProps {
  onAuthenticated: (session: AccessSession) => void;
  onStartStoryMusic?: () => void;
}

interface FloatingParticle {
  id: string;
  left: string;
  top: string;
  delay: number;
  duration: number;
  size: number;
  kind: 'star' | 'heart';
}

const PIN_LENGTH = 6;
const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

const DECOR_PARTICLES: FloatingParticle[] = [
  { id: 'p1', left: '10%', top: '18%', delay: 0, duration: 5.5, size: 12, kind: 'star' },
  { id: 'p2', left: '84%', top: '16%', delay: 0.9, duration: 6.2, size: 14, kind: 'heart' },
  { id: 'p3', left: '16%', top: '76%', delay: 1.4, duration: 6.8, size: 13, kind: 'heart' },
  { id: 'p4', left: '88%', top: '72%', delay: 0.5, duration: 5.2, size: 11, kind: 'star' },
  { id: 'p5', left: '28%', top: '12%', delay: 1.8, duration: 5.9, size: 10, kind: 'star' },
  { id: 'p6', left: '72%', top: '84%', delay: 1.1, duration: 6.5, size: 12, kind: 'heart' },
  { id: 'p7', left: '6%', top: '48%', delay: 0.4, duration: 7.0, size: 10, kind: 'star' },
  { id: 'p8', left: '93%', top: '44%', delay: 1.6, duration: 6.0, size: 11, kind: 'star' },
];

export function SecretLoginGate({
  onAuthenticated,
  onStartStoryMusic,
}: SecretLoginGateProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDigitPress = useCallback(
    (digit: string) => {
      if (submitting || unlocked) return;
      setErrorMessage(null);
      setPin((prev) => (prev.length < PIN_LENGTH ? `${prev}${digit}` : prev));
    },
    [submitting, unlocked],
  );

  const handleBackspace = useCallback(() => {
    if (submitting || unlocked) return;
    setErrorMessage(null);
    setPin((prev) => prev.slice(0, -1));
  }, [submitting, unlocked]);

  const handleClear = useCallback(() => {
    if (submitting || unlocked) return;
    setErrorMessage(null);
    setPin('');
  }, [submitting, unlocked]);

  const verifyPin = useCallback(async () => {
    if (submitting || unlocked) return;

    if (pin.length < PIN_LENGTH) {
      setErrorMessage('Masukkan 6 digit PIN terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: pin }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        role?: 'aca' | 'al';
        token?: string;
        expiresAt?: number;
        message?: string;
      } | null;

      if (!response.ok || !payload?.ok || !payload.role || !payload.token || !payload.expiresAt) {
        setErrorMessage(payload?.message || 'Kata sandi tidak sesuai. Coba lagi.');
        setPin('');
        return;
      }

      const nextSession: AccessSession = {
        role: payload.role,
        token: payload.token,
        expiresAt: payload.expiresAt,
      };

      // Mulai musik segera saat PIN Aca terkonfirmasi agar tetap terikat gestur pengguna
      if (payload.role === 'aca') {
        onStartStoryMusic?.();
      }

      setUnlocked(true);
      setPin('');
      window.setTimeout(() => {
        onAuthenticated(nextSession);
      }, 550);
    } catch {
      setErrorMessage('Tidak dapat memeriksa PIN sekarang. Coba sebentar lagi ya.');
    } finally {
      setSubmitting(false);
    }
  }, [onAuthenticated, onStartStoryMusic, pin, submitting, unlocked]);

  // Dukung input keyboard angka 0-9, Backspace, Escape, dan Enter pada desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (submitting || unlocked) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigitPress(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        void verifyPin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleClear, handleDigitPress, submitting, unlocked, verifyPin]);

  return (
    <section className="relative z-10 min-h-screen flex items-center justify-center px-4 py-4 sm:py-5 overflow-hidden">
      {/* Bintang kecil & hati lembut melayang */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {DECOR_PARTICLES.map((item) => (
          <motion.div
            key={item.id}
            style={{ left: item.left, top: item.top }}
            animate={{
              y: [0, -14, 0],
              opacity: [0.22, 0.65, 0.22],
              scale: [0.92, 1.08, 0.92],
            }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute"
          >
            {item.kind === 'heart' ? (
              <Heart
                style={{ width: item.size, height: item.size }}
                className="text-[#F2B8CF]/60 fill-[#F2B8CF]/30"
              />
            ) : (
              <Sparkles
                style={{ width: item.size, height: item.size }}
                className="text-[#C9BCE8]/65"
              />
            )}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={
          unlocked
            ? { opacity: 0, y: -12, scale: 1.02 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: unlocked ? 0.45 : 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-sm"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-full bg-[#F2B8CF]/10 blur-3xl pointer-events-none"
        />

        <div className="relative rounded-3xl bg-[#1B2742]/85 backdrop-blur-xl border border-[#F2B8CF]/25 p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] space-y-4">
          {/* Ilustrasi amplop & gembok romantis */}
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#10182C]/90 border border-[#F2B8CF]/30 flex items-center justify-center shadow-[0_10px_30px_rgba(242,184,207,0.16)]"
              >
                <Mail className="w-6 h-6 sm:w-7 sm:h-7 text-[#C9BCE8]/75" />
              </div>
              <motion.div
                initial={false}
                animate={
                  unlocked
                    ? { scale: [1, 1.18, 1], rotate: [-8, 0], backgroundColor: '#F2B8CF' }
                    : { scale: 1, rotate: 0 }
                }
                transition={{ duration: 0.4 }}
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#D99BB7] border-2 border-[#1B2742] flex items-center justify-center text-[#10182C] shadow-md"
              >
                {unlocked ? (
                  <Unlock className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
              </motion.div>
            </div>

            <div className="space-y-1 pt-0.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFF9FC] tracking-tight leading-tight">
                A Little Story About Us
              </h1>
              <p className="text-sm text-[#C9BCE8] leading-relaxed max-w-xs mx-auto">
                Ada sebuah cerita kecil yang ingin kusampaikan kepadamu.
              </p>
            </div>
          </div>

          {/* Indikator PIN 6 Digit */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs text-[#C9BCE8]/80">Masukkan 6 digit PIN</span>
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Sembunyikan angka PIN' : 'Tampilkan angka PIN'}
                disabled={submitting || unlocked}
                className="inline-flex items-center gap-1 text-[11px] text-[#C9BCE8]/80 hover:text-[#F2B8CF] transition-colors cursor-pointer"
              >
                {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPin ? 'Sembunyikan' : 'Lihat'}</span>
              </button>
            </div>

            <div
              role="group"
              aria-label="Indikator 6 digit PIN"
              className="grid grid-cols-6 gap-1.5 sm:gap-2 max-w-[300px] mx-auto w-full"
            >
              {Array.from({ length: PIN_LENGTH }).map((_, index) => {
                const digit = pin[index];
                const isFilled = digit !== undefined;
                const isActive = index === pin.length && !unlocked;

                return (
                  <div
                    key={index}
                    className={`h-10 sm:h-11 rounded-lg border flex items-center justify-center transition-all duration-150 select-none ${
                      isFilled
                        ? 'bg-[#10182C] border-[#F2B8CF]/70 shadow-[0_0_14px_rgba(242,184,207,0.18)]'
                        : isActive
                          ? 'bg-[#10182C]/85 border-[#C9BCE8]/50'
                          : 'bg-[#10182C]/65 border-[#C9BCE8]/20'
                    }`}
                  >
                    {isFilled ? (
                      showPin ? (
                        <span className="font-mono text-lg font-semibold text-[#FFF9FC]">
                          {digit}
                        </span>
                      ) : (
                        <motion.span
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="w-2.5 h-2.5 rounded-full bg-[#F2B8CF]"
                        />
                      )
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C9BCE8]/25" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {errorMessage && (
              <motion.p
                key="login-error"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                role="alert"
                className="text-xs sm:text-sm text-[#F2B8CF] bg-[#F2B8CF]/10 border border-[#F2B8CF]/30 rounded-xl px-3.5 py-2.5 text-center"
              >
                {errorMessage}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Keypad angka 0–9 */}
          <div className="grid grid-cols-3 gap-2 max-w-[300px] mx-auto w-full" aria-label="Keypad angka PIN">
            {KEYPAD_DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigitPress(digit)}
                disabled={submitting || unlocked || pin.length >= PIN_LENGTH}
                className="min-h-[44px] sm:min-h-[46px] rounded-lg bg-[#10182C]/80 border border-[#C9BCE8]/20 text-lg sm:text-xl font-medium text-[#FFF9FC] hover:bg-[#233254] hover:border-[#F2B8CF]/45 active:scale-[0.96] transition-all disabled:opacity-55 cursor-pointer select-none"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={handleClear}
              disabled={submitting || unlocked || pin.length === 0}
              aria-label="Reset PIN"
              className="min-h-[44px] sm:min-h-[46px] rounded-lg bg-[#10182C]/60 border border-[#C9BCE8]/15 text-xs sm:text-sm font-medium text-[#C9BCE8] hover:text-[#FFF9FC] hover:border-[#C9BCE8]/35 active:scale-[0.96] transition-all disabled:opacity-45 cursor-pointer inline-flex items-center justify-center gap-1.5 select-none"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulang</span>
            </button>

            <button
              type="button"
              onClick={() => handleDigitPress('0')}
              disabled={submitting || unlocked || pin.length >= PIN_LENGTH}
              className="min-h-[44px] sm:min-h-[46px] rounded-lg bg-[#10182C]/80 border border-[#C9BCE8]/20 text-lg sm:text-xl font-medium text-[#FFF9FC] hover:bg-[#233254] hover:border-[#F2B8CF]/45 active:scale-[0.96] transition-all disabled:opacity-55 cursor-pointer select-none"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              disabled={submitting || unlocked || pin.length === 0}
              aria-label="Hapus satu angka"
              className="min-h-[44px] sm:min-h-[46px] rounded-lg bg-[#10182C]/60 border border-[#C9BCE8]/15 text-[#C9BCE8] hover:text-[#FFF9FC] hover:border-[#C9BCE8]/35 active:scale-[0.96] transition-all disabled:opacity-45 cursor-pointer inline-flex items-center justify-center select-none"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          {/* Tombol konfirmasi PIN */}
          <button
            type="button"
            onClick={() => void verifyPin()}
            disabled={submitting || unlocked}
            className={`w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-lg font-semibold text-sm sm:text-base transition-all cursor-pointer ${
              pin.length === PIN_LENGTH
                ? 'bg-[#F2B8CF] text-[#10182C] shadow-[0_12px_32px_rgba(242,184,207,0.3)] hover:bg-[#FFF9FC] active:scale-[0.99]'
                : 'bg-[#F2B8CF]/80 text-[#10182C] hover:bg-[#F2B8CF]'
            } disabled:opacity-75`}
          >
            {unlocked ? (
              <>
                <Unlock className="w-4 h-4" />
                <span>Membuka...</span>
              </>
            ) : submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memeriksa...</span>
              </>
            ) : (
              <span>Buka Cerita ♡</span>
            )}
          </button>

          {/* Clue PIN yang dapat diklik */}
          <div className="text-center space-y-2 pt-0.5">
            <button
              type="button"
              onClick={() => setShowClue((prev) => !prev)}
              aria-expanded={showClue}
              className="inline-flex items-center gap-1.5 text-xs text-[#C9BCE8]/85 hover:text-[#F2B8CF] transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Lupa PIN? Lihat petunjuk ♡</span>
            </button>

            <AnimatePresence>
              {showClue && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-xl bg-[#10182C]/80 border border-[#C9BCE8]/25 px-4 py-3 text-xs sm:text-[13px] text-[#FFF9FC]/90 leading-relaxed"
                >
                  Petunjuk kecil: Ingat hari pertama kita bertemu. Waktu itu sekitar dua minggu yang lalu, tepat pada hari Sabtu. Masih ingat? ♡
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
