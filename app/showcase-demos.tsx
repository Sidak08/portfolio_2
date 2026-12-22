"use client";

import { useEffect, useRef, useState } from "react";
import { BatteryFull, RotateCcw, Signal, Wifi, Check } from "lucide-react";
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
function Checkout() {
  const [order, update] = useState({ requests: 0, tickets: new Set<string>() });
  function submit(key: string) {
    // Retries of a checkout share a key. Only a new key adds a ticket.
    update(({ requests, tickets }) => ({
      requests: requests + 1,
      tickets: new Set(tickets).add(key),
    }));
  }
  const attempts = order.requests;
  return (
    <>
      <h4>Checkout demo</h4>
      <dl className="ticket">
        <dt>Requests sent</dt>
        <dd>{attempts}</dd>
        <dt>Kitchen tickets</dt>
        <dd>{order.tickets.size}</dd>
      </dl>
      <div className="demoButtons">
        <button onClick={() => submit("sample-pickup")}>
          {attempts ? "Retry order" : "Test order"}
        </button>
        <button
          aria-label="Reset checkout"
          onClick={() => update({ requests: 0, tickets: new Set() })}
        >
          <RotateCcw />
        </button>
      </div>
      <small aria-live="polite">
        {attempts > 1
          ? attempts + " attempts, still one ticket."
          : attempts
            ? "Ticket created. Try again."
            : "Local example · No real order"}
      </small>
    </>
  );
}
function Seating() {
  const [table, choose] = useState(0);
  const seats = [2, 4, 2, 4, 6, 4];
  return (
    <>
      <h4>Choose a table</h4>
      <div className="floorPlan">
        {seats.map((size, i) => (
          <button
            key={i}
            aria-pressed={table === i}
            aria-label={`Table ${i + 1}, ${size} seats`}
            onClick={() => choose(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <small aria-live="polite">
        Sample layout · Table {table + 1}, {seats[table]} seats
      </small>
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
  checkout: Checkout,
  seating: Seating,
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
