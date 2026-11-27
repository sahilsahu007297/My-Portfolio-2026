import { useEffect, useRef } from "react";
import createGlobe from "cobe";
import { useMotionValue, useSpring } from "motion/react";

const markers = [
  [14.5995,120.9842,.03], [19.076,72.8777,.1], [23.8103,90.4125,.05],
  [30.0444,31.2357,.07], [39.9042,116.4074,.08], [-23.5505,-46.6333,.1],
  [19.4326,-99.1332,.1], [40.7128,-74.006,.1], [34.6937,135.5022,.05],
  [41.0082,28.9784,.06],
].map(([lat, lon, size]) => ({ location: [lat, lon], size }));

export default function Globe({ reduced }) {
  const canvasRef = useRef(null);
  const pointer = useRef(null);
  const rotation = useMotionValue(0);
  const spring = useSpring(rotation, {mass: 1, damping: 30, stiffness: 100});
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!(canvas.getContext("webgl2") || canvas.getContext("webgl"))) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    let width = canvas.clientWidth * ratio;
    let phi = 0;
    let last = performance.now();
    const globe = createGlobe(canvas, {
      width, height: width, devicePixelRatio: ratio, phi, theta: .3, dark: 0,
      diffuse: .4, mapSamples: 16000, mapBrightness: 1.2, baseColor: [1,1,1],
      markerColor: [251/255,100/255,21/255], glowColor: [1,1,1], markers,
      onRender(state) {
        const now = performance.now();
        if (!reduced && pointer.current === null) phi += Math.min(now-last, 50) * .0003;
        last = now;
        state.phi = phi + spring.get();
        state.width = state.height = width;
      },
    });
    canvas.classList.add("ready");
    const size = new ResizeObserver(() => { width = canvas.clientWidth * ratio; });
    size.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => globe.toggle(entry.isIntersecting));
    visibility.observe(canvas);
    return () => { size.disconnect(); visibility.disconnect(); globe.destroy(); };
  }, [spring, reduced]);

  return <canvas ref={canvasRef} className="domain-globe" aria-hidden="true"
    onPointerDown={event => {
      if (!event.isPrimary) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      pointer.current = event.clientX;
    }}
    onPointerMove={event => {
      if (!event.isPrimary || pointer.current === null) return;
      rotation.set(rotation.get() + (event.clientX - pointer.current) / 1400);
      pointer.current = event.clientX;
    }}
    onLostPointerCapture={() => { pointer.current = null; }}
  />;
}
