"use client";
import { useRef, useEffect, useState } from "react";
import { CloudRain, CloudMoon, CloudDrizzle } from "lucide-react";
const weather = ["Drizzle", "Downpour", "Clear"];
const icons = [CloudDrizzle, CloudRain, CloudMoon];
export default function Scene() {
  const [mode, change] = useState(0);
  const Icon = icons[mode];
  const ref = useRef<HTMLDivElement>(null);
  const [fact, reveal] = useState(false),
    [time, set] = useState("");
  useEffect(() => {
    const el = ref.current!,
      layers = el.querySelectorAll("i"),
      canvas = el.querySelector("canvas")!,
      ctx = canvas.getContext("2d")!;
    let inView = false;
    let x = 0,
      y = 0,
      a = 0,
      b = 0,
      id = 0,
      last = 0;
    const rain = Array.from({ length: 460 }, () => [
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
      if (!inView || document.body.classList.contains("paused")) {
        // The first transform can be applied before the throttled rain frame.
        layers.forEach((l) => (l.style.transform = ""));
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        last = 0;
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
      if (mode === 2) return;
      ctx.fillStyle = mode === 1 ? "#c3ebff70" : "#b5dbff50";
      ctx.strokeStyle = "#aadfff75";
      ctx.beginPath();
      for (const [u, v, z] of rain.slice(0, w / (mode === 1 ? 3 : 8))) {
        const py = (v * h + t * (0.28 + z * 0.5)) % h;
        const px = (u * w - py * 0.12 + w) % w;
        const length = (mode === 1 ? 12 : 6) + z * 12;
        ctx.moveTo(px, py);
        ctx.lineTo(px - length * 0.12, py + length);
        const ground = h * (0.82 + z * 0.15);
        if (py > ground && py < ground + 42) {
          const r = (py - ground) / 4;
          ctx.moveTo(px + r, ground);
          ctx.ellipse(px, ground, r, r * 0.25, 0, 0, Math.PI * 2);
        }
      }
      ctx.stroke();
    }
    function visibility() {
      if (!document.hidden && !id) draw(performance.now());
    }
    // Use the same visibility signal to stop and restart the loop. A rapid
    // footer-to-home jump can happen entirely between observer deliveries.
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        visibility();
      },
      // Keep the reflection in sync until its bottom edge has left the screen.
      { rootMargin: "172px 0px 0px" },
    );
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

    return () => {
      observer.disconnect();
      motion.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      clearInterval(timer);
      cancelAnimationFrame(id);
      window.removeEventListener("pointermove", move);
    };
  }, [mode]);
  return (
    <>
      <div ref={ref} className="scene" aria-hidden>
        <i />
        <i />
        <i />
        <canvas />
      </div>
      <button
        className="weather"
        title="Change street weather"
        aria-label={"Rain · " + weather[mode] + ", change street weather"}
        onClick={() => change((mode + 1) % 3)}
      >
        <Icon />
        <span aria-live="polite">Rain · {weather[mode]}</span>
      </button>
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
