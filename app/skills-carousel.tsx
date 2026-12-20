"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Braces,
  ChevronLeft,
  ChevronRight,
  CircuitBoard,
  ClipboardCheck,
  GalleryHorizontal,
  Infinity as Loop,
  List,
  Network,
  Pause,
  Play,
  ScanEye,
  ScanText,
  Webhook,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { skills } from "../content/profile";
import styles from "./skills.module.css";

type Skill = (typeof skills)[keyof typeof skills][number];
const icons: Record<Skill, string | LucideIcon> = {
  Java: "java",
  JavaScript: "javascript",
  TypeScript: "typescript",
  Python: "python",
  Rust: "rust",
  HTML5: "html5",
  CSS3: "css3",
  React: "react",
  "Next.js": "nextjs",
  "React Native": "react",
  "Tailwind CSS": "tailwindcss",
  Expo: "expo",
  "Node.js": "nodejs",
  "Express.js": "express",
  "REST APIs": Braces,
  Stripe: "stripe",
  Webhooks: Webhook,
  PyTorch: "pytorch",
  TensorFlow: "tensorflow",
  CUDA: "nvidia",
  EMNIST: ScanText,
  "neural networks": Network,
  "computer vision": ScanEye,
  "model evaluation": ClipboardCheck,
  "coding agents": Bot,
  "agent harnesses": Workflow,
  "Model Context Protocol (MCP)": "mcp",
  MongoDB: "mongodb",
  MySQL: "mysql",
  Git: "git",
  GitHub: "github",
  "GitHub Actions": "githubactions",
  Docker: "docker",
  Kubernetes: "kubernetes",
  AWS: "amazonwebservices",
  Vercel: "vercel",
  "CI/CD": Loop,
  Playwright: "playwright",
  "automated testing": CircuitBoard,
  Codex: "openai",
  "Claude Code": "claude",
};
const lanes = [
  [
    ...skills.Languages,
    ...skills["Frontend & mobile"],
    ...skills.Backend,
    ...skills.Databases,
  ],
  [...skills["AI & ML"], ...skills["Infrastructure & tools"]],
];
function SkillItem({
  name,
  compact = false,
}: {
  name: Skill;
  compact?: boolean;
}) {
  const Icon = icons[name];
  return (
    <li>
      {typeof Icon === "string" ? (
        <img
          width="44"
          height="44"
          src={"/skills/" + Icon + ".svg"}
          loading="lazy"
          alt=""
          draggable={false}
        />
      ) : (
        <Icon aria-hidden size={40} strokeWidth={1.65} />
      )}
      {compact && name === "Model Context Protocol (MCP)" ? (
        <abbr title={name}>MCP</abbr>
      ) : (
        name
      )}
    </li>
  );
}

