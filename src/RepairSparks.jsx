import { useEffect, useRef } from "react";

export default function RepairSparks({ reduced }) {
  const ref = useRef(null);
  useEffect(() => {
    if (reduced) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const scene = canvas.closest(".gallery-scene");
    const width = 180, height = 155, x = 28, y = 28;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    let particles = [], frame = 0, last = 0, nextBurst = 0;
    function draw(now) {
      const dt = Math.min((now - last) / 1000, .04);
      last = now;
      ctx.clearRect(0, 0, width, height);
      if (now >= nextBurst) {
        const moving = !!scene.dataset.direction;
        nextBurst = now + (moving ? 115 : 1700) + Math.random() * (moving ? 95 : 1700);
        for (let i = 0; i < 18; i++) {
          const angle = Math.random() * 2.25 - .95;
          const speed = 40 + Math.random() * 180;
          particles.push({x, y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed,
            life:.24 + Math.random()*.52, age:0});
        }
      }
      const heat = Math.max(0, 1 - (particles.at(-1)?.age ?? 1) * 9);
      if (heat) {
        const light = ctx.createRadialGradient(x,y,0,x,y,22);
        light.addColorStop(0,`rgba(255,248,219,${heat})`);
        light.addColorStop(.15,`rgba(255,176,82,${heat*.85})`);
        light.addColorStop(1,"transparent");
        ctx.fillStyle = light;
        ctx.fillRect(0,0,60,60);
      }
      for (const p of particles) {
        const remaining = 1 - p.age / p.life;
        ctx.strokeStyle = `rgba(255,${85 + 159*remaining},${30+168*remaining},${remaining})`;
        ctx.lineWidth = .5 + remaining;
        p.vy += 335*dt; p.vx *= Math.exp(-dt*.9);
        p.x += p.vx*dt; p.y += p.vy*dt; p.age += dt;
        ctx.beginPath(); ctx.moveTo(p.x,p.y);
        ctx.lineTo(p.x-p.vx*.024,p.y-p.vy*.024); ctx.stroke();
      }
      particles = particles.filter(p => p.age < p.life);
      frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(draw); }
    });
    observer.observe(canvas);
    return () => {observer.disconnect(); cancelAnimationFrame(frame);};
  }, [reduced]);
  return <canvas ref={ref} className="repair-sparks" aria-hidden="true"/>;
}
