import { useCallback, useEffect, useRef } from 'react';
import { AnimationIntensity, MouseAnimationConfig } from '../types/shop';

const INTENSITY_FACTOR: Record<AnimationIntensity, { tiltDeg: number; pullPx: number; glareOpacity: number }> = {
  subtle: { tiltDeg: 4, pullPx: 2.5, glareOpacity: 0.14 },
  standard: { tiltDeg: 8, pullPx: 4.5, glareOpacity: 0.24 },
  dynamic: { tiltDeg: 13, pullPx: 7, glareOpacity: 0.34 },
};

export function usePrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useTiltPointer<T extends HTMLElement>(config?: MouseAnimationConfig, enableOverride = true) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);

  const isActive =
    enableOverride &&
    Boolean(config?.enabled) &&
    Boolean(config?.cardTilt) &&
    !usePrefersReducedMotion();

  const factor = INTENSITY_FACTOR[config?.intensity ?? 'standard'];

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (!isActive || e.pointerType === 'touch') return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      const rx = (0.5 - py) * factor.tiltDeg * 2;
      const ry = (px - 0.5) * factor.tiltDeg * 2;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--glare', `${factor.glareOpacity}`);
        el.style.setProperty('--box-rx', `${(3 + (0.5 - py) * factor.tiltDeg).toFixed(2)}deg`);
        el.style.setProperty('--box-ry', `${(-24 + (px - 0.5) * factor.tiltDeg * 1.4).toFixed(2)}deg`);
      });
    },
    [isActive, factor]
  );

  const handlePointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glare', '0');
    el.style.setProperty('--box-rx', '3deg');
    el.style.setProperty('--box-ry', '-24deg');
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return {
    ref,
    isActive,
    pointerProps: isActive
      ? {
          onPointerMove: handlePointerMove,
          onPointerLeave: handlePointerLeave,
        }
      : {},
  };
}

export function useSpotlightPointer<T extends HTMLElement>(config?: MouseAnimationConfig) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);

  const isActive =
    Boolean(config?.enabled) &&
    Boolean(config?.spotlightGlow) &&
    !usePrefersReducedMotion();

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (!isActive || e.pointerType === 'touch') return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const nx = rect.width ? (mx / rect.width - 0.5) * 2 : 0;
      const ny = rect.height ? (my / rect.height - 0.5) * 2 : 0;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty('--mx', `${mx.toFixed(1)}px`);
        el.style.setProperty('--my', `${my.toFixed(1)}px`);
        el.style.setProperty('--nx', `${nx.toFixed(3)}`);
        el.style.setProperty('--ny', `${ny.toFixed(3)}`);
        el.style.setProperty('--spot-opacity', '1');
      });
    },
    [isActive]
  );

  const handlePointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    el.style.setProperty('--spot-opacity', '0');
    el.style.setProperty('--nx', '0');
    el.style.setProperty('--ny', '0');
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return {
    ref,
    isActive,
    spotlightProps: isActive
      ? {
          onPointerMove: handlePointerMove,
          onPointerLeave: handlePointerLeave,
        }
      : {},
  };
}

export function useMagneticButton<T extends HTMLElement>(config?: MouseAnimationConfig) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);

  const isActive =
    Boolean(config?.enabled) &&
    Boolean(config?.magneticButtons) &&
    !usePrefersReducedMotion();

  const factor = INTENSITY_FACTOR[config?.intensity ?? 'standard'];

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (!isActive || e.pointerType === 'touch') return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * factor.pullPx * 2;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * factor.pullPx * 2;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty('--tx', `${dx.toFixed(2)}px`);
        el.style.setProperty('--ty', `${dy.toFixed(2)}px`);
      });
    },
    [isActive, factor]
  );

  const handlePointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    el.style.setProperty('--tx', '0px');
    el.style.setProperty('--ty', '0px');
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return {
    ref,
    isActive,
    magneticProps: isActive
      ? {
          onPointerMove: handlePointerMove,
          onPointerLeave: handlePointerLeave,
        }
      : {},
  };
}
