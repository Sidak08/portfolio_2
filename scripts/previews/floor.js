// Coordinates in the editor's native floor-plan space, independent of zoom.
const portrait = innerWidth < 500;
const columns = portrait ? 3 : 4;
const width = columns * 150,
  height = (12 / columns) * 134;
const tables = new Set(["Round Table", "Rectangle Table", "Square Table"]);
export function isTable(item) {
  return tables.has(item?.title);
}

const zoom = 0.88;
let scale, left, top;
export function viewport(ctx, mode) {
  const sidebar = innerWidth < 500 ? 0 : 64;
  const tools = mode === "edit" ? (innerWidth < 500 ? 74 : 168) : 0;
  const header = innerWidth < 500 ? 58 : 0;
  scale = Math.max(
    0.1,
    zoom *
      Math.min(
        (innerWidth - sidebar - tools - 24) / width,
        (innerHeight - header - 74) / height,
      ),
  );
  left = (innerWidth + sidebar + tools - width * scale) / 2;
  top = (innerHeight + header - 42 - height * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, left, top);
}
export function coordinates(e) {
  const point = e.touches?.[0] ?? e;
  return {
    clientX: (point.clientX - left) / scale,
    clientY: (point.clientY - top) / scale,
  };
}
export function labels(ctx, items, offset) {
  ctx.save();
  ctx.translate(offset.x, offset.y);
  ctx.font = "bold 16px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#101521";
  for (const t of items)
    if (t.number) {
      ctx.fillText(String(t.number), t.x + t.width / 2, t.y + t.height / 2);
      if (t.reservation.length) {
        ctx.beginPath();
        ctx.arc(t.x + t.width - 6, t.y + 5, 6, 0, 2 * Math.PI);
        ctx.fillStyle = "#ffbd5c";
        ctx.fill();
        ctx.fillStyle = "#101521";
      }
    }
  ctx.restore();
}
function layout() {
  const elementsArray = [];
  function add(title, x, y, w, h, number) {
    elementsArray.push({
      title,
      x: x - w / 2,
      y: y - h / 2,
      width: w,
      height: h,
      number,
      id: elementsArray.length + 1,
      selected: false,
      reSize: false,
      reservation: [],
    });
  }
  for (let i = 0; i < 12; i++) {
    const col = i % columns,
      x = col * 150 + 75,
      y = Math.floor(i / columns) * 134 + 67;
    const booth = col === 0;
    const round = col === columns - 1;
    add(
      booth ? "Rectangle Table" : round ? "Round Table" : "Square Table",
      x,
      y,
      booth ? 82 : 54,
      booth ? 46 : 54,
      i + 1,
    );
    for (const sign of [-1, 1]) {
      add(booth ? "Sofa" : "Chair", x, y + sign * 41, booth ? 88 : 31, 18);
      if (!booth && !round) add("Chair", x + sign * 43, y, 17, 28);
    }
  }
  const line = (...points) => [
    { x: false, y: false },
    ...points.map(([x, y]) => ({ x, y })),
  ];
  const mid = width / 2;
  return {
    elementsArray,
    upComingReservations: [],
    linesArray: [
      line(
        [mid - 42, height],
        [0, height],
        [0, 0],
        [width, 0],
        [width, height],
        [mid + 42, height],
      ),
      line([150, 0], [150, 100]),
      line([150, height - 100], [150, height]),
      [{ x: false, y: false }],
    ],
  };
}
export default {
  async post(url) {
    if (url === "/api/get_data/dashboard")
      return { data: { success: true, ...layout() } };
    if (url === "/api/save_data/dashboard") return { data: { success: true } };
    throw new Error("Unknown demo operation");
  },
};
