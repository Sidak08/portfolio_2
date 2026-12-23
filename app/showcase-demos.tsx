"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { Project } from "../content/data";

// Each example runs entirely in the browser. No model, order or booking API.
function Drawing() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<number | null>(null);
  const replace = useRef(true);
  function sample(text: string) {
    const ctx = canvas.current!.getContext("2d")!;
    ctx.clearRect(0, 0, 28, 28);
    ctx.font = "bold 26px monospace";
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText(text, 14, 23);
    replace.current = true;
  }
  useEffect(() => sample("A"), []);

  function mark(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drawing.current !== e.pointerId) return;
    const el = e.currentTarget;
    const ctx = el.getContext("2d")!;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 28;
    const y = ((e.clientY - rect.top) / rect.height) * 28;
    if (e.type === "pointerdown") {
      if (replace.current) sample("");
      replace.current = false;
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#fff";
      ctx.moveTo(x, y);
    }
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
  return (
    <>
      <h4>Input preview</h4>
      <div className="pixelInput">
        <canvas
          ref={canvas}
          width={28}
          height={28}
          aria-label="Draw a 28 by 28 pixel input, or choose a sample below"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drawing.current = e.pointerId;
            mark(e);
          }}
          onPointerMove={mark}
          onLostPointerCapture={() => (drawing.current = null)}
        />
      </div>
      <div className="demoButtons">
        {["A", "O", "0"].map((c) => (
          <button
            key={c}
            aria-label={"Show sample " + c}
            onClick={() => sample(c)}
          >
            {c}
          </button>
        ))}
        <button onClick={() => sample("")}>Clear</button>
      </div>
      <small>Draw on the 28 × 28 grid</small>
    </>
  );
}
const tints = {
  Violet: "#6844ba",
  Rose: "#b13568",
  Jade: "#166650",
  Blue: "#224679",
  Midnight: "#101124",
};
function StatusBar() {
  const [tint, choose] = useState(tints.Jade);
  const selected =
    Object.entries(tints).find(([, color]) => tint === color)?.[0] ?? "Custom";
  const [r, g, b] = tint
    .slice(1)
    .match(/../g)!
    .map((hex) => {
      const value = parseInt(hex, 16) / 255;
      return value <= 0.04045
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
  const darkInk = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179;
  return (
    <section className="statusPreview" aria-label="iOS status bar preview">
      <div
        className="phoneStatus"
        style={{ backgroundColor: tint, color: darkInk ? "black" : "white" }}
        aria-hidden
      >
        <b>9:41</b>
        <svg className="phoneNotch" viewBox="0 0 100 23">
          <path
            fill="#050506"
            d="M0 0H100Q95 0 95 5V8Q95 22 81 22H19Q5 22 5 8V5Q5 0 0 0"
          />
          <rect x="37" y="7" width="26" height="3" rx="1.5" fill="#252529" />
          <circle cx="72" cy="8.5" r="3.4" fill="#14141b" />
          <circle cx="72" cy="8.5" r="2.2" fill="#111f38" />
          <circle cx="71.5" cy="8" r=".85" fill="#505d82" />
        </svg>
        <svg
          className="phoneIndicators"
          viewBox="0 0 70 14"
          fill="currentColor"
        >
          {[5, 7, 10, 13].map((h, i) => (
            <rect
              key={h}
              width="3.5"
              height={h}
              rx="1"
              x={5 * i}
              y={13.5 - h}
            />
          ))}
          <path d="M23 4Q31 -3 39 4L37 6Q31 1 25 6ZM26 7Q31 2.8 36 7L34 9Q31 6.6 28 9ZM29 10Q31 8.4 33 10L31 12.5Z" />
          <rect
            x="44"
            y="1"
            width="23"
            height="12"
            rx="3.4"
            fill="none"
            stroke="currentColor"
            opacity=".6"
          />
          <rect x="45.6" y="2.6" width="18.5" height="8.8" rx="2" />
          <path d="M68.5 5q3 2 0 4Z" opacity=".7" />
        </svg>
      </div>
      <section className="phonePalette" aria-label="Status bar color">
        <h4>Status bar tint</h4>
        <fieldset className="swatches" aria-label="Preset colors">
          {Object.entries(tints).map(([name, color]) => (
            <button
              key={color}
              aria-label={"Use " + name}
              title={name}
              aria-pressed={tint === color}
              onClick={() => choose(color)}
              style={{ "--tint": color } as React.CSSProperties}
            >
              {tint === color && <Check size={18} />}
            </button>
          ))}
        </fieldset>
        <label className="customTint">
          <input
            type="color"
            aria-label="Custom status bar color"
            value={tint}
            onChange={(e) => choose(e.target.value)}
          />
          <span aria-live="polite">{selected}</span>
          <code>{tint.toUpperCase()}</code>
        </label>
      </section>
    </section>
  );
}
const interactions = {
  drawing: Drawing,
  "status-bar": StatusBar,
};
export function ShowcaseDemo({ p }: { p: Project }) {
  const name = p.showcase?.interaction;
  if (!name) return null;
  const Demo = interactions[name];
  return (
    <div className="showcaseDemo">
      <Demo />
    </div>
  );
}
