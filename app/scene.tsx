"use client";
import { useRef, useEffect, useState } from "react";
export default function Scene() {
  const ref = useRef<HTMLDivElement>(null);
  const [fact, reveal] = useState(false),
    [time, set] = useState("");
  useEffect(() => {
    const el = ref.current!,
      layers = el.querySelectorAll("i"),
      canvas = el.querySelector("canvas")!,
      ctx = canvas.getContext("2d")!;
    let x = 0,
      y = 0,
      a = 0,
      b = 0,
      id = 0,
      last = 0;
    const rain = Array.from({ length: 200 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    function move(e: PointerEvent) {
      if (e.pointerType === "mouse") {
        x = (e.clientX / innerWidth) * 2 - 1;
        y = (e.clientY / innerHeight) * 2 - 1;
      }
    }
    function draw(t: number) {
      id = 0;
      if (document.hidden) return;
      if (
        scrollY > el.clientHeight ||
        document.body.classList.contains("paused")
      ) {
        if (last) {
          layers.forEach((l) => (l.style.transform = ""));
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          last = 0;
        }
        return;
      }
      id = requestAnimationFrame(draw);
      a += (x - a) * 0.055;
      b += (y - b) * 0.055;
      layers.forEach(
        (l, i) =>
          (l.style.transform =
            "translate3d(" +
            -a * [4, 9, 15][i] +
            "px," +
            (scrollY * [0.38, 0.23, 0.05][i] - b * (i + 1) * 3) +
            "px,0)"),
      );
      if (t - last < 32) return;
      last = t;
      const w = el.clientWidth,
        h = el.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#b5dbff40";
      for (const [u, v, z] of rain.slice(0, w / 7)) {
        const py = (v * h + t * (0.28 + z * 0.5)) % h;
        ctx.fillRect((u * w - py * 0.12 + w) % w, py, 1, 5 + z * 10);
      }
    }
    function visibility() {
      if (!document.hidden && !id) draw(performance.now());
    }
    const observer = new IntersectionObserver(visibility);
    observer.observe(el);
    const motion = new MutationObserver(visibility);
    motion.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    document.addEventListener("visibilitychange", visibility);
    const tick = () =>
      set(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Toronto",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      );
    tick();
    const timer = setInterval(tick, 10000);
    window.addEventListener("pointermove", move);
    draw(0);
    return () => {
      observer.disconnect();
      motion.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      clearInterval(timer);
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <>
      <div ref={ref} className="scene" aria-hidden>
        <i />
        <i />
        <i />
        <canvas />
      </div>
      <button
        className="clock"
        aria-pressed={fact}
        title="A little more about me"
        onClick={() => reveal(!fact)}
      >
        <em />
        {fact ? "Off duty / Badminton" : "Toronto, ON   /   " + time}
      </button>
    </>
  );
}
