import { useEffect, useState } from 'react';

interface TypingTextProps {
  paragraphs: string[];
  speedMs?: number;
  className?: string;
  paragraphClassName?: string;
  instant?: boolean;
  onComplete?: () => void;
}

export function TypingText({
  paragraphs,
  speedMs = 16,
  className = '',
  paragraphClassName = '',
  instant = false,
  onComplete,
}: TypingTextProps) {
  const joined = paragraphs.join('\n\n');
  const [visibleChars, setVisibleChars] = useState<number>(() => {
    if (instant) return joined.length;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return joined.length;
    }
    return 0;
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (instant || prefersReduced) {
      setVisibleChars(joined.length);
      onComplete?.();
      return;
    }

    setVisibleChars(0);
    const interval = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= joined.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, speedMs);

    return () => window.clearInterval(interval);
  }, [joined, speedMs, instant, onComplete]);

  useEffect(() => {
    if (visibleChars >= joined.length && joined.length > 0) {
      onComplete?.();
    }
  }, [visibleChars, joined.length, onComplete]);

  const isDone = visibleChars >= joined.length;
  const visibleSlice = joined.slice(0, visibleChars);
  const renderedParagraphs = visibleSlice.split('\n\n');

  return (
    <div className={className}>
      <div className="space-y-4">
        {renderedParagraphs.map((para, idx) => (
          <p key={idx} className={paragraphClassName}>
            {para}
            {!isDone && idx === renderedParagraphs.length - 1 && (
              <span
                aria-hidden="true"
                className="inline-block w-0.5 h-[1em] ml-1 align-middle bg-[#F2B8CF] animate-pulse"
              />
            )}
          </p>
        ))}
      </div>
      {!isDone && (
        <button
          type="button"
          onClick={() => setVisibleChars(joined.length)}
          className="mt-4 inline-flex items-center min-h-[36px] text-xs text-[#C9BCE8]/80 hover:text-[#F2B8CF] underline underline-offset-4 transition-colors cursor-pointer"
        >
          Tampilkan semua teks
        </button>
      )}
    </div>
  );
}
