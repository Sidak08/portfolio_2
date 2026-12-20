"use client";
import { useState } from "react";
import type { Project } from "../content/data";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
export default function Billboard({ items }: { items: Project[] }) {
  const [index, set] = useState(0);
  if (!items.length) return null;
  const p = items[index];
  return (
    <div
      className="bill"
      role="region"
      aria-label="Featured projects"
      data-project={p.slug}
    >
      {["far-buildings", "back-buildings", "foreground"].map((layer, i) => (
        <img
          key={layer}
          width={i === 2 ? 352 : 256}
          height="192"
          alt=""
          loading="lazy"
          src={"/art/" + layer + ".png"}
        />
      ))}
      <div className="tools">
        <button
          aria-label="Previous featured project"
          onClick={() => set((index + items.length - 1) % items.length)}
        >
          <ChevronLeft />
        </button>
        <small>
          Featured {index + 1} of {items.length}
        </small>
        <button
          aria-label="Next featured project"
          onClick={() => set((index + 1) % items.length)}
        >
          <ChevronRight />
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {items.map((item, i) => (
          <div className="slide" key={item.slug} inert={index !== i}>
            <a href={"/projects/" + item.slug}>
              {item.title} <ArrowUpRight />
            </a>
            <p>{item.summary}</p>
            <small>{item.technologies.join(" · ")}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
