import * as ort from "onnxruntime-web/wasm";
export type Signals = Record<string, Float32Array>;
export type Example = { label: string; index: number; bytes: string };
export const labels =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

export async function loadModel(signal: AbortSignal) {
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = location.origin + "/ort/";
  const [model, data] = await Promise.all(
    ["emnist.onnx", "examples.json"].map((file) =>
      fetch("/models/" + file, { signal }),
    ),
  );
  if (!model.ok || !data.ok) throw Error("Download failed");
  const examples: Example[] = await data.json();
  const session = await ort.InferenceSession.create(await model.arrayBuffer(), {
    executionProviders: ["wasm"],
  });
  return {
    examples,
    dispose: () => session.release(),
    async infer(pixels: Float32Array) {
      const tensors = await session.run({
        image: new ort.Tensor("float32", pixels, [1, 1, 28, 28]),
      });
      const out: Signals = { input: pixels };
      for (const [key, value] of Object.entries(tensors))
        out[key] = value.data as Float32Array;
      return out;
    },
  };
}
export function rank(logits: Float32Array, digits: boolean) {
  const domain = Array.from(digits ? logits.slice(0, 10) : logits);
  const max = Math.max(...domain),
    weights = domain.map((x) => Math.exp(x - max)),
    sum = weights.reduce((a, b) => a + b, 0);
  return weights
    .map((w, i) => ({ letter: labels[i], percent: (100 * w) / sum }))
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 5);
}
// The original loader uses ToTensor only. The IDX files store the
// transpose of upright handwriting. The runtime receives that native order.
export function nativePixels(bytes: Uint8Array) {
  return Float32Array.from(
    bytes,
    (_, i) => bytes[(i % 28) * 28 + Math.floor(i / 28)] / 255,
  );
}
export function preprocess(canvas: HTMLCanvasElement) {
  const n = canvas.width,
    ink = canvas.getContext("2d")!.getImageData(0, 0, n, n).data;
  let left = n,
    right = -1,
    top = n,
    bottom = -1;
  for (let i = 0; i < n * n; i++)
    if (ink[i * 4 + 3] > 8) {
      left = Math.min(left, i % n);
      right = Math.max(right, i % n);
      top = Math.min(top, Math.floor(i / n));
      bottom = Math.max(bottom, Math.floor(i / n));
    }
  if (right < 0) return null;
  const small = document.createElement("canvas");
  small.width = small.height = 28;
  const ctx = small.getContext("2d")!,
    w = right - left + 1,
    h = bottom - top + 1,
    scale = 24 / Math.max(w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    canvas,
    left,
    top,
    w,
    h,
    14 - (w * scale) / 2,
    14 - (h * scale) / 2,
    w * scale,
    h * scale,
  );
  const px = ctx.getImageData(0, 0, 28, 28).data;
  return nativePixels(
    Uint8Array.from({ length: 784 }, (_, i) => px[i * 4 + 3]),
  );
}