// Distances are measured in CSS pixels. Each track contains two identical
// runs so its transform can wrap by exactly one run without changing the view.
function useTracks(expanded: boolean, paused: boolean) {
  const viewport = useRef<HTMLDivElement>(null);
  const step = useRef((_direction: number) => {});
  const positions = useRef([0, 0]);
  useEffect(() => {
    const root = viewport.current;
    if (!root) return;
    const tracks = Array.from(
      root.querySelectorAll<HTMLElement>("[data-track]"),
    );
    const widths = [0, 0],
      offsets = positions.current;
    let frame = 0,
      last = 0,
      visible = false,
      hover = false,
      scrollTop = window.scrollY,
      impulse = 0;
    let drag: { x: number; id: number } | null = null;
    const globalPause = () => document.body.classList.contains("paused");
    const automatic = () =>
      visible && !document.hidden && !paused && !globalPause() && !drag;
    function paint() {
      tracks.forEach((track, i) => {
        const width = widths[i];
        if (!width) return;
        offsets[i] = ((offsets[i] % width) + width) % width;
        track.style.transform = "translate3d(" + -offsets[i] + "px,0,0)";
      });
    }
    function move(dx: number, opposing = false) {
      offsets[0] += dx;
      offsets[1] += opposing ? -dx : dx;
      paint();
    }
    function draw(now: number) {
      frame = 0;
      if (!automatic()) return;
      const dt = last ? Math.min(48, now - last) : 0;
      last = now;
      const follow = impulse * (1 - Math.exp(-dt / 105));
      impulse -= follow;
      move((hover ? 0 : dt * 0.024) + follow, true);
      if (!hover || Math.abs(impulse) > 0.1)
        frame = requestAnimationFrame(draw);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      last = frame = 0;
      scrollTop = window.scrollY;
      if (automatic()) frame = requestAnimationFrame(draw);
      else impulse = 0;
    }
    function scroll() {
      const delta = window.scrollY - scrollTop;
      scrollTop = window.scrollY;
      if (!automatic()) return;
      impulse = Math.max(-150, Math.min(150, impulse + delta * 0.5));
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(draw);
      }
    }
    function measure() {
      tracks.forEach((track, i) => {
        const width = track.getBoundingClientRect().width / 2;
        if (widths[i]) offsets[i] *= width / widths[i];
        widths[i] = width;
      });
      paint();
    }
    step.current = (direction) => {
      impulse = 0;
      move((direction * widths[0]) / lanes[0].length);
    };
    function start(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      drag = { x: e.clientX, id: e.pointerId };
      viewport.current?.setPointerCapture(e.pointerId);
      sync();
    }
    function slide(e: PointerEvent) {
      if (drag?.id !== e.pointerId) return;
      move(drag.x - e.clientX);
      drag.x = e.clientX;
    }
    function end() {
      drag = null;
      sync();
    }
    function wheel(e: WheelEvent) {
      if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        impulse = 0;
        move(e.deltaX * (e.deltaMode === 1 ? 16 : 1));
      }
    }
    function enter(e: PointerEvent) {
      if (e.pointerType === "mouse") {
        hover = true;
        sync();
      }
    }
    function leave() {
      hover = false;
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(measure);
    const motion = new MutationObserver(sync);
    observer.observe(root);
    size.observe(root);
    motion.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    measure();
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    root.addEventListener("pointerenter", enter, options);
    root.addEventListener("pointerleave", leave, options);
    root.addEventListener("pointerdown", start, options);
    root.addEventListener("pointermove", slide, options);
    root.addEventListener("lostpointercapture", end, options);
    root.addEventListener("wheel", wheel, options);
    window.addEventListener("scroll", scroll, options);
    document.addEventListener("visibilitychange", sync, options);
    return () => {
      controller.abort();
      observer.disconnect();
      size.disconnect();
      motion.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [expanded, paused]);
  return { viewport, step };
}
export default function SkillsCarousel() {
  const [expanded, expand] = useState(false);
  const [paused, pause] = useState(false);
  const { viewport, step } = useTracks(expanded, paused);
  function advance(direction: number) {
    step.current(direction);
    pause(true);
  }
  return (
    <section
      id="skills"
      className={styles.skills}
      aria-labelledby="skills-heading"
      onFocus={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget) &&
          event.target.matches(":focus-visible")
        )
          pause(true);
      }}
      onKeyDown={(event) => {
        if (expanded || !["ArrowLeft", "ArrowRight"].includes(event.key))
          return;
        event.preventDefault();
        advance(event.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <div className={styles.heading}>
        <h3 id="skills-heading">Technical skills &amp; tools</h3>
        <div className={styles.controls}>
          <button
            onClick={() => expand(!expanded)}
            className={styles.toggle}
            aria-controls="skill-view"
            aria-expanded={expanded}
          >
            {expanded ? <GalleryHorizontal /> : <List />}
            {expanded ? "Carousel" : "View all"}
          </button>
          {!expanded && (
            <>
              <button onClick={() => advance(-1)} aria-label="Previous skills">
                <ChevronLeft />
              </button>
              <button
                className={styles.pause}
                aria-label={
                  paused ? "Resume skills carousel" : "Pause skills carousel"
                }
                onClick={() => pause(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
              <button onClick={() => advance(1)} aria-label="Next skills">
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      </div>
      <div id="skill-view">
        {expanded ? (
          <div className={styles.groups}>
            {Object.entries(skills).map(([category, names]) => (
              <div key={category}>
                <h4>{category}</h4>
                <ul>
                  {names.map((name) => (
                    <SkillItem name={name} key={name} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.viewport} ref={viewport}>
            {lanes.map((lane, i) => (
              <div data-track="" key={i} className={styles.track}>
                {[0, 1].map((copy) => (
                  <ul key={copy} aria-hidden={copy === 1}>
                    {lane.map((name) => (
                      <SkillItem key={name} name={name} compact />
                    ))}
                  </ul>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
