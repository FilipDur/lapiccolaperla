import { useEffect, useRef } from "react";

// A few shavings drifting behind the fork. The existing controls and
// system motion preference govern the entire scene, including this canvas.
export default function Pecorino({ paused }) {
  const ref = useRef(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext("2d");
    if (!context || paused) return;
    const hero = canvas.closest(".r-hero");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame;
    let last = 0;
    let breeze = 0;
    let target = 0;
    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      context.setTransform(canvas.width / 700, 0, 0, canvas.height / 544, 0, 0);
    };

    const shaving = new Path2D("M-12 0 Q-8 -7 0 -3 T12 -6 L10 2 Q7 7 -2 4 T-10 6Z");
    const fold = context.createLinearGradient(-12, -3, 10, 4);
    fold.addColorStop(0, "#dbb474");
    fold.addColorStop(.28, "#fffef3");
    fold.addColorStop(.64, "#f5e1b5");
    fold.addColorStop(.83, "#d0a569");
    fold.addColorStop(1, "#fffbe5");

    function draw(now) {
      frame = requestAnimationFrame(draw);
      if (now - last < 33) return;
      elapsed.current += Math.min(60, now - last) / 1000;
      last = now;
      breeze += (target - breeze) * .06;
      context.clearRect(0, 0, 700, 544);
      for (let i = 0; i < 21; i++) {
        const age = (i * .618 + elapsed.current / (7 + i % 5)) % 1;
        const twist = age * (6 + i % 7) + i;
        const side = i % 2 ? -1 : 1;
        const offset = 114 + (i * 73 % 164) + age * 45;
        const x = 350 + side * offset + Math.sin(twist) * 22 + breeze * 45;
        const y = 55 + 485 * age;
        const size = .32 + .75 * (i * 37 % 13) / 12;
        context.save();
        context.translate(x, y);
        context.rotate(i + .58 * twist + breeze * .6);
        context.scale(size, size * (.22 + .78 * Math.abs(Math.cos(twist))));
        context.globalAlpha = Math.min(.95, age * 7, (1 - age) * 7);
        context.fillStyle = fold;
        context.shadowColor = "#8b552f66";
        context.shadowOffsetX = 1;
        context.shadowOffsetY = 3;
        context.shadowBlur = 4;
        context.fill(shaving);
        context.restore();
      }
    }

    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
      if (reduced.matches) context.clearRect(0, 0, 700, 544);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const size = new ResizeObserver(resize);
    const drift = event => { target = event.clientX / window.innerWidth * 2 - 1; };
    const settle = () => { target = 0; };
    observer.observe(canvas);
    size.observe(canvas);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    hero.addEventListener("pointermove", drift, { passive: true });
    hero.addEventListener("pointerleave", settle);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      hero.removeEventListener("pointermove", drift);
      hero.removeEventListener("pointerleave", settle);
    };
  }, [paused]);

  return <canvas aria-hidden="true" ref={ref} />;
}
