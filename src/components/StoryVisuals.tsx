import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  AtSign,
  Bell,
  Compass,
  Edit3,
  Heart,
  MessageCircle,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
  Sun,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { FIELD_LIMITS } from '../firebase';

export interface ChatBubbleItem {
  id: string;
  sender: 'Al' | 'Aca';
  text: string;
  note?: string;
  contextBefore?: string;
  slowEmotional?: boolean;
}

interface FirstEncounterInteractiveChatProps {
  savedReply: string;
  onSaveReply: (reply: string) => void;
}

const FOLLOW_UP_LINE = 'Kalau aku jadi Abunnya kamu, kamu mau nggak?';

export function FirstEncounterInteractiveChat({
  savedReply,
  onSaveReply,
}: FirstEncounterInteractiveChatProps) {
  const [draftReply, setDraftReply] = useState(savedReply);
  const [hasSubmittedReply, setHasSubmittedReply] = useState(savedReply.trim().length > 0);
  const [isAlTyping, setIsAlTyping] = useState(false);
  const [showFollowUp, setShowFollowUp] = useState(savedReply.trim().length > 0);
  const [typedChars, setTypedChars] = useState(
    savedReply.trim().length > 0 ? FOLLOW_UP_LINE.length : 0,
  );
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isAlTyping) return;
    const timer = window.setTimeout(() => {
      setIsAlTyping(false);
      setShowFollowUp(true);
      setTypedChars(0);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [isAlTyping]);

  useEffect(() => {
    if (!showFollowUp || typedChars >= FOLLOW_UP_LINE.length) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setTypedChars(FOLLOW_UP_LINE.length);
      return;
    }
    const interval = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= FOLLOW_UP_LINE.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 28);
    return () => window.clearInterval(interval);
  }, [showFollowUp, typedChars]);

  const handleSubmitReply = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draftReply.trim().slice(0, FIELD_LIMITS.abunReplyMax);
    if (!cleaned) {
      setValidationMsg('Isi dulu jawaban kamu buat Al sebelum lanjut ya.');
      return;
    }
    setValidationMsg(null);
    onSaveReply(cleaned);
    setHasSubmittedReply(true);
    setShowFollowUp(false);
    setIsAlTyping(true);
  };

  const handleEditReply = () => {
    setHasSubmittedReply(false);
    setShowFollowUp(false);
    setIsAlTyping(false);
  };

  return (
    <div className="rounded-2xl bg-[#1B2742]/90 border border-[#F2B8CF]/25 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
      {/* Header Chat Roblox */}
      <div className="px-5 py-3.5 border-b border-[#C9BCE8]/15 flex items-center justify-between gap-4 bg-[#10182C]/65">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#F2B8CF] truncate">
            Chat Roblox · Indo Hangout
          </p>
          <p className="text-[11px] text-[#C9BCE8]/75 truncate">
            Coba balas chat pertama dari aku di bawah ini
          </p>
        </div>
        {hasSubmittedReply && (
          <button
            type="button"
            onClick={handleEditReply}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors shrink-0 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Ubah balasan</span>
          </button>
        )}
      </div>

      {/* Gelembung chat */}
      <div className="p-5 space-y-4 min-h-[210px] flex flex-col justify-end">
        {/* Pesan pertama Al (KIRI) */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-start"
        >
          <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">Al</span>
          <div className="max-w-[85%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm bg-[#F2B8CF] text-[#10182C] font-medium leading-relaxed">
            Aca, mana Abunnya?
          </div>
          <span className="text-[11px] italic text-[#D99BB7]/85 mt-1 px-1">
            Candaan soal Abun Sungkar biar ada alasan nyapa kamu.
          </span>
        </motion.div>

        {/* Balasan Aca (KANAN) */}
        {hasSubmittedReply && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-end"
          >
            <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">Aca (kamu)</span>
            <div className="max-w-[85%] rounded-2xl rounded-br-sm px-4 py-2.5 text-sm bg-[#10182C]/95 text-[#FFF9FC] border border-[#C9BCE8]/30 leading-relaxed">
              {savedReply}
            </div>
          </motion.div>
        )}

        {/* Indikator mengetik Al (KIRI) */}
        {isAlTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-start"
          >
            <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">Al</span>
            <div className="rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs bg-[#F2B8CF]/20 border border-[#F2B8CF]/35 text-[#F2B8CF] italic">
              Al lagi ngetik...
            </div>
          </motion.div>
        )}

        {/* Pesan gombalan Al setelah Aca balas (KIRI) */}
        {showFollowUp && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-start"
          >
            <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">Al</span>
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm bg-[#F2B8CF] text-[#10182C] font-semibold leading-relaxed shadow-[0_8px_24px_rgba(242,184,207,0.25)]">
              {FOLLOW_UP_LINE.slice(0, typedChars)}
              {typedChars < FOLLOW_UP_LINE.length && (
                <span
                  aria-hidden="true"
                  className="inline-block w-0.5 h-[1em] ml-0.5 align-middle bg-[#10182C] animate-pulse"
                />
              )}
            </div>
            {typedChars >= FOLLOW_UP_LINE.length && (
              <span className="text-[11px] text-[#F2B8CF]/90 mt-1 px-1">
                Hehe, balasan kamu udah kesimpen buat dibaca Al nanti.
              </span>
            )}
          </motion.div>
        )}
      </div>

      {/* Kolom jawaban interaktif Aca */}
      {!hasSubmittedReply ? (
        <form
          onSubmit={handleSubmitReply}
          className="p-4 border-t border-[#C9BCE8]/15 bg-[#10182C]/60 space-y-2.5"
        >
          <label htmlFor="aca-abun-reply" className="block text-xs text-[#C9BCE8]">
            Ketik balasan kamu buat pertanyaan di atas:
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="aca-abun-reply"
              type="text"
              maxLength={FIELD_LIMITS.abunReplyMax}
              value={draftReply}
              onChange={(e) => {
                setDraftReply(e.target.value);
                if (validationMsg) setValidationMsg(null);
              }}
              placeholder="Tulis balasan kamu di sini..."
              className="flex-1 min-h-[44px] rounded-xl bg-[#1B2742] border border-[#C9BCE8]/30 px-3.5 py-2 text-sm text-[#FFF9FC] placeholder:text-[#C9BCE8]/45 focus:outline-none focus:border-[#F2B8CF] transition-colors"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#F2B8CF] text-[#10182C] text-xs sm:text-sm font-semibold hover:bg-[#FFF9FC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Balasan</span>
            </button>
          </div>
          {validationMsg && (
            <p className="text-xs text-rose-300">{validationMsg}</p>
          )}
        </form>
      ) : (
        <div className="px-5 py-3 border-t border-[#C9BCE8]/15 bg-[#10182C]/45 flex items-center justify-between text-xs text-[#C9BCE8]/80">
          <span>Balasan kamu tersimpan</span>
          <span className="text-[#F2B8CF]">Lanjut ke chapter berikutnya</span>
        </div>
      )}
    </div>
  );
}

