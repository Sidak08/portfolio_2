import { useEffect, useRef, useState } from "react";
import { Undo2, Eraser } from "lucide-react";
import {
  loadModel,
  nativePixels,
  preprocess,
  rank,
  type Example,
  type Signals,
} from "./model";
import { MapImage, Network } from "./network";
import "./classifier.css";
type Frame = { picture: ImageData; sample: Example | null };
export default function Classifier() {
  const canvas = useRef<HTMLCanvasElement>(null),
    pen = useRef<number | null>(null),
    history = useRef<Frame[]>([]);
  const [revision, change] = useState(0),
    [brush, setBrush] = useState(22),
    [digits, limit] = useState(true);
  const [model, ready] = useState<Awaited<ReturnType<typeof loadModel>>>(),
    [error, fail] = useState(false),
    [attempt, retry] = useState(0);
  const [signals, show] = useState<Signals | null>(null),
    [drawing, draw] = useState(false);
  const sample = useRef<Example | null>(null),
    touched = useRef(false);
  function remember() {
    touched.current = true;
    history.current = [
      ...history.current.slice(-23),
      {
        picture: canvas.current!.getContext("2d")!.getImageData(0, 0, 280, 280),
        sample: sample.current,
      },
    ];
  }
  function display(example: Example | null, save = true) {
    if (save) remember();
    const ctx = canvas.current!.getContext("2d")!;
    ctx.clearRect(0, 0, 280, 280);
    sample.current = example;
    if (example) {
      const bytes = atob(example.bytes);
      for (let i = 0; i < 784; i++) {
        ctx.fillStyle = "rgba(255,255,255," + bytes.charCodeAt(i) / 255 + ")";
        ctx.fillRect((i % 28) * 10, Math.floor(i / 28) * 10, 10, 10);
      }
    }
    show(null);
    change((v) => v + 1);
  }
  useEffect(() => {
    const abort = new AbortController();
    let dispose: (() => Promise<void>) | undefined;
    loadModel(abort.signal)
      .then((loaded) => {
        if (abort.signal.aborted) {
          void loaded.dispose();
          return;
        }
        dispose = loaded.dispose;
        ready(loaded);
        if (!touched.current)
          display(
            loaded.examples.find((s) => s.label === "7")!,
            false,
          );
      })
      .catch(() => {
        if (!abort.signal.aborted) fail(true);
      });
    return () => {
      abort.abort();
      void dispose?.();
    };
  }, [attempt]);
  useEffect(() => {
    if (!model || drawing) return;
    let cancelled = false;
    const timer = setTimeout(
      () => {
        const input = sample.current
          ? nativePixels(
              Uint8Array.from(atob(sample.current.bytes), (c) =>
                c.charCodeAt(0),
              ),
            )
          : preprocess(canvas.current!);
        if (!input) {
          show(null);
          return;
        }
        model
          .infer(input)
          .then((out) => {
            if (!cancelled) show(out);
          })
          .catch(() => {
            if (!cancelled) fail(true);
          });
      },
      sample.current ? 0 : 160,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [revision, drawing, model]);
  function stroke(e: React.PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget,
      ctx = el.getContext("2d")!,
      rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * 280) / rect.width,
      y = ((e.clientY - rect.top) * 280) / rect.height;
    if (e.type === "pointerdown") {
      if (pen.current !== null || e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      pen.current = e.pointerId;
      remember();
      draw(true);
      show(null);
      if (sample.current) {
        ctx.clearRect(0, 0, 280, 280);
        sample.current = null;
      }
      ctx.lineCap = "round";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = brush;
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
    if (pen.current !== e.pointerId) return;
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
  function end() {
    if (pen.current !== null) {
      pen.current = null;
      draw(false);
      change((n) => n + 1);
    }
  }
  const scores = signals ? rank(signals.logits, digits) : [];
  const format = (v: number) =>
    v > 99.95 ? ">99.9%" : v < 0.05 ? "<0.1%" : v.toFixed(1) + "%";
  return (
    <div className="demoApp classifier">
      <div className="demoTop">
        <h3>Handwriting reader</h3>
        <div className="demoTabs">
          {["Digits", "All characters"].map((label, i) => (
            <button
              key={label}
              aria-pressed={digits === (i === 0)}
              onClick={() => {
                limit(!i);
                if (
                  i === 0 &&
                  sample.current &&
                  !/\d/.test(sample.current.label)
                )
                  display(model?.examples[0] ?? null);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="reader">
        <div>
          <p className="hint drawHint">Draw here to replace the sample.</p>
          <div className="inkpad">
            <canvas
              width="280"
              height="280"
              ref={canvas}
              aria-label="Draw a handwritten character or pick a sample below"
              onPointerDown={stroke}
              onPointerMove={stroke}
              onPointerUp={end}
              onPointerCancel={end}
              onLostPointerCapture={end}
            />
          </div>
          <div className="penTools">
            <label>
              Brush
              <input
                type="range"
                min="10"
                max="40"
                value={brush}
                onChange={(e) => setBrush(+e.target.value)}
              />
            </label>
            <button
              disabled={!history.current.length || drawing}
              onClick={() => {
                const last = history.current.pop()!;
                sample.current = last.sample;
                canvas
                  .current!.getContext("2d")!
                  .putImageData(last.picture, 0, 0);
                show(null);
                change((n) => n + 1);
              }}
            >
              <Undo2 />
              Undo
            </button>
            <button disabled={drawing} onClick={() => display(null)}>
              <Eraser />
              Clear
            </button>
          </div>
        </div>
        <div className="readout">
          <div className="prediction" role="status">
            {error ? (
              <>
                <p>Couldn’t run the model.</p>
                <button
                  onClick={() => {
                    fail(false);
                    ready(undefined);
                    retry((n) => n + 1);
                  }}
                >
                  Retry
                </button>
              </>
            ) : !model ? (
              "Loading the local model…"
            ) : scores.length ? (
              <>
                <b>{scores[0].letter}</b>
                <div>
                  <strong>{format(scores[0].percent)}</strong>
                  <small>
                    {digits ? "Digit confidence" : "All 62 classes"}
                  </small>
                </div>
              </>
            ) : drawing ? (
              "Reading strokes…"
            ) : (
              "Draw a character"
            )}
            {signals && (
              <div className="processed">
                <MapImage grayscale values={signals.input} size={28} />
                <small>28 × 28</small>
              </div>
            )}
          </div>
          <div className="probabilities">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i}>
                <b>{scores[i]?.letter ?? "–"}</b>
                <i>
                  <em
                    style={{
                      transform:
                        "scaleX(" + (scores[i]?.percent ?? 0) / 100 + ")",
                    }}
                  />
                </i>
                <small>{scores[i] ? format(scores[i].percent) : "—"}</small>
              </div>
            ))}
          </div>
          <small>
            {digits
              ? "Top five · Scores compare digits 0–9 only."
              : "Scores include digits, uppercase and lowercase letters."}
          </small>
        </div>
      </div>
      <div className="demoFlex examples">
        <small>EMNIST samples</small>
        {model?.examples
          .filter((s) => !digits || /\d/.test(s.label))
          .map((s) => (
            <button
              key={s.index}
              aria-label={"Load sample " + s.label}
              aria-pressed={sample.current?.index === s.index}
              onClick={() => display(s)}
            >
              {s.label}
            </button>
          ))}
        <small>
          {sample.current
            ? "Test #" + sample.current.index
            : "Draw or choose an input"}
        </small>
      </div>
      <Network signals={signals} />
      <details>
        <summary>How it works</summary>
        <p>
          I trained the original PyTorch ConvMLP on EMNIST ByClass for this
          demo. ONNX Runtime runs it in this browser. Drawings are centered
          within 24 pixels of a 28 × 28 grid and transposed to match the
          dataset. Test samples use their original pixels. The preview shows
          that input upright.
        </p>
      </details>
    </div>
  );
}
