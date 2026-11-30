import React, { useState } from 'react';

export function GlobalLoader({
  variant = 'fullscreen',
  title = 'TRUE POWER SOLUTIONS',
  subtitle = 'Powering your water & engineering systems...'
}) {
  const isFull = variant === 'fullscreen';

  return (
    <div
      role="status"
      aria-live="polite"
      className={
        isFull
          ? 'min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F4F7FC] via-[#FFFFFF] to-[#EBF2FF] dark:from-[#0E1322] dark:via-[#141A2E] dark:to-[#0B1933] px-4 overflow-hidden select-none'
          : 'w-full min-h-[260px] flex flex-col items-center justify-center py-10 px-4 select-none'
      }
    >
      <div className="relative flex flex-col items-center text-center max-w-sm w-full">
        {/* Concentric Energy & Water Ring Emblem */}
        <div className="relative w-24 h-24 flex items-center justify-center mb-5">
          {/* Outer electrical pulse halo */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#0757C8]/15 via-[#00A8E8]/15 to-[#FF8A24]/15 tps-pulse-ring" />

          {/* Outer rotating electric-blue & cyan arc */}
          <svg
            className="absolute inset-0 w-full h-full tps-spin-slow"
            viewBox="0 0 100 100"
            fill="none"
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="url(#tpsGradOuter)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="175 110"
            />
            <defs>
              <linearGradient id="tpsGradOuter" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                <stop stopColor="#0757C8" />
                <stop offset="0.55" stopColor="#00C2FF" />
                <stop offset="1" stopColor="#FF8A24" />
              </linearGradient>
            </defs>
          </svg>

          {/* Inner counter-rotating navy dashed ring */}
          <svg
            className="absolute inset-2.5 w-[calc(100%-20px)] h-[calc(100%-20px)] tps-spin-reverse"
            viewBox="0 0 100 100"
            fill="none"
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="#0757C8"
              strokeOpacity="0.3"
              strokeWidth="2"
              strokeDasharray="10 10"
            />
          </svg>

          {/* Center Branded Logo Badge */}
          <div className="relative z-10 w-14 h-14 rounded-2xl bg-white dark:bg-[#1B2238] border border-slate-200/80 dark:border-slate-700 shadow-md flex items-center justify-center p-2">
            <img
              src="/assets/images/tps-logo.png"
              alt="TRUE POWER SOLUTIONS"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Title & Animated Status */}
        <div className="space-y-1.5">
          <div className="font-heading font-bold text-sm sm:text-base tracking-wide text-[#0B2347] dark:text-white">
            {title}
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-[#64748B] dark:text-[#A1A4B3]">
            <span className="w-2 h-2 rounded-full bg-[#FF8A24] animate-pulse" />
            <span>{subtitle}</span>
          </div>
        </div>

        {/* Flowing Water / Energy Progress Track */}
        <div className="mt-5 w-48 h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#0757C8] via-[#00C2FF] to-[#FF8A24] tps-wave-progress" />
        </div>
      </div>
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
            className="rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] p-5 space-y-3"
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
        <div className="lg:col-span-7 rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] p-5 space-y-4">
          <div className="h-4 w-44 rounded-md tps-shimmer" />
          <div className="h-56 w-full rounded-xl tps-shimmer" />
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] p-5 space-y-4">
          <div className="h-4 w-36 rounded-md tps-shimmer" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((r) => (
              <div key={r} className="h-10 w-full rounded-xl tps-shimmer" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WebsiteFormSkeleton() {
  return (
    <div
      aria-label="Loading website settings"
      className="rounded-2xl border border-[#E5EAF2] dark:border-[#30313D] bg-white dark:bg-[#1D1E26] p-6 space-y-5"
    >
      <div className="h-14 w-full rounded-xl tps-shimmer" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="h-3 w-28 rounded tps-shimmer" />
          <div className="h-10 w-full rounded-xl tps-shimmer" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-32 rounded tps-shimmer" />
          <div className="h-10 w-full rounded-xl tps-shimmer" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 w-36 rounded tps-shimmer" />
        <div className="h-24 w-full rounded-xl tps-shimmer" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-40 rounded tps-shimmer" />
        {[1, 2, 3].map((row) => (
          <div key={row} className="h-11 w-full rounded-xl tps-shimmer" />
        ))}
      </div>
      <div className="h-9 w-36 rounded-xl tps-shimmer" />
    </div>
  );
}

export function ButtonLoader({ size = 'sm' }) {
  const dim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  return (
    <span
      aria-hidden="true"
      className={`${dim} inline-block rounded-full border-2 border-current border-t-transparent animate-spin shrink-0`}
    />
  );
}

export function ImageWithLoader({ src, alt = '', className = '', fallback = null }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!src || failed) return fallback;

  return (
    <div className="relative w-full h-full overflow-hidden">
      {!loaded && <div className="absolute inset-0 tps-shimmer" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
