import { useEffect, useRef, type CSSProperties } from 'react';
import type { createWaterSurface } from './waterSurface';

export function RippleSurface({ color }: { color: string }) {
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const surface = surfaceRef.current;
    const page = surface?.parentElement;
    if (!surface || !page) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastRipple = { x: 0, y: 0, time: -Infinity };
    let active = true;
    let water: ReturnType<typeof createWaterSurface> | undefined;
    let initializing = false;
    let webglUnavailable = false;

    function disposeWater() {
      water?.canvas.removeEventListener('webglcontextlost', useFallback);
      water?.dispose();
      water = undefined;
    }

    function useFallback() {
      webglUnavailable = true;
      disposeWater();
    }

    async function prepareWater() {
      if (motion.matches || initializing || webglUnavailable || water) return;
      initializing = true;
      try {
        const { createWaterSurface: createSurface } = await import('./waterSurface');
        if (!active || motion.matches || !surface) return;
        water = createSurface(surface, color);
        water.canvas.addEventListener('webglcontextlost', useFallback, { once: true });
      } catch {
        webglUnavailable = true;
      } finally {
        initializing = false;
      }
    }

    function ripple(event: PointerEvent) {
      if (!surface || motion.matches || !event.isPrimary) return;

      const { clientX: x, clientY: y, timeStamp: time } = event;
      const isPress = event.type === 'pointerdown';
      if (!isPress && (
        event.pointerType === 'touch' ||
        time - lastRipple.time < 110 ||
        Math.hypot(x - lastRipple.x, y - lastRipple.y) < 38
      )) return;

      lastRipple = { x, y, time };
      if (water) {
        water.drop(x, y, isPress ? 1 : 0.58);
        return;
      }
      const wave = document.createElement('span');
      wave.className = isPress ? 'zl-ripple zl-ripple--press' : 'zl-ripple';
      wave.style.left = `${x}px`;
      wave.style.top = `${y}px`;
      wave.addEventListener('animationend', () => wave.remove(), { once: true });
      if (surface.childElementCount >= 10) surface.firstElementChild?.remove();
      surface.append(wave);
    }

    const clear = () => {
      water?.clear();
      surface.querySelectorAll('.zl-ripple').forEach((wave) => wave.remove());
    };
    const syncMotion = () => {
      if (motion.matches) {
        clear();
        disposeWater();
      } else {
        void prepareWater();
      }
    };
    page.addEventListener('pointermove', ripple, { passive: true });
    page.addEventListener('pointerdown', ripple, { passive: true });
    motion.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', clear);
    void prepareWater();
    return () => {
      active = false;
      page.removeEventListener('pointermove', ripple);
      page.removeEventListener('pointerdown', ripple);
      motion.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', clear);
      disposeWater();
      clear();
    };
  }, [color]);

  return <div ref={surfaceRef} className="zl-ripple-surface" aria-hidden="true"
    style={{ '--zl-ripple-color': color } as CSSProperties} />;
}
