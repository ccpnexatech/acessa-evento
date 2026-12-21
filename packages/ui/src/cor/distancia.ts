import { hexParaLch } from './oklch.ts';

/** Distância perceptual (ΔE em OKLab, 0 a ~1). Abaixo de 0,1 duas cores se confundem. */
export function distancia(a: string, b: string): number {
  const p = hexParaLch(a);
  const q = hexParaLch(b);
  const ax = p.c * Math.cos((p.h * Math.PI) / 180);
  const ay = p.c * Math.sin((p.h * Math.PI) / 180);
  const bx = q.c * Math.cos((q.h * Math.PI) / 180);
  const by = q.c * Math.sin((q.h * Math.PI) / 180);
  return Math.hypot(p.l - q.l, ax - bx, ay - by);
}
