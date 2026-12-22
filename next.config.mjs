import { mkdirSync, copyFileSync } from "node:fs";
// Keep the matching single-threaded runtime local and out of the home page.
mkdirSync("public/ort", { recursive: true });
for (const ext of ["mjs", "wasm"]) {
  const file = "ort-wasm-simd-threaded." + ext;
  copyFileSync(
    "node_modules/onnxruntime-web/dist/" + file,
    "public/ort/" + file,
  );
}
export default { devIndicators: false };
