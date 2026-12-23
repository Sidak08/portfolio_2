import "./shared";
import { createRoot } from "react-dom/client";
import Dashboard from "@/src/app/dashboard/layout";
import "./reservations.css";
const furniture = [
  "activeDot",
  "inActiveDot",
  "chair",
  "sofa",
  "squareTable",
  "roundTable",
  "rectangleTable",
  "highChair",
];
awaitImages().catch(() => parent.postMessage("preview:error", "*"));
async function awaitImages() {
  await Promise.all(
    furniture.map((name) => {
      const img = new Image();
      img.src = name + ".svg";
      return img.decode();
    }),
  );
  createRoot(document.getElementById("app")).render(<Dashboard />);
}
