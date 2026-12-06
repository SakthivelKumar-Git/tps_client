import React, { useState } from 'react';
import { motion } from 'framer-motion';

export function GlobalLoader({
  variant = 'fullscreen',
  title = 'TPS HOME',
  subtitle = 'Powering Smarter Business Operations.'
}) {
  const isFull = variant === 'fullscreen';

  return (
    <div
      role="status"
      aria-live="polite"
      className={
        isFull
          ? 'relative min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#060609] px-4 overflow-hidden select-none'
          : 'relative w-full min-h-[260px] flex flex-col items-center justify-center py-10 px-4 select-none'
      }
    >
      {/* Subtle burgundy & warm rose ambient background glow */}
      {isFull && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#9E1B42]/20 blur-[120px]" />
          <div className="absolute top-1/3 left-1/3 w-72 h-72 rounded-full bg-[#E15B64]/10 blur-[100px]" />
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
      >
        {/* Branded Logo Reveal with Burgundy/Rose Glow */}
        <div className="relative w-24 h-24 flex items-center justify-center mb-6">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#9E1B42]/30 via-[#E15B64]/20 to-[#E8825B]/20 blur-md tps-pulse-ring" />

          <svg className="absolute inset-0 w-full h-full tps-spin-slow" viewBox="0 0 100 100" fill="none">
            <circle
              cx="50"
              cy="50"
              r="46"
              stroke="url(#tpsBurgundyGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="165 120"
            />
            <defs>
              <linearGradient id="tpsBurgundyGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop stopColor="#9E1B42" />
                <stop offset="0.55" stopColor="#E15B64" />
                <stop offset="1" stopColor="#E8825B" />
              </linearGradient>
            </defs>
          </svg>

          <svg
            className="absolute inset-2.5 w-[calc(100%-20px)] h-[calc(100%-20px)] tps-spin-reverse"
            viewBox="0 0 100 100"
            fill="none"
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="#E15B64"
              strokeOpacity="0.25"
              strokeWidth="1.5"
              strokeDasharray="8 10"
            />
          </svg>

          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="relative z-10 w-14 h-14 rounded-2xl bg-white/95 border border-white/20 shadow-[0_0_28px_rgba(158,27,66,0.45)] flex items-center justify-center p-2"
          >
            <img
              src="/assets/images/tps-logo.png"
              alt="True Power Solutions"
              className="w-full h-full object-contain"
            />
          </motion.div>
        </div>

        {/* TPS HOME Title & Subtitle */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.14 }}
          className="space-y-1.5"
        >
          <div className="font-heading font-bold text-lg sm:text-xl tracking-[0.18em] text-white">
            {title}
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-slate-300/80">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E15B64] animate-pulse" />
            <span>{subtitle}</span>
          </div>
        </motion.div>

        {/* Thin Animated Loading Indicator */}
        <div className="mt-6 w-48 h-1 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#8C1D40] via-[#E15B64] to-[#E8825B] tps-wave-progress" />
        </div>
      </motion.div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-[#E5EAF2] dark:border-white/[0.08] bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded-md tps-shimmer" />
              <div className="h-8 w-8 rounded-xl tps-shimmer" />
            </div>
            <div className="h-7 w-20 rounded-lg tps-shimmer" />
            <div className="h-2.5 w-32 rounded-md tps-shimmer" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-[#E5EAF2] dark:border-white/[0.08] bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md p-5 space-y-4">
          <div className="h-4 w-44 rounded-md tps-shimmer" />
          <div className="h-56 w-full rounded-xl tps-shimmer" />
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-[#E5EAF2] dark:border-white/[0.08] bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md p-5 space-y-4">
          <div className="h-4 w-36 rounded-md tps-shimmer" />
          <div className="h-56 w-full rounded-xl tps-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, cIdx) => (
            <div key={cIdx} className="h-4 rounded-lg tps-shimmer" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function WebsiteFormSkeleton({ sections = 2 }) {
  return (
    <div className="space-y-5" aria-label="Loading form">
      {Array.from({ length: sections }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-[#E5EAF2] dark:border-white/[0.08] bg-white dark:bg-[#16161F]/80 dark:backdrop-blur-md p-6 space-y-4"
        >
          <div className="h-4 w-40 rounded-md tps-shimmer" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-10 rounded-xl tps-shimmer" />
            <div className="h-10 rounded-xl tps-shimmer" />
            <div className="h-10 rounded-xl tps-shimmer sm:col-span-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ImageWithLoader({
  src,
  alt = '',
  className = '',
  wrapperClassName = '',
  fallbackSrc = '/assets/images/pump-hero.jpg',
  ...props
}) {
  const [loaded, setLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  return (
    <div className={`relative overflow-hidden ${wrapperClassName}`}>
      {!loaded && <div className="absolute inset-0 tps-shimmer" aria-hidden="true" />}
      <img
        src={currentSrc}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (fallbackSrc && currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
          } else {
            setLoaded(true);
          }
        }}
        className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
        {...props}
      />
    </div>
  );
}
