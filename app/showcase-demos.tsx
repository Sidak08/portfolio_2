"use client";

import { useEffect, useRef, useState } from "react";
import { BatteryFull, Signal, Wifi, Check } from "lucide-react";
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
  const [selected, choose] = useState("Jade");
  const tint = tints[selected as keyof typeof tints];
  return (
    <>
      <h4>Tint the status bar</h4>
      <div className="statusPreview" aria-hidden>
        <div style={{ backgroundColor: tint }}>
          9:41 <Signal />
          <Wifi />
          <BatteryFull />
        </div>
        <code>{tint.toUpperCase()}</code>
      </div>
      <div className="swatches">
        {Object.entries(tints).map(([name, color]) => (
          <button
            key={color}
            aria-label={"Use " + name}
            title={name}
            aria-pressed={tint === color}
            onClick={() => choose(name)}
            style={{ "--tint": color } as React.CSSProperties}
          >
            {tint === color && <Check />}
          </button>
        ))}
      </div>
      <small aria-live="polite">iOS preview · {selected}</small>
    </>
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
