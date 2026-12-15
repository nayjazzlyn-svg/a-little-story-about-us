import { motion } from 'motion/react';
import { Heart, MailOpen } from 'lucide-react';
import { useState } from 'react';

interface EnvelopeOpeningProps {
  onStartReading?: () => void;
  onOpenComplete: () => void;
}

export function EnvelopeOpening({ onStartReading, onOpenComplete }: EnvelopeOpeningProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    onStartReading?.();
    setIsOpening(true);
    window.setTimeout(() => {
      onOpenComplete();
    }, 1350);
  };

  return (
    <section className="relative z-10 min-h-[calc(100vh-80px)] flex items-center justify-center px-4 sm:px-6 py-10">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Intro editorial kiri */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 text-center lg:text-left space-y-6"
        >
          <p className="text-xs tracking-widest uppercase text-[#D99BB7]">
            Dari Al, untuk Aca
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#FFF9FC] leading-[1.12]">
            Hai, Aca.
          </h1>

          <div className="space-y-3 text-base sm:text-lg text-[#FFF9FC]/90 leading-relaxed max-w-xl mx-auto lg:mx-0">
            <p>Ada cerita kecil yang pengen aku kasih buat kamu baca.</p>
            <p className="text-[#C9BCE8]">
              Mungkin kamu nggak nyangka bakal dapet ini, tapi aku harap kamu mau baca sampai akhir ya.
            </p>
          </div>

          <div className="pt-2 flex justify-center lg:justify-start">
            <button
              type="button"
              onClick={handleOpen}
              disabled={isOpening}
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 rounded-xl bg-[#F2B8CF] text-[#10182C] font-semibold text-sm sm:text-base shadow-[0_12px_36px_rgba(242,184,207,0.28)] hover:bg-[#FFF9FC] active:scale-[0.98] transition-all duration-200 disabled:opacity-75 cursor-pointer whitespace-nowrap"
            >
              <MailOpen className="w-4 h-4" />
              <span>{isOpening ? 'Membuka surat...' : 'Buka Suratku ♡'}</span>
            </button>
          </div>
        </motion.div>

        {/* Amplop interaktif kanan */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.12 }}
          className="lg:col-span-6 flex items-center justify-center"
        >
          <div className="relative w-full max-w-[380px] sm:max-w-[420px] pt-14 pb-6">
            <div
              aria-hidden="true"
              className="absolute inset-x-8 top-12 bottom-4 rounded-full bg-[#F2B8CF]/15 blur-2xl"
            />

            <div
              onClick={handleOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpen();
                }
              }}
              aria-label="Buka surat dari Al untuk Aca"
              className="relative mx-auto w-full h-[240px] sm:h-[260px] rounded-2xl bg-[#1B2742] border border-[#F2B8CF]/25 shadow-[0_24px_60px_rgba(0,0,0,0.45)] cursor-pointer select-none overflow-visible group"
            >
              {/* Kartu surat yang naik perlahan */}
              <motion.div
                initial={false}
                animate={
                  isOpening
                    ? { y: -115, opacity: 1, scale: 1 }
                    : { y: -10, opacity: 0.96, scale: 0.96 }
                }
                transition={{
                  duration: 0.85,
                  delay: isOpening ? 0.25 : 0,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute inset-x-5 top-4 bottom-4 rounded-xl bg-[#FFF9FC] text-[#10182C] p-5 sm:p-6 shadow-lg flex flex-col justify-between z-10 border border-[#D99BB7]/30"
              >
                <div className="space-y-1.5">
                  <p className="text-[11px] tracking-wider uppercase text-[#D99BB7] font-semibold">
                    Cerita Kecil Tentang Kita
                  </p>
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-[#10182C]">
                    Buat Aca,
                  </p>
                  <p className="text-xs sm:text-sm text-[#1B2742]/80 leading-relaxed">
                    Semua cerita di dalam surat ini dimulai dari satu pertemuan random yang nggak aku duga...
                  </p>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#1B2742]/60 pt-2 border-t border-[#D99BB7]/25">
                  <span>Dari Al</span>
                  <span>Bagian 01 menanti</span>
                </div>
              </motion.div>

              {/* Badan amplop */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl overflow-hidden z-20 pointer-events-none"
              >
                <div
                  className="absolute inset-0 bg-gradient-to-br from-[#233254] to-[#17223B]"
                  style={{
                    clipPath: 'polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)',
                  }}
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-full bg-[#1B2742]/95 border-t border-[#F2B8CF]/15"
                  style={{
                    clipPath: 'polygon(0 100%, 50% 48%, 100% 100%)',
                  }}
                />
              </div>

              {/* Tutup amplop */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={isOpening ? { rotateX: 180, zIndex: 5 } : { rotateX: 0, zIndex: 30 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                className="absolute inset-x-0 top-0 h-[145px] sm:h-[156px] pointer-events-none"
              >
                <div
                  className="w-full h-full rounded-t-2xl bg-gradient-to-b from-[#283960] to-[#1D2B4A] border-t border-x border-[#F2B8CF]/30 shadow-md"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  }}
                />
              </motion.div>

              {/* Segel lilin hati */}
              <motion.div
                initial={false}
                animate={isOpening ? { scale: 0.7, opacity: 0 } : { scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="absolute left-1/2 top-[118px] sm:top-[126px] -translate-x-1/2 -translate-y-1/2 z-40 w-12 h-12 rounded-full bg-[#D99BB7] border-2 border-[#FFF9FC]/40 shadow-[0_6px_18px_rgba(217,155,183,0.45)] flex items-center justify-center group-hover:scale-105 transition-transform"
              >
                <Heart className="w-5 h-5 text-[#10182C] fill-[#10182C]" />
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
