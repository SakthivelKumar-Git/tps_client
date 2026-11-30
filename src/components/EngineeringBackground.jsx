import React, { useEffect, useRef } from 'react';

/**
 * Lightweight, offscreen-pausing electronic engineering circuit background.
 * Renders subtle geometric traces, nodes, and occasional blue/orange energy pulses.
 */
export default function EngineeringBackground({ variant = 'light', className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationId = null;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let traces = [];
    let pulses = [];

    const isDark = variant === 'navy' || variant === 'footer';
    const traceColor = isDark ? 'rgba(22, 133, 232, 0.14)' : 'rgba(7, 87, 200, 0.07)';
    const nodeColor = isDark ? 'rgba(22, 133, 232, 0.25)' : 'rgba(7, 87, 200, 0.14)';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(8, 43, 85, 0.03)';

    const buildCircuit = () => {
      traces = [];
      pulses = [];
      const count = variant === 'hero' ? 14 : variant === 'footer' ? 8 : 10;
      const step = 40;

      for (let i = 0; i < count; i++) {
        const startX = Math.floor((Math.random() * width) / step) * step;
        const startY = Math.floor((Math.random() * height) / step) * step;
        const points = [{ x: startX, y: startY }];
        let cx = startX;
        let cy = startY;
        const segments = 3 + Math.floor(Math.random() * 3);

        for (let s = 0; s < segments; s++) {
          const dir = Math.floor(Math.random() * 4);
          const len = (2 + Math.floor(Math.random() * 4)) * step;
          if (dir === 0) cx += len;
          else if (dir === 1) cy += len * 0.6;
          else if (dir === 2) {
            cx += len * 0.7;
            cy -= len * 0.4;
          } else {
            cx -= len * 0.5;
            cy += len * 0.5;
          }
          points.push({ x: cx, y: cy });
        }

        // Compute total path length
        let totalLength = 0;
        for (let p = 1; p < points.length; p++) {
          totalLength += Math.hypot(points[p].x - points[p - 1].x, points[p].y - points[p - 1].y);
        }

        traces.push({ points, totalLength });
        pulses.push({
          traceIdx: i,
          progress: Math.random(),
          speed: 0.08 + Math.random() * 0.08,
          isOrange: i % 4 === 0
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildCircuit();
    };

    const getPointAtProgress = (points, totalLength, t) => {
      let target = t * totalLength;
      for (let i = 1; i < points.length; i++) {
        const dx = points[i].x - points[i - 1].x;
        const dy = points[i].y - points[i - 1].y;
        const segLen = Math.hypot(dx, dy);
        if (target <= segLen || i === points.length - 1) {
          const localT = segLen > 0 ? target / segLen : 0;
          return {
            x: points[i - 1].x + dx * localT,
            y: points[i - 1].y + dy * localT
          };
        }
        target -= segLen;
      }
      return points[0];
    };

    let lastTime = performance.now();

    const drawFrame = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Subtle geometric grid
      const gridStep = 48;
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < width; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Electronic circuit traces & nodes
      for (const trace of traces) {
        const pts = trace.points;
        if (pts.length < 2) continue;

        ctx.strokeStyle = traceColor;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();

        // Start & end PCB nodes
        ctx.fillStyle = nodeColor;
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, 2.2, 0, Math.PI * 2);
        ctx.arc(pts[pts.length - 1].x, pts[pts.length - 1].y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Animated energy pulses
      if (!prefersReducedMotion) {
        for (const pulse of pulses) {
          pulse.progress = (pulse.progress + dt * pulse.speed) % 1;
          const trace = traces[pulse.traceIdx];
          if (!trace || trace.totalLength === 0) continue;
          const pos = getPointAtProgress(trace.points, trace.totalLength, pulse.progress);

          const glow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 12);
          if (pulse.isOrange) {
            glow.addColorStop(0, 'rgba(255, 138, 36, 0.65)');
            glow.addColorStop(1, 'rgba(255, 138, 36, 0)');
          } else {
            glow.addColorStop(0, isDark ? 'rgba(0, 210, 255, 0.7)' : 'rgba(22, 133, 232, 0.55)');
            glow.addColorStop(1, 'rgba(22, 133, 232, 0)');
          }

          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 12, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = pulse.isOrange ? '#FF8A24' : '#1685E8';
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion && isVisible) {
        animationId = requestAnimationFrame(drawFrame);
      }
    };

    resize();
    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      animationId = requestAnimationFrame(drawFrame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !prefersReducedMotion && !animationId) {
          lastTime = performance.now();
          animationId = requestAnimationFrame(drawFrame);
        } else if (!isVisible && animationId) {
          cancelAnimationFrame(animationId);
          animationId = null;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(() => {
        resize();
        if (prefersReducedMotion) drawFrame(performance.now());
      });
      resizeObserver.observe(canvas.parentElement);
    }

    window.addEventListener('resize', resize);
    return () => {
      observer.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
