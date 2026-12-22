import { useState, useRef, useEffect } from "react";
import type { Signals } from "./model";
const steps = [
  [
    "input",
    "Input",
    "The drawing is centered, reduced to grayscale and transposed into the native EMNIST orientation.",
  ],
  ["conv1", "Conv 1", "Each 3 × 3 filter measures a different local pattern."],
  [
    "norm1",
    "Norm 1",
    "Batch normalization uses statistics saved during training.",
  ],
  ["relu1", "ReLU 1", "Only positive responses pass through."],
  [
    "pool1",
    "Pool 1",
    "Max pooling keeps the strongest response in each 2 × 2 region.",
  ],
  [
    "conv2",
    "Conv 2",
    "The second convolution combines the first 32 maps into 64 new features.",
  ],
  [
    "norm2",
    "Norm 2",
    "Each channel is normalized and scaled using its own learned parameters.",
  ],
  ["relu2", "ReLU 2", "Negative responses are set to zero before pooling."],
  ["pool2", "Pool 2", "A second max pool reduces each channel to a 7 × 7 map."],
  [
    "average",
    "Average",
    "Adaptive average pooling averages the 49 values of each channel.",
  ],
  ["flatten", "Flatten", "The pooled features become a vector of 64 numbers."],
  [
    "hidden",
    "MLP",
    "A linear layer and ReLU produce 128 hidden activations. Dropout is off during inference.",
  ],
  [
    "logits",
    "Output",
    "The final linear layer produces 62 raw scores. Softmax turns the selected scores into probabilities.",
  ],
];
export function MapImage({
  values,
  grayscale = false,
  size,
}: {
  values: Float32Array;
  grayscale?: boolean;
  size: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!,
      img = ctx.createImageData(size, size);
    const max = grayscale ? 1 : Math.max(1e-6, ...Array.from(values, Math.abs));
    for (let i = 0; i < values.length; i++) {
      const x = values[(i % size) * size + Math.floor(i / size)] / max;
      img.data.set(
        grayscale
          ? [255 * x, 255 * x, 255 * x, 255]
          : x < 0
            ? [239 * -x, 117 * -x, 84 * -x, 255]
            : [209 * x, 184 * x, 255 * x, 255],
        i * 4,
      );
    }
    ctx.putImageData(img, 0, 0);
  }, [values, size, grayscale]);
  return <canvas aria-hidden width={size} height={size} ref={ref} />;
}
export function Network({ signals }: { signals: Signals | null }) {
  const [step, set] = useState(3),
    [channel, pick] = useState(0);
  const [key, title, info] = steps[step],
    data = signals?.[key];
  const size = [28, 28, 28, 28, 14, 14, 14, 14, 7, 1, 1, 1, 1][step],
    n = size * size,
    channels = (data?.length || 0) / n;
  const start = channel * n,
    slice = data?.subarray(start, start + n);
  function go(i: number) {
    set(i);
    pick(0);
  }
  return (
    <details className="network">
      <summary>Explore the neural network</summary>
      <div className="demoFlex">
        {steps.map(([, name], i) => (
          <button key={name} onClick={() => go(i)} aria-pressed={i === step}>
            {name}
          </button>
        ))}
      </div>
      <div className="layers">
        <div>
          <h4>
            {title}{" "}
            {signals && (
              <small>
                · {channels}
                {size > 1 || step === 9 ? " × " + size + " × " + size : ""}
              </small>
            )}
          </h4>
          <p>{info}</p>
          <div className="demoFlex">
            <button disabled={!step} onClick={() => go(step - 1)}>
              Previous
            </button>
            <button
              disabled={step === steps.length - 1}
              onClick={() => go(step + 1)}
            >
              Next layer
            </button>
          </div>
        </div>
        {data && slice ? (
          <div>
            <div className="mapStrip">
              {Array.from({ length: channels }, (_, i) => (
                <button
                  key={i}
                  aria-label={(size > 1 ? "Channel " : "Unit ") + (i + 1)}
                  aria-pressed={channel === i}
                  onPointerEnter={() => pick(i)}
                  onClick={() => pick(i)}
                  onFocus={() => pick(i)}
                >
                  {size > 1 ? (
                    <MapImage
                      values={data.subarray(i * n, (i + 1) * n)}
                      size={size}
                    />
                  ) : (
                    i + 1
                  )}
                </button>
              ))}
            </div>
            <small>
              {size > 1 ? "Channel" : "Unit"} {channel + 1} ·{" "}
              {n > 1
                ? "Peak " + Math.max(...slice).toFixed(3)
                : slice[0].toFixed(3)}{" "}
              {n > 1 &&
                " · Upright maps, scaled per channel. Violet + / amber −"}
            </small>
          </div>
        ) : (
          <p>Draw a character to inspect its activations.</p>
        )}
      </div>
    </details>
  );
}
