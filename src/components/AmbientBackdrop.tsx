import { useMemo } from 'react';

interface AmbientBackdropProps {
  intensity?: 'calm' | 'emotional' | 'finale';
}

export function AmbientBackdrop({ intensity = 'calm' }: AmbientBackdropProps) {
  const stars = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: `${(i * 29 + 7) % 98}%`,
        top: `${(i * 19 + 11) % 92}%`,
        size: i % 4 === 0 ? 3 : i % 2 === 0 ? 2 : 1.5,
        delay: `${(i % 7) * 0.65}s`,
        duration: `${3.6 + (i % 5) * 0.9}s`,
      })),
    [],
  );

  const hearts = useMemo(() => {
    const count = intensity === 'finale' ? 14 : intensity === 'emotional' ? 10 : 7;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 13 + 6) % 92}%`,
      size: 12 + (i % 4) * 4,
      delay: `${(i * 2.1) % 14}s`,
      duration: `${13 + (i % 5) * 3}s`,
      color: i % 2 === 0 ? '#F2B8CF' : '#C9BCE8',
    }));
  }, [intensity]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 bg-[#10182C]"
    >
      {/* Subtle atmospheric glow */}
      <div
        className={`absolute -top-32 left-1/2 -translate-x-1/2 w-[820px] h-[520px] rounded-full blur-3xl transition-opacity duration-1000 ${
          intensity === 'finale'
            ? 'bg-[#F2B8CF]/16 opacity-100'
            : intensity === 'emotional'
              ? 'bg-[#D99BB7]/12 opacity-90'
              : 'bg-[#C9BCE8]/8 opacity-75'
        }`}
      />
      <div
        className={`absolute -bottom-40 right-[-10%] w-[640px] h-[460px] rounded-full blur-3xl transition-opacity duration-1000 ${
          intensity === 'finale' ? 'bg-[#C9BCE8]/14' : 'bg-[#1B2742]/70'
        }`}
      />

      {/* Glowing starfield */}
      {stars.map((star) => (
        <span
          key={star.id}
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.delay,
            ['--star-duration' as string]: star.duration,
          }}
          className="animate-star-twinkle absolute rounded-full bg-[#FFF9FC]/80 shadow-[0_0_8px_rgba(242,184,207,0.65)]"
        />
      ))}

      {/* Subtle floating hearts */}
      {hearts.map((heart) => (
        <svg
          key={heart.id}
          viewBox="0 0 24 24"
          fill="currentColor"
          style={{
            left: heart.left,
            bottom: '-40px',
            width: `${heart.size}px`,
            height: `${heart.size}px`,
            color: heart.color,
            animationDelay: heart.delay,
            ['--heart-duration' as string]: heart.duration,
          }}
          className="animate-float-heart absolute opacity-0"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      ))}
    </div>
  );
}
