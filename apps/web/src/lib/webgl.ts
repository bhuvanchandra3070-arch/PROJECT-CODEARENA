'use client';

import { useEffect, useState } from 'react';

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(media.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export function useCanRender3D(): { ready: boolean; supported: boolean; reducedMotion: boolean } {
  const [ready, setReady] = useState(false);
  const [supported, setSupported] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    setSupported(detectWebGLSupport());
    setReady(true);
  }, []);

  return { ready, supported, reducedMotion };
}
