import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Heart, Loader2 } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { FIELD_LIMITS } from '../firebase';
import { submitLetterResponse } from '../services/responseService';
import type { NotReadyDraft, SubmittedReceipt, YesDraft } from '../types/story';

interface YesResponseFlowProps {
  abunReply: string;
  draft: YesDraft;
  onChangeDraft: (next: YesDraft) => void;
  submittedReceipt: SubmittedReceipt | null;
  onSubmitted: (receipt: SubmittedReceipt) => void;
  onBack: () => void;
}

export function YesResponseFlow({
  abunReply,
  draft,
  onChangeDraft,
  submittedReceipt,
  onSubmitted,
  onBack,
}: YesResponseFlowProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.62 },
        colors: ['#F2B8CF', '#D99BB7', '#C9BCE8', '#FFF9FC'],
      });
    }, 180);

    return () => window.clearTimeout(timer);
  }, []);

  const isAlreadyDelivered = submittedReceipt?.choice === 'YES';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isAlreadyDelivered) return;

    setErrorMsg(null);
    const hasAnyInput =
      draft.wishlist.trim().length > 0 ||
      draft.firstActivity.trim().length > 0 ||
      draft.personalMessage.trim().length > 0;

    if (!hasAnyInput) {
      setErrorMsg('Tulis minimal satu wishlist, rencana pertama, atau pesan singkat buat aku ya.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitLetterResponse({
        abunReply,
        choice: 'YES',
        wishlist: draft.wishlist,
        firstActivity: draft.firstActivity,
        personalMessage: draft.personalMessage,
      });

      confetti({
        particleCount: 55,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#F2B8CF', '#C9BCE8', '#FFF9FC'],
      });

      onSubmitted({
        responseId: result.responseId,
        choice: 'YES',
        submittedAtIso: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Failed to submit YES response:', err);
      setErrorMsg(
        'Jawabannya belum berhasil terkirim sekarang. Tulisan kamu masih aman tersimpan di sini, coba kirim lagi sebentar ya.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-10 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="rounded-3xl bg-[#1B2742]/85 border border-[#F2B8CF]/30 p-6 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.4)] space-y-8"
      >
        <div className="text-center space-y-3">
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FFF9FC]">
            SERIUS... BENERAN NIH? 🥹❤️
          </h2>
          <p className="text-sm sm:text-base text-[#C9BCE8] leading-relaxed max-w-lg mx-auto">
            Makasih banyak ya udah mau kasih kita kesempatan. Semoga kita bisa bikin banyak kenangan seru bareng setelah ini.
          </p>
        </div>

        {isAlreadyDelivered ? (
          <div className="rounded-2xl bg-[#10182C]/80 border border-[#F2B8CF]/35 p-6 sm:p-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[#F2B8CF] mx-auto" />
            <p className="font-serif text-2xl sm:text-3xl text-[#FFF9FC]">
              Jawaban kamu udah terkirim. Makasih banyak ya, Aca! ♡
            </p>
            <p className="text-xs text-[#C9BCE8]/80">
              Semua wishlist dan pesan kamu udah aman sampai ke aku.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Wishlist Kita */}
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#F2B8CF]">
                Wishlist Kita
              </p>
              <label htmlFor="aca-wishlist" className="block text-sm font-medium text-[#FFF9FC]">
                Kamu pengen kita ngapain aja bareng nanti?
              </label>
              <textarea
                id="aca-wishlist"
                rows={4}
                maxLength={FIELD_LIMITS.wishlistMax}
                value={draft.wishlist}
                onChange={(e) => onChangeDraft({ ...draft, wishlist: e.target.value })}
                placeholder="Tulis wishlist kamu di sini..."
                className="w-full rounded-xl bg-[#10182C]/90 border border-[#C9BCE8]/25 px-4 py-3 text-sm text-[#FFF9FC] placeholder:text-[#C9BCE8]/45 focus:outline-none focus:border-[#F2B8CF] transition-colors resize-y"
              />
              <p className="text-[11px] text-[#C9BCE8]/60 text-right tabular-nums">
                {draft.wishlist.length} / {FIELD_LIMITS.wishlistMax}
              </p>
            </div>

            {/* Rencana Pertama */}
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#F2B8CF]">
                Rencana Pertama Kita
              </p>
              <label htmlFor="aca-first-plan" className="block text-sm font-medium text-[#FFF9FC]">
                Hal pertama apa yang paling pengen kamu lakuin bareng aku?
              </label>
              <input
                id="aca-first-plan"
                type="text"
                maxLength={FIELD_LIMITS.firstActivityMax}
                value={draft.firstActivity}
                onChange={(e) => onChangeDraft({ ...draft, firstActivity: e.target.value })}
                placeholder="Misalnya main bareng, jalan bareng, atau nongkrong santai..."
                className="w-full min-h-[46px] rounded-xl bg-[#10182C]/90 border border-[#C9BCE8]/25 px-4 py-3 text-sm text-[#FFF9FC] placeholder:text-[#C9BCE8]/45 focus:outline-none focus:border-[#F2B8CF] transition-colors"
              />
            </div>

            {/* Pesan Pribadi */}
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#F2B8CF]">
                Pesan Kecil Buat Aku
              </p>
              <label htmlFor="aca-personal-msg" className="block text-sm font-medium text-[#FFF9FC]">
                Ada yang pengen kamu sampein ke aku?
              </label>
              <textarea
                id="aca-personal-msg"
                rows={3}
                maxLength={FIELD_LIMITS.personalMessageMax}
                value={draft.personalMessage}
                onChange={(e) => onChangeDraft({ ...draft, personalMessage: e.target.value })}
                placeholder="Tulis apa aja yang ada di pikiran kamu..."
                className="w-full rounded-xl bg-[#10182C]/90 border border-[#C9BCE8]/25 px-4 py-3 text-sm text-[#FFF9FC] placeholder:text-[#C9BCE8]/45 focus:outline-none focus:border-[#F2B8CF] transition-colors resize-y"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-rose-500/15 border border-rose-300/35 px-4 py-3 text-xs sm:text-sm text-[#FFF9FC]"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onBack}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#10182C]/75 border border-[#C9BCE8]/25 text-sm text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#F2B8CF] text-[#10182C] font-semibold text-sm sm:text-base hover:bg-[#FFF9FC] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4 fill-[#10182C]" />
                    <span>Kirim Jawabanku ♡</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </section>
  );
}

interface NotReadyResponseFlowProps {
  abunReply: string;
  draft: NotReadyDraft;
  onChangeDraft: (next: NotReadyDraft) => void;
  submittedReceipt: SubmittedReceipt | null;
  onSubmitted: (receipt: SubmittedReceipt) => void;
  onBack: () => void;
}

export function NotReadyResponseFlow({
  abunReply,
  draft,
  onChangeDraft,
  submittedReceipt,
  onSubmitted,
  onBack,
}: NotReadyResponseFlowProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAlreadyDelivered = submittedReceipt?.choice === 'NOT_READY';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isAlreadyDelivered) return;

    setErrorMsg(null);
    if (!draft.notReadyResponse.trim()) {
      setErrorMsg('Tulis dulu pendapat atau keinginan kamu sebelum dikirim ya.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitLetterResponse({
        abunReply,
        choice: 'NOT_READY',
        notReadyResponse: draft.notReadyResponse,
        personalMessage: draft.personalMessage,
      });

      onSubmitted({
        responseId: result.responseId,
        choice: 'NOT_READY',
        submittedAtIso: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Failed to submit NOT_READY response:', err);
      setErrorMsg(
        'Jawabannya belum berhasil terkirim sekarang. Tulisan kamu masih aman di sini, coba kirim lagi sebentar ya.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-10 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="rounded-3xl bg-[#1B2742]/85 border border-[#C9BCE8]/25 p-6 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.4)] space-y-8"
      >
        <div className="text-center space-y-3">
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FFF9FC]">
            Nggak apa-apa kok, Aca.
          </h2>
          <p className="text-sm sm:text-base text-[#C9BCE8] leading-relaxed max-w-lg mx-auto">
            Perasaan kamu itu penting, dan aku pengen ngertiin kamu.
          </p>
        </div>

        {isAlreadyDelivered ? (
          <div className="rounded-2xl bg-[#10182C]/80 border border-[#C9BCE8]/35 p-6 sm:p-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[#C9BCE8] mx-auto" />
            <p className="font-serif text-2xl sm:text-3xl text-[#FFF9FC]">
              Makasih udah jujur sama aku, Aca. Aku beneran menghargai jawaban kamu.
            </p>
            <p className="text-xs text-[#C9BCE8]/80">
              Pesan kamu udah terkirim dengan aman ke aku.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="aca-not-ready-main"
                className="block text-sm sm:text-base font-medium text-[#FFF9FC]"
              >
                Menurut kamu, kita sebaiknya gimana ke depannya?
              </label>
              <textarea
                id="aca-not-ready-main"
                rows={6}
                required
                maxLength={FIELD_LIMITS.notReadyResponseMax}
                value={draft.notReadyResponse}
                onChange={(e) =>
                  onChangeDraft({ ...draft, notReadyResponse: e.target.value })
                }
                placeholder="Tulis apa yang kamu inginkan. Apakah kamu ingin tetap berteman, mengenal aku lebih jauh, atau ada hal lain yang ingin kamu sampaikan? Aku ingin mendengarnya."
                className="w-full rounded-xl bg-[#10182C]/90 border border-[#C9BCE8]/25 px-4 py-3.5 text-sm text-[#FFF9FC] placeholder:text-[#C9BCE8]/50 focus:outline-none focus:border-[#F2B8CF] transition-colors resize-y leading-relaxed"
              />
              <p className="text-[11px] text-[#C9BCE8]/60 text-right tabular-nums">
                {draft.notReadyResponse.length} / {FIELD_LIMITS.notReadyResponseMax}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="aca-not-ready-extra" className="block text-sm font-medium text-[#FFF9FC]">
                Ada lagi yang pengen kamu kasih tau ke aku?{' '}
                <span className="text-[#C9BCE8]/70 font-normal">(opsional)</span>
              </label>
              <textarea
                id="aca-not-ready-extra"
                rows={3}
                maxLength={FIELD_LIMITS.personalMessageMax}
                value={draft.personalMessage}
                onChange={(e) =>
                  onChangeDraft({ ...draft, personalMessage: e.target.value })
                }
                placeholder="Catatan tambahan kalau ada..."
                className="w-full rounded-xl bg-[#10182C]/90 border border-[#C9BCE8]/25 px-4 py-3 text-sm text-[#FFF9FC] placeholder:text-[#C9BCE8]/45 focus:outline-none focus:border-[#F2B8CF] transition-colors resize-y"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-rose-500/15 border border-rose-300/35 px-4 py-3 text-xs sm:text-sm text-[#FFF9FC]"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={onBack}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#10182C]/75 border border-[#C9BCE8]/25 text-sm text-[#C9BCE8] hover:text-[#FFF9FC] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#C9BCE8] text-[#10182C] font-semibold text-sm sm:text-base hover:bg-[#FFF9FC] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <span>Kirim Jawabanku ♡</span>
                )}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </section>
  );
}
