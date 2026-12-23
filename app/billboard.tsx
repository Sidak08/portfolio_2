"use client";
import { useEffect, useRef, useState } from "react";
import type { Project } from "../content/data";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
} from "lucide-react";
import { Panel, ProjectActions } from "./panels";
import { Stack } from "./technology";
import { ShowcaseDemo } from "./showcase-demos";
import { ProjectBrowser } from "./demos/browser";
import "./showcase.css";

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
  function pick(i: number) {
    play(false);
    set(i);
  }
  function step(direction: number) {
    play(false);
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
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchStart={(e) => {
        if (
          (e.target as Element).closest(
            ".showcaseDemo,.browserSpace,button,a,select",
          )
        ) {
          start.current = null;
          return;
        }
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
      <div className="hidden" aria-live={running ? "off" : "polite"}>
        {index + 1} of {count}. {items[index].title}
      </div>
      <div
        className="featureControls"
        onFocus={(e) => {
          if (!e.target.hasAttribute("data-playback")) play(false);
        }}
      >
        <div
          className="featurePicker"
          role="group"
          aria-label="Pick a featured project"
        >
          {items.map((p, i) => (
            <button
              key={p.slug}
              style={{ "--ink": p.scene?.accent } as React.CSSProperties}
              aria-label={"Show " + (p.showcase?.label ?? p.title)}
              aria-pressed={i === index}
              title={p.title}
              onClick={() => pick(i)}
            >
              {p.scene ? (
                <i
                  aria-hidden
                  style={{
                    maskImage:
                      "url(/art/projects/" + p.scene.folder + "/sign.svg)",
                  }}
                />
              ) : (
                <b>{i + 1}</b>
              )}
              <span>{p.showcase?.label ?? p.title}</span>
              {running && index === i && (
                <i
                  className="progress"
                  aria-hidden
                  style={{ animationDuration: interval + "ms" }}
                />
              )}
            </button>
          ))}
        </div>
        <div
          className="compactPicker"
          style={{ "--ink": items[index].scene?.accent } as React.CSSProperties}
        >
          <select
            aria-label="Featured project"
            value={index}
            onPointerDown={() => play(false)}
            onChange={(e) => pick(Number(e.currentTarget.value))}
          >
            {items.map((p, i) => (
              <option key={p.slug} value={i}>
                {i + 1}. {p.showcase?.label ?? p.title}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden />
          {running && (
            <i
              key={index}
              className="compactProgress"
              aria-hidden
              style={{ animationDuration: interval + "ms" }}
            />
          )}
        </div>
        {count > 1 && (
          <div className="tools">
            <button
              aria-label="Previous featured project"
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            {motion && (
              <button
                data-playback
                aria-label={(playing ? "Pause" : "Play") + " featured projects"}
                onClick={() => play(!playing)}
              >
                {playing ? <Pause /> : <Play />}
              </button>
            )}
            <button aria-label="Next featured project" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div
        className="slides"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hover(true);
        }}
        onPointerLeave={() => hover(false)}
        onPointerDown={(e) => {
          if ((e.target as Element).closest(".showcaseDemo")) play(false);
        }}
        onFocus={(e) => {
          hold(true);
          if (e.target.closest(".launchDemo")) play(false);
          if (e.target.closest(".showcaseDemo,.projectBrowser")) play(false);
        }}
        onBlur={() => hold(false)}
      >
        {items.map((p, i) => (
          <Panel
            key={p.slug}
            scene={p.scene}
            inert={i !== index}
            className={
              "slide" +
              (p.sandbox && p.sandbox !== "emnist" ? " windowSlide" : "")
            }
          >
            <i data-midpoint aria-hidden />
            <div className="featureStory">
              <h3>
                <a href={"/projects/" + p.slug}>
                  {p.title} <ArrowUpRight aria-hidden />
                </a>
              </h3>
              <p>{p.showcase?.copy ?? p.summary}</p>
              <Stack items={p.technologies} />
              <ProjectActions
                p={p}
                embedded={!!p.sandbox && p.sandbox !== "emnist"}
              />
            </div>
            {p.sandbox && p.sandbox !== "emnist" ? (
              <ProjectBrowser
                site={p.sandbox}
                active={index === i}
                interact={() => play(false)}
              />
            ) : (
              <ShowcaseDemo p={p} />
            )}
          </Panel>
        ))}
      </div>
    </div>
  );
}
