"use client";
import { useState } from "react";
import type { Project } from "../content/data";
import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Billboard({ items }: { items: Project[] }) {
  const [index, set] = useState(0);
  if (!items.length) return null;
  const p = items[index];
  return (
    <div className="bill">
      <img
        width="256"
        height="192"
        loading="lazy"
        src="/art/back-buildings.png"
        alt=""
      />
      <img
        width="352"
        height="192"
        loading="lazy"
        src="/art/foreground.png"
        alt=""
      />
      <div>
        <div className="tools">
          <button
            aria-label="Previous featured project"
            onClick={() => set((index + items.length - 1) % items.length)}
          >
            <ChevronLeft />
          </button>
          <small>FEATURED / 0{index + 1}</small>
          <button
            aria-label="Next featured project"
            onClick={() => set((index + 1) % items.length)}
          >
            <ChevronRight />
          </button>
        </div>
        <a aria-live="polite" href={"/projects/" + p.slug}>
          {p.title} ↗
        </a>
      </div>
    </div>
  );
}
