import { motion } from 'motion/react';
import { ArrowLeft, Heart } from 'lucide-react';

interface FinalQuestionProps {
  onChooseYes: () => void;
  onChooseNotReady: () => void;
  onBack: () => void;
}

export function FinalQuestion({
  onChooseYes,
  onChooseNotReady,
  onBack,
}: FinalQuestionProps) {
  return (
    <section className="relative z-10 min-h-[calc(100vh-80px)] flex items-center justify-center px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative max-w-3xl w-full rounded-3xl bg-[#1B2742]/80 border border-[#F2B8CF]/30 p-7 sm:p-12 text-center shadow-[0_30px_90px_rgba(0,0,0,0.45)] overflow-hidden"
      >
        {/* Cahaya lembut soft pink */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[260px] rounded-full bg-[#F2B8CF]/18 blur-3xl"
        />

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F2B8CF]/15 border border-[#F2B8CF]/35 mx-auto">
            <Heart className="w-5 h-5 text-[#F2B8CF] fill-[#F2B8CF]" />
          </div>

          <div className="space-y-2 text-sm sm:text-base text-[#C9BCE8]">
            <p>Setelah semua momen kecil yang udah kita lewatin...</p>
            <p>Ada satu hal yang pengen aku tanyain langsung ke kamu.</p>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold text-[#FFF9FC] leading-[1.15]">
            Aca, mau nggak kamu jadi pacar aku?
          </h2>

          <p className="text-base sm:text-lg text-[#F2B8CF]/95 max-w-xl mx-auto leading-relaxed">
            Aku pengen nyoba jalanin hubungan yang lebih dari sekadar teman bareng kamu.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4">
            <button
              type="button"
              onClick={onChooseYes}
              className="inline-flex items-center justify-center min-h-[52px] px-8 py-3.5 rounded-xl bg-[#F2B8CF] text-[#10182C] font-semibold text-base shadow-[0_12px_32px_rgba(242,184,207,0.3)] hover:bg-[#FFF9FC] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              Iya, aku mau ❤️
            </button>

            <button
              type="button"
              onClick={onChooseNotReady}
              className="inline-flex items-center justify-center min-h-[52px] px-8 py-3.5 rounded-xl bg-[#10182C]/85 border border-[#C9BCE8]/35 text-[#FFF9FC] font-medium text-base hover:border-[#F2B8CF]/60 hover:bg-[#10182C] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              Aku belum mau, tapi...
            </button>
          </div>

          <div className="pt-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs text-[#C9BCE8]/75 hover:text-[#FFF9FC] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Baca ulang Chapter 11</span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
