"use client";
import { useEffect, useRef, useState } from "react";
import type { Project } from "../content/data";
import { ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { ProjectPanel } from "./panels";

const interval = 6500;
export default function Billboard({ items }: { items: Project[] }) {
  const [index, set] = useState(0),
    [playing, play] = useState(true),
    [visible, show] = useState(false),
    [motion, allow] = useState(false),
    [reading, hold] = useState(false),
    [hovered, hover] = useState(false);
  const element = useRef<HTMLDivElement>(null),
    start = useRef<[number, number] | null>(null);
  const count = items.length;
  const running =
    visible && motion && playing && count > 1 && !reading && !hovered;
  useEffect(() => {
    const node = element.current;
    if (!node) return;
    let inView = false;
    const sync = () => {
      show(inView && !document.hidden);
      allow(!document.body.classList.contains("paused"));
    };
    const view = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.25;
        sync();
      },
      { threshold: 0.25 },
    );
    const changes = new MutationObserver(sync);
    changes.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    view.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      view.disconnect();
      changes.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [count]);
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => set((i) => (i + 1) % count), interval);
    return () => clearTimeout(id);
  }, [running, index, count]);
  if (!count) return null;
  function step(direction: number) {
    set((i) => (i + direction + count) % count);
  }
  return (
    <div
      className="bill"
      ref={element}
      role="region"
      aria-label="Featured projects"
      aria-roledescription="carousel"
      data-project={items[index].slug}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const [x, y] = start.current,
          t = e.changedTouches[0],
          dx = t.clientX - x;
        start.current = null;
        if (Math.abs(dx) > Math.max(46, Math.abs(t.clientY - y) * 1.5))
          step(dx < 0 ? 1 : -1);
      }}
    >
      {running && (
        <div
          key={index}
          aria-hidden
          className="progress"
          style={{
            animationDuration: interval + "ms",
            background: items[index].scene?.accent,
          }}
        />
      )}
      <div className="tools">
        {count > 1 && (
          <button
            aria-label="Previous featured project"
            onClick={() => step(-1)}
          >
            <ChevronLeft />
          </button>
        )}
        <small>
          Featured {index + 1} of {count}
        </small>
        {count > 1 && (
          <button aria-label="Next featured project" onClick={() => step(1)}>
            <ChevronRight />
          </button>
        )}
        {count > 1 && motion && (
          <button
            aria-label={(playing ? "Pause" : "Play") + " featured projects"}
            onClick={() => play(!playing)}
          >
            {playing ? <Pause /> : <Play />}
          </button>
        )}
      </div>
      <div
        className="slides"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hover(true);
        }}
        onPointerLeave={() => hover(false)}
        aria-live={running ? "off" : "polite"}
        aria-atomic
        onFocus={() => hold(true)}
        onBlur={() => hold(false)}
      >
        {items.map((p, i) => (
          <ProjectPanel key={p.slug} p={p} selected={index === i} />
        ))}
      </div>
    </div>
  );
}