interface RobloxChatSceneProps {
  mapLabel: string;
  subtitle: string;
  messages: ChatBubbleItem[];
  dramatic?: boolean;
  typingMode?: boolean;
  footerNote?: string;
}

export function RobloxChatScene({
  mapLabel,
  subtitle,
  messages,
  dramatic = false,
  typingMode = false,
  footerNote,
}: RobloxChatSceneProps) {
  const [visibleCount, setVisibleCount] = useState(1);
  const [typingSender, setTypingSender] = useState<'Al' | 'Aca' | null>(null);
  const [lastBubbleChars, setLastBubbleChars] = useState<number>(() =>
    typingMode ? 0 : (messages[0]?.text.length ?? 0),
  );

  const allShown = visibleCount >= messages.length;
  const activeLastMsg = messages[visibleCount - 1];

  useEffect(() => {
    if (!typingMode) {
      setLastBubbleChars(activeLastMsg?.text.length ?? 0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisibleCount(messages.length);
      setTypingSender(null);
      setLastBubbleChars(messages[messages.length - 1]?.text.length ?? 0);
      return;
    }

    if (!activeLastMsg) return;
    if (lastBubbleChars < activeLastMsg.text.length) {
      const charTimer = window.setTimeout(() => {
        setLastBubbleChars((prev) => prev + 1);
      }, 28);
      return () => window.clearTimeout(charTimer);
    }

    if (visibleCount < messages.length) {
      const nextMsg = messages[visibleCount];
      setTypingSender(nextMsg.sender);
      const nextTimer = window.setTimeout(() => {
        setTypingSender(null);
        setLastBubbleChars(0);
        setVisibleCount((prev) => prev + 1);
      }, 750);
      return () => window.clearTimeout(nextTimer);
    }
  }, [typingMode, visibleCount, lastBubbleChars, activeLastMsg, messages]);

  const handleNextMessage = () => {
    setTypingSender(null);
    const nextIdx = Math.min(visibleCount + 1, messages.length);
    setVisibleCount(nextIdx);
    setLastBubbleChars(messages[nextIdx - 1]?.text.length ?? 0);
  };

  const handleReplay = () => {
    setTypingSender(null);
    setVisibleCount(1);
    setLastBubbleChars(typingMode ? 0 : (messages[0]?.text.length ?? 0));
  };

  return (
    <div className="rounded-2xl bg-[#1B2742]/90 border border-[#C9BCE8]/20 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
      {/* Header chat */}
      <div className="px-5 py-3.5 border-b border-[#C9BCE8]/15 flex items-center justify-between gap-4 bg-[#10182C]/60">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#F2B8CF] truncate">{mapLabel}</p>
          <p className="text-[11px] text-[#C9BCE8]/75 truncate">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ulangi</span>
        </button>
      </div>

      {/* Gelembung chat */}
      <div className="p-5 space-y-3.5 min-h-[240px] flex flex-col justify-end">
        <AnimatePresence initial={false}>
          {messages.slice(0, visibleCount).map((msg, idx) => {
            const isAl = msg.sender === 'Al';
            const isLatest = idx === visibleCount - 1;
            const displayedText =
              typingMode && isLatest ? msg.text.slice(0, lastBubbleChars) : msg.text;
            const isTypingCurrent =
              typingMode && isLatest && lastBubbleChars < msg.text.length;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex flex-col ${isAl ? 'items-start' : 'items-end'}`}
              >
                <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">
                  {msg.sender}
                </span>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isAl
                      ? dramatic
                        ? 'rounded-bl-sm bg-[#F2B8CF]/20 text-[#FFF9FC] border border-[#F2B8CF]/45'
                        : 'rounded-bl-sm bg-[#F2B8CF] text-[#10182C] font-medium'
                      : 'rounded-br-sm bg-[#10182C]/90 text-[#FFF9FC] border border-[#C9BCE8]/25'
                  }`}
                >
                  <p>
                    {displayedText}
                    {isTypingCurrent && (
                      <span
                        aria-hidden="true"
                        className={`inline-block w-0.5 h-[1em] ml-0.5 align-middle animate-pulse ${
                          isAl && !dramatic ? 'bg-[#10182C]' : 'bg-[#F2B8CF]'
                        }`}
                      />
                    )}
                  </p>
                </div>
                {msg.note && !isTypingCurrent && (
                  <span className="text-[11px] italic text-[#D99BB7]/85 mt-1 px-1">
                    {msg.note}
                  </span>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {typingMode && typingSender && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`flex flex-col ${typingSender === 'Al' ? 'items-start' : 'items-end'}`}
          >
            <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">{typingSender}</span>
            <div
              className={`rounded-2xl px-3.5 py-2 text-xs italic ${
                typingSender === 'Al'
                  ? 'rounded-bl-sm bg-[#F2B8CF]/20 border border-[#F2B8CF]/35 text-[#F2B8CF]'
                  : 'rounded-br-sm bg-[#10182C]/80 border border-[#C9BCE8]/25 text-[#C9BCE8]'
              }`}
            >
              {typingSender} lagi ngetik...
            </div>
          </motion.div>
        )}
      </div>

      {/* Tombol lanjut percakapan */}
      <div className="px-5 py-3.5 border-t border-[#C9BCE8]/15 bg-[#10182C]/45 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-[#C9BCE8]/75 tabular-nums">
            {visibleCount} / {messages.length} pesan
          </span>
          {!allShown ? (
            <button
              type="button"
              onClick={handleNextMessage}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#F2B8CF] text-[#10182C] text-xs font-semibold hover:bg-[#FFF9FC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Pesan berikutnya</span>
            </button>
          ) : (
            <span className="text-xs text-[#F2B8CF]">Obrolan selesai</span>
          )}
        </div>
        {footerNote && (
          <p className="text-[11px] text-[#C9BCE8]/70 leading-relaxed">{footerNote}</p>
        )}
      </div>
    </div>
  );
}

interface MapWarpTransitionProps {
  imageSrc: string;
}

export function MapWarpTransition({ imageSrc }: MapWarpTransitionProps) {
  const [stage, setStage] = useState<'left' | 'searching' | 'found'>('left');

  const handleFollow = () => {
    if (stage === 'searching') return;
    if (stage === 'found') {
      setStage('left');
      return;
    }
    setStage('searching');
    window.setTimeout(() => {
      setStage('found');
    }, 1100);
  };

  return (
    <div className="rounded-2xl bg-[#1B2742]/90 border border-[#C9BCE8]/20 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
      <div className="relative h-56 sm:h-64 overflow-hidden bg-[#10182C]">
        <img
          src={imageSrc}
          alt="Ilustrasi berpindah dari satu map Roblox ke map lainnya"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-all duration-700 ${
            stage === 'searching'
              ? 'scale-110 blur-[2px] opacity-80'
              : stage === 'found'
                ? 'scale-100 opacity-95'
                : 'scale-105 opacity-60'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10182C] via-[#10182C]/55 to-transparent" />

        {/* Overlay status perpindahan map */}
        <div className="absolute inset-0 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-[#FFF9FC]/90">
            <span>Perpindahan Map</span>
            <span className="text-[#F2B8CF]">
              {stage === 'left'
                ? 'Indo Hangout'
                : stage === 'searching'
                  ? 'Keluar dari map lama...'
                  : 'Map Baru · Ketemu Kamu'}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-1 rounded-full bg-[#FFF9FC]/15 overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{
                    width: stage === 'left' ? '22%' : stage === 'searching' ? '65%' : '100%',
                  }}
                  transition={{ duration: 0.65 }}
                  className="h-full bg-gradient-to-r from-[#C9BCE8] to-[#F2B8CF]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-[#FFF9FC]">
                {stage === 'left' && 'Kamu keluar dari Indo Hangout dan nggak balik lagi.'}
                {stage === 'searching' && 'Aku ikut keluar, nyari kamu pindah ke map mana...'}
                {stage === 'found' && 'Ketemu! Kamu ternyata udah di map lain, terus aku samperin.'}
              </p>
              <button
                type="button"
                onClick={handleFollow}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#F2B8CF] text-[#10182C] text-xs font-semibold hover:bg-[#FFF9FC] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {stage === 'left'
                    ? 'Susul ke Map Lain'
                    : stage === 'searching'
                      ? 'Pindah map...'
                      : 'Ulangi'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


export function VoiceChatScene() {
  const bars = [14, 24, 34, 20, 40, 28, 18, 36, 26, 16, 30, 22];

  return (
    <div className="rounded-2xl bg-[#1B2742]/90 border border-[#C9BCE8]/20 p-6 sm:p-8 space-y-6 shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
      <div className="flex items-center justify-between gap-4 border-b border-[#C9BCE8]/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#F2B8CF]/15 border border-[#F2B8CF]/35 flex items-center justify-center text-[#F2B8CF]">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#FFF9FC]">Voice Chat Roblox</p>
            <p className="text-[11px] text-[#C9BCE8]/75">Sudah aktif sejak awal kita ketemu</p>
          </div>
        </div>
        <span className="text-xs text-[#D99BB7]">Mic On</span>
      </div>

      {/* Ilustrasi gelombang suara mic */}
      <div className="rounded-xl bg-[#10182C]/80 border border-[#C9BCE8]/15 p-5 flex items-center justify-center gap-2 h-24">
        {bars.map((height, idx) => (
          <motion.span
            key={idx}
            initial={{ scaleY: 0.6 }}
            animate={{ scaleY: [0.55, 1, 0.65] }}
            transition={{
              duration: 1.6 + (idx % 4) * 0.25,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: idx * 0.08,
            }}
            style={{ height: `${height}px`, transformOrigin: 'center' }}
            className="w-1.5 rounded-full bg-gradient-to-t from-[#C9BCE8]/60 to-[#F2B8CF]"
          />
        ))}
      </div>

      {/* Dua identitas: Aca & Al */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="rounded-xl bg-[#10182C]/75 border border-[#C9BCE8]/25 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#FFF9FC]">Aca</span>
            <span className="text-[11px] text-[#C9BCE8]">Suara asli</span>
          </div>
          <p className="text-xs text-[#C9BCE8]/85 leading-relaxed">
            Sejak awal pertemuan di Roblox, kamu selalu ngobrol dengan suara asli kamu apa adanya.
          </p>
        </div>

        <div className="rounded-xl bg-[#10182C]/75 border border-[#F2B8CF]/30 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#F2B8CF]">Al</span>
            <span className="text-[11px] text-[#D99BB7]">Voice changer</span>
          </div>
          <p className="text-xs text-[#FFF9FC]/85 leading-relaxed">
            Dari awal aku memang sudah terbiasa pakai voice changer tiap ngobrol di game, bukan buat nipu.
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-[#10182C]/60 border border-[#C9BCE8]/15 p-4 text-xs sm:text-sm text-[#FFF9FC]/85 leading-relaxed">
        Sampai sekarang suara yang kamu kenal saat kita ngobrol lewat mic selalu dari voice changer, jadi suara asliku masih jadi misteri kecil buat kamu.
      </div>
    </div>
  );
}

interface JealousyChatItem {
  id: string;
  sender: 'Angga' | 'Aca';
  text: string;
}

const JEALOUSY_CHAT_MESSAGES: JealousyChatItem[] = [
  {
    id: 'jm-1',
    sender: 'Angga',
    text: 'Menurut kamu, wajar nggak kalau aku cemburu?',
  },
  {
    id: 'jm-2',
    sender: 'Aca',
    text: 'Kita aja belum mutualan.',
  },
  {
    id: 'jm-3',
    sender: 'Angga',
    text: 'Ya sudah, yuk mutualan. Mau di mana?',
  },
];

export function JealousyToMutualScene() {
  const [visibleCount, setVisibleCount] = useState(1);
  const [typingSender, setTypingSender] = useState<'Angga' | 'Aca' | null>(null);
  const [lastBubbleChars, setLastBubbleChars] = useState(0);

  const activeLastMsg = JEALOUSY_CHAT_MESSAGES[visibleCount - 1];
  const lastBubbleDone = !activeLastMsg || lastBubbleChars >= activeLastMsg.text.length;
  const allShown = visibleCount >= JEALOUSY_CHAT_MESSAGES.length && lastBubbleDone;
  const showReflectionNote =
    visibleCount > 2 || (visibleCount === 2 && lastBubbleChars >= JEALOUSY_CHAT_MESSAGES[1].text.length);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisibleCount(JEALOUSY_CHAT_MESSAGES.length);
      setTypingSender(null);
      setLastBubbleChars(
        JEALOUSY_CHAT_MESSAGES[JEALOUSY_CHAT_MESSAGES.length - 1]?.text.length ?? 0,
      );
      return;
    }

    if (!activeLastMsg) return;
    if (lastBubbleChars < activeLastMsg.text.length) {
      const charTimer = window.setTimeout(() => {
        setLastBubbleChars((prev) => prev + 1);
      }, 28);
      return () => window.clearTimeout(charTimer);
    }

    if (visibleCount < JEALOUSY_CHAT_MESSAGES.length) {
      const nextMsg = JEALOUSY_CHAT_MESSAGES[visibleCount];
      setTypingSender(nextMsg.sender);
      const nextTimer = window.setTimeout(() => {
        setTypingSender(null);
        setLastBubbleChars(0);
        setVisibleCount((prev) => prev + 1);
      }, 850);
      return () => window.clearTimeout(nextTimer);
    }
  }, [visibleCount, lastBubbleChars, activeLastMsg]);

  const handleNextMessage = () => {
    setTypingSender(null);
    if (!lastBubbleDone && activeLastMsg) {
      setLastBubbleChars(activeLastMsg.text.length);
      return;
    }
    const nextIdx = Math.min(visibleCount + 1, JEALOUSY_CHAT_MESSAGES.length);
    setVisibleCount(nextIdx);
    setLastBubbleChars(JEALOUSY_CHAT_MESSAGES[nextIdx - 1]?.text.length ?? 0);
  };

  const handleReplay = () => {
    setTypingSender(null);
    setVisibleCount(1);
    setLastBubbleChars(0);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#1B2742]/90 border border-[#C9BCE8]/20 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
        {/* Header Chat Roblox */}
        <div className="px-5 py-3.5 border-b border-[#C9BCE8]/15 flex items-center justify-between gap-4 bg-[#10182C]/65">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#F2B8CF] truncate">
              Chat Roblox · Sebelum Mutualan
            </p>
            <p className="text-[11px] text-[#C9BCE8]/75 truncate">
              Angga &amp; Aca di map · Belum pindah ke Instagram
            </p>
          </div>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulangi</span>
          </button>
        </div>

        {/* Gelembung chat: Angga di KIRI, Aca di KANAN */}
        <div className="p-5 space-y-3.5 min-h-[250px] flex flex-col justify-end">
          <AnimatePresence initial={false}>
            {JEALOUSY_CHAT_MESSAGES.slice(0, visibleCount).map((msg, idx) => {
              const isAngga = msg.sender === 'Angga';
              const isLatest = idx === visibleCount - 1;
              const displayedText = isLatest ? msg.text.slice(0, lastBubbleChars) : msg.text;
              const isTypingCurrent = isLatest && lastBubbleChars < msg.text.length;

              return (
                <div key={msg.id} className="space-y-2.5">
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.28 }}
                    className={`flex flex-col ${isAngga ? 'items-start' : 'items-end'}`}
                  >
                    <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">
                      {isAngga ? 'Angga' : 'Aca (kamu)'}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isAngga
                          ? 'rounded-bl-sm bg-[#F2B8CF]/20 text-[#FFF9FC] border border-[#F2B8CF]/45'
                          : 'rounded-br-sm bg-[#10182C]/95 text-[#FFF9FC] border border-[#C9BCE8]/30'
                      }`}
                    >
                      <p>
                        {displayedText}
                        {isTypingCurrent && (
                          <span
                            aria-hidden="true"
                            className="inline-block w-0.5 h-[1em] ml-0.5 align-middle bg-[#F2B8CF] animate-pulse"
                          />
                        )}
                      </p>
                    </div>
                  </motion.div>

                  {msg.id === 'jm-2' && showReflectionNote && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="rounded-xl bg-[#10182C]/65 border border-[#C9BCE8]/15 px-4 py-3 text-xs text-[#C9BCE8]/90 leading-relaxed italic"
                    >
                      Jawabanmu sederhana, tapi justru membuatku berpikir. Memang benar, kita
                      bahkan belum mutualan waktu itu.
                    </motion.p>
                  )}
                </div>
              );
            })}
          </AnimatePresence>

          {typingSender && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`flex flex-col ${typingSender === 'Angga' ? 'items-start' : 'items-end'}`}
            >
              <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">
                {typingSender === 'Angga' ? 'Angga' : 'Aca (kamu)'}
              </span>
              <div
                className={`rounded-2xl px-3.5 py-2 text-xs italic ${
                  typingSender === 'Angga'
                    ? 'rounded-bl-sm bg-[#F2B8CF]/20 border border-[#F2B8CF]/35 text-[#F2B8CF]'
                    : 'rounded-br-sm bg-[#10182C]/80 border border-[#C9BCE8]/25 text-[#C9BCE8]'
                }`}
              >
                {typingSender} lagi ngetik...
              </div>
            </motion.div>
          )}
        </div>

        {/* Footer kontrol chat */}
        <div className="px-5 py-3.5 border-t border-[#C9BCE8]/15 bg-[#10182C]/45 flex items-center justify-between gap-3">
          <span className="text-xs text-[#C9BCE8]/75 tabular-nums">
            {visibleCount} / {JEALOUSY_CHAT_MESSAGES.length} pesan
          </span>
          {!allShown ? (
            <button
              type="button"
              onClick={handleNextMessage}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#F2B8CF] text-[#10182C] text-xs font-semibold hover:bg-[#FFF9FC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Pesan berikutnya</span>
            </button>
          ) : (
            <span className="text-xs text-[#F2B8CF]">Obrolan di Roblox</span>
          )}
        </div>
      </div>
    </div>
  );
}

interface InstagramDMChatCardProps {
  subtitle: string;
  messages: ChatBubbleItem[];
  footerLabel?: string;
  postChatNote?: string;
  onAllMessagesComplete?: () => void;
}

export function InstagramDMChatCard({
  subtitle,
  messages,
  footerLabel = 'DM Instagram',
  postChatNote,
  onAllMessagesComplete,
}: InstagramDMChatCardProps) {
  const [visibleCount, setVisibleCount] = useState(1);
  const [typingSender, setTypingSender] = useState<'Al' | 'Aca' | null>(null);
  const [lastBubbleChars, setLastBubbleChars] = useState(0);
  const threadRef = useRef<HTMLDivElement | null>(null);

  const activeLastMsg = messages[visibleCount - 1];
  const lastBubbleDone = !activeLastMsg || lastBubbleChars >= activeLastMsg.text.length;
  const allShown = visibleCount >= messages.length && lastBubbleDone;

  useEffect(() => {
    if (allShown) {
      onAllMessagesComplete?.();
    }
  }, [allShown, onAllMessagesComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisibleCount(messages.length);
      setTypingSender(null);
      setLastBubbleChars(messages[messages.length - 1]?.text.length ?? 0);
      return;
    }

    if (!activeLastMsg) return;
    if (lastBubbleChars < activeLastMsg.text.length) {
      const charDelay = activeLastMsg.slowEmotional ? 65 : 28;
      const charTimer = window.setTimeout(() => {
        setLastBubbleChars((prev) => prev + 1);
      }, charDelay);
      return () => window.clearTimeout(charTimer);
    }

    if (visibleCount < messages.length) {
      const nextMsg = messages[visibleCount];
      setTypingSender(nextMsg.sender);
      const typingDelay = nextMsg.slowEmotional ? 1250 : 650;
      const nextTimer = window.setTimeout(() => {
        setTypingSender(null);
        setLastBubbleChars(0);
        setVisibleCount((prev) => prev + 1);
      }, typingDelay);
      return () => window.clearTimeout(nextTimer);
    }
  }, [visibleCount, lastBubbleChars, activeLastMsg, messages]);

  useEffect(() => {
    const el = threadRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [visibleCount, typingSender, lastBubbleChars]);

  const handleNextMessage = () => {
    setTypingSender(null);
    if (!lastBubbleDone && activeLastMsg) {
      setLastBubbleChars(activeLastMsg.text.length);
      return;
    }
    const nextIdx = Math.min(visibleCount + 1, messages.length);
    setVisibleCount(nextIdx);
    setLastBubbleChars(messages[nextIdx - 1]?.text.length ?? 0);
  };

  const handleReplay = () => {
    setTypingSender(null);
    setVisibleCount(1);
    setLastBubbleChars(0);
  };

  return (
    <div className="rounded-2xl bg-[#1B2742]/90 border border-[#F2B8CF]/25 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] max-w-md mx-auto w-full">
      {/* Header DM Instagram */}
      <div className="px-5 py-3.5 border-b border-[#C9BCE8]/15 bg-[#10182C]/75 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F2B8CF] to-[#C9BCE8] text-[#10182C] flex items-center justify-center shrink-0">
            <Heart className="w-4 h-4 fill-[#10182C]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#FFF9FC] truncate">Al</p>
            <p className="text-[11px] text-[#D99BB7] truncate">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ulangi</span>
        </button>
      </div>

      {/* Gelembung DM (Al di KIRI, Aca di KANAN) */}
      <div
        ref={threadRef}
        className="p-5 space-y-3.5 min-h-[280px] max-h-[400px] overflow-y-auto flex flex-col bg-gradient-to-b from-[#10182C]/45 to-[#1B2742]/45"
      >
        <div className="mt-auto space-y-3.5">
          <AnimatePresence initial={false}>
            {messages.slice(0, visibleCount).map((msg, idx) => {
              const isAl = msg.sender === 'Al';
              const isLatest = idx === visibleCount - 1;
              const displayedText = isLatest ? msg.text.slice(0, lastBubbleChars) : msg.text;
              const isTypingCurrent = isLatest && lastBubbleChars < msg.text.length;

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: msg.slowEmotional ? 12 : 8, scale: msg.slowEmotional ? 0.96 : 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: msg.slowEmotional ? 0.6 : 0.25,
                    ease: msg.slowEmotional ? 'easeOut' : undefined,
                  }}
                  className="space-y-2.5"
                >
                  {msg.contextBefore && (
                    <p className="text-[11px] text-[#C9BCE8]/75 text-center italic px-3 py-1 leading-relaxed">
                      {msg.contextBefore}
                    </p>
                  )}
                  <div className={`flex flex-col ${isAl ? 'items-start' : 'items-end'}`}>
                    <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">
                      {isAl ? 'Al' : 'Aca'}
                    </span>
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isAl
                          ? `bg-[#F2B8CF] text-[#10182C] font-medium rounded-bl-sm ${
                              msg.slowEmotional
                                ? 'shadow-[0_0_24px_rgba(242,184,207,0.3)] ring-1 ring-[#FFF9FC]/40'
                                : ''
                            }`
                          : 'bg-[#10182C] text-[#FFF9FC] border border-[#C9BCE8]/30 rounded-br-sm'
                      }`}
                    >
                      <span>
                        {displayedText}
                        {isTypingCurrent && (
                          <span
                            aria-hidden="true"
                            className={`inline-block w-0.5 h-[1em] ml-0.5 align-middle animate-pulse ${
                              isAl ? 'bg-[#10182C]' : 'bg-[#F2B8CF]'
                            }`}
                          />
                        )}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {typingSender && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`flex flex-col ${typingSender === 'Al' ? 'items-start' : 'items-end'}`}
            >
              <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">
                {typingSender === 'Al' ? 'Al' : 'Aca'}
              </span>
              <div
                className={`rounded-2xl px-3.5 py-2 text-xs italic ${
                  typingSender === 'Al'
                    ? 'rounded-bl-sm bg-[#F2B8CF]/20 border border-[#F2B8CF]/35 text-[#F2B8CF]'
                    : 'rounded-br-sm bg-[#10182C]/80 border border-[#C9BCE8]/25 text-[#C9BCE8]'
                }`}
              >
                {typingSender} lagi ngetik...
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Kontrol & catatan */}
      <div className="px-5 py-3.5 border-t border-[#C9BCE8]/15 bg-[#10182C]/55 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-[#C9BCE8]/75 tabular-nums">
            {visibleCount} / {messages.length} pesan
          </span>
          {!allShown ? (
            <button
              type="button"
              onClick={handleNextMessage}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#F2B8CF] text-[#10182C] text-xs font-semibold hover:bg-[#FFF9FC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Pesan berikutnya</span>
            </button>
          ) : (
            <span className="text-xs text-[#F2B8CF]">{footerLabel}</span>
          )}
        </div>

        {allShown && postChatNote && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-xl bg-[#1B2742]/80 border border-[#C9BCE8]/15 p-3.5 text-xs text-[#FFF9FC]/85 leading-relaxed"
          >
            {postChatNote}
          </motion.p>
        )}
      </div>
    </div>
  );
}

interface RobloxToInstagramTransitionSceneProps {
  onReachInstagram?: () => void;
}

export function RobloxToInstagramTransitionScene({
  onReachInstagram,
}: RobloxToInstagramTransitionSceneProps = {}) {
  const [stage, setStage] = useState<'roblox' | 'whatsapp' | 'instagram'>('roblox');

  useEffect(() => {
    if (stage !== 'instagram' || !onReachInstagram) return;
    const timer = window.setTimeout(() => {
      onReachInstagram();
    }, 950);
    return () => window.clearTimeout(timer);
  }, [stage, onReachInstagram]);

  const handleAdvance = () => {
    if (stage === 'instagram' && onReachInstagram) {
      onReachInstagram();
      return;
    }
    setStage((prev) =>
      prev === 'roblox' ? 'whatsapp' : prev === 'whatsapp' ? 'instagram' : 'roblox',
    );
  };

  const progressWidth = stage === 'roblox' ? '28%' : stage === 'whatsapp' ? '62%' : '100%';

  return (
    <div className="rounded-2xl bg-[#1B2742]/90 border border-[#F2B8CF]/25 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
      {/* Header transisi */}
      <div className="px-5 py-3.5 border-b border-[#C9BCE8]/15 bg-[#10182C]/70 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#F2B8CF] truncate">
            Perpindahan Komunikasi
          </p>
          <p className="text-[11px] text-[#C9BCE8]/75 truncate">
            Dari Roblox menuju Instagram
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStage('roblox')}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ulangi</span>
        </button>
      </div>

      {/* Pilihan tahapan */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#10182C]/75 border border-[#C9BCE8]/15">
          <button
            type="button"
            onClick={() => setStage('roblox')}
            className={`flex-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              stage === 'roblox'
                ? 'bg-[#1B2742] text-[#FFF9FC]'
                : 'text-[#C9BCE8]/70 hover:text-[#FFF9FC]'
            }`}
          >
            Roblox
          </button>
          <button
            type="button"
            onClick={() => setStage('whatsapp')}
            className={`flex-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              stage === 'whatsapp'
                ? 'bg-[#1B2742] text-[#FFF9FC]'
                : 'text-[#C9BCE8]/70 hover:text-[#FFF9FC]'
            }`}
          >
            Rencana WhatsApp
          </button>
          <button
            type="button"
            onClick={() => setStage('instagram')}
            className={`flex-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              stage === 'instagram'
                ? 'bg-[#F2B8CF] text-[#10182C] font-semibold'
                : 'text-[#C9BCE8]/70 hover:text-[#FFF9FC]'
            }`}
          >
            Instagram
          </button>
        </div>

        {/* Bar progres transisi */}
        <div className="h-1.5 rounded-full bg-[#10182C]/80 overflow-hidden">
          <motion.div
            initial={false}
            animate={{ width: progressWidth }}
            transition={{ duration: 0.45 }}
            className="h-full bg-gradient-to-r from-[#C9BCE8] to-[#F2B8CF]"
          />
        </div>

        {/* Visual tahap aktif */}
        <div className="rounded-xl bg-[#10182C]/80 border border-[#C9BCE8]/15 p-5 min-h-[168px] flex flex-col justify-between gap-4">
          <AnimatePresence mode="wait">
            {stage === 'roblox' && (
              <motion.div
                key="tr-roblox"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-2.5"
              >
                <div className="flex items-center gap-2.5 text-[#C9BCE8]">
                  <Compass className="w-4 h-4 text-[#F2B8CF]" />
                  <span className="text-xs font-medium uppercase tracking-wider">
                    Di Dalam Game · Roblox
                  </span>
                </div>
                <h3 className="font-serif text-xl text-[#FFF9FC]">
                  Awalnya Hanya Bertemu di Map
                </h3>
                <p className="text-sm text-[#FFF9FC]/85 leading-relaxed">
                  Sebelum mutualan, semua obrolan kita hanya terjadi saat sama-sama sedang online
                  dan bermain di Roblox.
                </p>
              </motion.div>
            )}

            {stage === 'whatsapp' && (
              <motion.div
                key="tr-wa"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-2.5"
              >
                <div className="flex items-center gap-2.5 text-[#C9BCE8]">
                  <MessageCircle className="w-4 h-4 text-[#C9BCE8]" />
                  <span className="text-xs font-medium uppercase tracking-wider">
                    Rencana Awal · WhatsApp
                  </span>
                </div>
                <h3 className="font-serif text-xl text-[#FFF9FC]">
                  Sempat Berencana Lewat WhatsApp
                </h3>
                <p className="text-sm text-[#FFF9FC]/85 leading-relaxed">
                  Awalnya kita sempat berencana saling mutualan melalui WhatsApp, tetapi rencana
                  itu akhirnya berubah.
                </p>
              </motion.div>
            )}

            {stage === 'instagram' && (
              <motion.div
                key="tr-ig"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.25 }}
                className="space-y-2.5"
              >
                <div className="flex items-center gap-2.5 text-[#F2B8CF]">
                  <AtSign className="w-4 h-4" />
                  <span className="text-xs font-medium uppercase tracking-wider">
                    Tempat Baru · Instagram
                  </span>
                </div>
                <h3 className="font-serif text-xl text-[#FFF9FC]">
                  Akhirnya Memilih Instagram
                </h3>
                <p className="text-sm text-[#FFF9FC]/85 leading-relaxed">
                  Kita saling mengikuti di Instagram dan akhirnya punya tempat untuk terus
                  mengobrol di luar game.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#C9BCE8]/10">
            <span className="text-xs text-[#C9BCE8]/75">
              {stage === 'roblox'
                ? 'Langkah 1 dari 3'
                : stage === 'whatsapp'
                  ? 'Langkah 2 dari 3'
                  : 'Langkah 3 dari 3 · Pindah ke Instagram'}
            </span>
            <button
              type="button"
              onClick={handleAdvance}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#F2B8CF] text-[#10182C] text-xs font-semibold hover:bg-[#FFF9FC] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>
                {stage === 'roblox'
                  ? 'Rencana Awal'
                  : stage === 'whatsapp'
                    ? 'Lanjut ke Instagram'
                    : onReachInstagram
                      ? 'Buka DM Instagram'
                      : 'Putar Ulang'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MorningNightLoopScene() {
  const habits = [
    { num: '01', text: 'Mengucapkan selamat pagi' },
    { num: '02', text: 'Menanyakan kabar' },
    { num: '03', text: 'Mengingatkan sarapan' },
    { num: '04', text: 'Menyemangati aktivitas masing-masing' },
    { num: '05', text: 'Mengucapkan selamat malam' },
  ];

  return (
    <div className="rounded-2xl bg-[#1B2742]/90 border border-[#C9BCE8]/20 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
      <div className="px-5 py-3.5 border-b border-[#C9BCE8]/15 bg-[#10182C]/70 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#F2B8CF]/15 border border-[#F2B8CF]/35 flex items-center justify-center text-[#F2B8CF]">
            <Sun className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#FFF9FC]">DM Instagram · Kebiasaan Harian</p>
            <p className="text-[11px] text-[#C9BCE8]/75">Al &amp; Aca · Dari pagi sampai malam</p>
          </div>
        </div>
        <span className="text-xs text-[#D99BB7]">Berulang setiap hari</span>
      </div>

      <div className="p-5 sm:p-6 space-y-3">
        {habits.map((item) => (
          <div
            key={item.num}
            className="flex items-center gap-3.5 rounded-xl bg-[#10182C]/65 border border-[#C9BCE8]/15 px-4 py-3"
          >
            <span className="text-xs font-mono tabular-nums text-[#F2B8CF] shrink-0">
              {item.num}
            </span>
            <span className="text-sm text-[#FFF9FC]/90">{item.text}</span>
          </div>
        ))}
      </div>

      <div className="px-5 py-3.5 border-t border-[#C9BCE8]/15 bg-[#10182C]/55 flex items-center justify-between gap-3 text-xs text-[#C9BCE8]/80">
        <span>Morning, morning, morning</span>
        <span className="text-[#F2B8CF]">Sampai good night</span>
      </div>
    </div>
  );
}

const KABAR_SEBELUM_MAIN_MESSAGES: ChatBubbleItem[] = [
  { id: 'ksm-1', sender: 'Al', text: 'Maaf ya Ca, tadi aku lupa izin.' },
];

export function KabarSebelumMainScene() {
  return (
    <div className="space-y-4">
      <InstagramDMChatCard
        key="ig-kabar-main"
        subtitle="DM Instagram · Saling memberi kabar sebelum main"
        messages={KABAR_SEBELUM_MAIN_MESSAGES}
        footerLabel="Bentuk perhatian"
      />

      <div className="rounded-2xl bg-[#1B2742]/90 border border-[#C9BCE8]/20 p-5 space-y-3 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#C9BCE8]/15 border border-[#C9BCE8]/30 flex items-center justify-center text-[#F2B8CF] shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#FFF9FC]">Notifikasi Roblox</p>
            <p className="text-[11px] text-[#C9BCE8]/75">
              Aktivitas bermain Al diperhatikan Aca lewat notifikasi
            </p>
          </div>
        </div>
        <p className="text-xs text-[#FFF9FC]/85 leading-relaxed">
          Bukan karena kewajiban atau aturan yang memaksa, tapi sebagai kebiasaan kecil saling
          memberi kabar dan memperhatikan aktivitas satu sama lain.
        </p>
      </div>
    </div>
  );
}

export function BocilJokeChatScene() {
  const [showReply, setShowReply] = useState(false);

  return (
    <div className="rounded-2xl bg-[#1B2742]/90 border border-[#F2B8CF]/25 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
      {/* Header momen jam 10 malam */}
      <div className="px-5 py-3.5 border-b border-[#C9BCE8]/15 flex items-center justify-between gap-4 bg-[#10182C]/65">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#F2B8CF] truncate">
            Inside Joke · Waktu Pamitan
          </p>
          <p className="text-[11px] text-[#C9BCE8]/75 truncate">
            Momen sekitar jam 10 malam
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowReply(false)}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ulangi</span>
        </button>
      </div>

      {/* Gelembung chat: Aca di KANAN, Al di KIRI */}
      <div className="p-5 space-y-4 min-h-[210px] flex flex-col justify-end">
        {/* Aca (KANAN) */}
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-end"
        >
          <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">Aca (kamu)</span>
          <div className="max-w-[85%] rounded-2xl rounded-br-sm px-4 py-2.5 text-sm bg-[#10182C]/95 text-[#FFF9FC] border border-[#C9BCE8]/30 leading-relaxed">
            Kamu bocil.
          </div>
        </motion.div>

        {/* Al (KIRI) dengan efek lucu */}
        <AnimatePresence>
          {showReply && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.88, rotate: -2 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: [0, -1.5, 1.5, 0] }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{
                duration: 0.45,
                type: 'spring',
                stiffness: 260,
                damping: 16,
              }}
              className="flex flex-col items-start relative"
            >
              <span className="text-[11px] text-[#C9BCE8]/70 mb-1 px-1">Al</span>
              <div className="relative max-w-[85%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm bg-[#F2B8CF] text-[#10182C] font-semibold leading-relaxed shadow-[0_8px_24px_rgba(242,184,207,0.28)]">
                Bocilnya kamu.
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 4, scale: 0.6 }}
                  animate={{ opacity: [0, 1, 0], y: -18, scale: 1.1 }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  className="absolute -top-3 -right-3 text-xs select-none pointer-events-none"
                >
                  ♡
                </motion.span>
              </div>
              <span className="text-[11px] italic text-[#D99BB7]/90 mt-1.5 px-1">
                Jawaban wajib tiap dibilang bocil.
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer interaksi & catatan waktu */}
      <div className="px-5 py-3.5 border-t border-[#C9BCE8]/15 bg-[#10182C]/50 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] text-[#C9BCE8]/75 tabular-nums">
          21.00 main bareng · 22.00 pamit keluar
        </span>

        {!showReply ? (
          <button
            type="button"
            onClick={() => setShowReply(true)}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#F2B8CF] text-[#10182C] text-xs font-semibold hover:bg-[#FFF9FC] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Lihat balasan Al</span>
          </button>
        ) : (
          <span className="text-xs text-[#F2B8CF]">Candaan khas kita</span>
        )}
      </div>
    </div>
  );
}
