import { useRef, useState } from "react";
import { fits, type Table, type Booking } from "./engine";
type Props = {
  tables: Table[];
  selected: number;
  active: Booking[];
  editing: boolean;
  select: (id: number) => void;
  move: (t: Table) => void;
};
export default function Plan({
  tables,
  selected,
  active,
  editing,
  select,
  move,
}: Props) {
  const svg = useRef<SVGSVGElement>(null),
    drag = useRef<{
      x: number;
      y: number;
      pointer: number;
      table: Table;
    } | null>(null);
  const [ghost, preview] = useState<Table>();
  function point(e: React.PointerEvent) {
    const loc = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.current!.getScreenCTM()!.inverse(),
    );
    return loc;
  }
  function target(e: React.PointerEvent) {
    const d = drag.current!,
      p = point(e);
    return {
      ...d.table,
      x: Math.round((p.x - d.x) / 10) * 10,
      y: Math.round((p.y - d.y) / 10) * 10,
    };
  }
  return (
    <svg
      className={"floor" + (editing ? " editing" : "")}
      viewBox="0 0 680 432"
      ref={svg}
      role="group"
      aria-label="Neon Bistro floor plan"
    >
      <defs>
        <pattern
          id="floorGrid"
          width={editing ? 10 : 32}
          height={editing ? 10 : 32}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 32V0H32"
            stroke={editing ? "#456488" : "#223551"}
            strokeWidth="1.5"
            fill="none"
          />
        </pattern>
        <g id="potted">
          <rect x="-11" y="0" width="22" height="16" fill="#936f76" />
          <path fill="#277f79" d="M-17 2v-14h10v-8h13v9h12v14h-9v6H-8V2Z" />
          <path stroke="#77e6bc" strokeWidth="4" d="M-12-8l10 9v-15m11 7-8 9" />
        </g>
      </defs>
      <rect x="12" y="12" width="656" height="400" fill="#14223b" />
      <rect x="12" y="12" width="656" height="400" fill="url(#floorGrid)" />
      <path
        d="M226 411H13V12H667V411H322"
        fill="none"
        stroke="#2c4362"
        strokeWidth="16"
      />
      <path
        d="M226 405H19V18H661V405H322"
        fill="none"
        stroke="#6385b2"
        strokeWidth="3"
      />
      {[80, 225, 385, 530].map((x) => (
        <path key={x} d={`M${x} 12h70`} strokeWidth="6" stroke="#87cafa" />
      ))}
      <path d="M42 359H640M333 30V359" stroke="#52688a" strokeDasharray="5 7" />
      <path
        d="M226 411v-43m0 0a43 43 0 0 1 43 43m53 0v-43m0 0a43 43 0 0 0-43 43"
        stroke="#7894ba"
        fill="none"
        strokeWidth="2"
      />
      <text x="274" y="395" fill="#bdd7fa" fontSize="13" textAnchor="middle">
        ENTRY
      </text>
      <path
        d="M418 398v-29h166v29"
        fill="#283857"
        stroke="#879bd5"
        strokeWidth="3"
      />
      <path d="M430 378h22v14h-22z" fill="#6dddeb" />
      <text x="468" y="389" fill="#d2deff" fontSize="14">
        Reception
      </text>
      {[54, 174, 376, 627].map((x) => (
        <use key={x} href="#potted" x={x} y="384" />
      ))}
      {ghost && (
        <path
          d={`M0 ${ghost.y}H680M${ghost.x} 0V430`}
          stroke="#fff"
          strokeDasharray="6 4"
        />
      )}
      {tables.map((table) => {
        const t = ghost?.id === table.id ? ghost : table,
          booking = active.find((b) => b.table === t.id);
        const color =
          t === ghost && !fits(t, tables)
            ? "#fa8098"
            : editing
              ? "#91baff"
              : booking?.seated
                ? "#74ddf7"
                : booking
                  ? "#c3a4ff"
                  : "#83e7be";
        const width = t.seats === 6 ? 88 : t.seats === 4 ? 64 : 48;
        const chairs = t.seats / 2;
        return (
          <g
            key={table.id}
            className="furniture"
            role="button"
            tabIndex={0}
            aria-pressed={selected === table.id}
            aria-label={`Table ${t.id}, ${t.seats} seats, ${booking?.seated ? "seated" : booking ? "reserved" : "open"}`}
            transform={`translate(${t.x} ${t.y})`}
            style={{ color }}
            onClick={() => {
              if (!editing) select(table.id);
            }}
            onPointerDown={(e) => {
              if (!editing || !e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const p = point(e);
              drag.current = {
                x: p.x - table.x,
                y: p.y - table.y,
                table,
                pointer: e.pointerId,
              };
              select(table.id);
            }}
            onPointerMove={(e) => {
              if (drag.current?.pointer === e.pointerId) preview(target(e));
            }}
            onPointerUp={(e) => {
              if (drag.current?.pointer === e.pointerId) {
                const next = target(e);
                drag.current = null;
                preview(undefined);
                move(next);
              }
            }}
            onLostPointerCapture={() => {
              drag.current = null;
              preview(undefined);
            }}
            onKeyDown={(e) => {
              if (["Enter", " "].includes(e.key)) {
                e.preventDefault();
                select(t.id);
              }
              if (editing && e.key.startsWith("Arrow")) {
                e.preventDefault();
                select(t.id);
                move({
                  ...t,
                  x:
                    t.x +
                    (e.key === "ArrowRight"
                      ? 10
                      : e.key === "ArrowLeft"
                        ? -10
                        : 0),
                  y:
                    t.y +
                    (e.key === "ArrowDown"
                      ? 10
                      : e.key === "ArrowUp"
                        ? -10
                        : 0),
                });
              }
            }}
          >
            <g transform={t.turned ? "rotate(90)" : ""}>
              <rect
                className="selectedTable"
                x={-width / 2 - 6}
                y="-42"
                width={width + 12}
                height="84"
                rx="8"
                fill="transparent"
                strokeWidth="2"
              />
              {[-1, 1].map((d) =>
                Array.from({ length: chairs }, (_, i) => (
                  <g
                    key={d + ":" + i}
                    transform={`translate(${(i - (chairs - 1) / 2) * 26} ${d * 32})`}
                  >
                    <rect
                      x="-9"
                      y="-6"
                      width="18"
                      height="12"
                      rx="3"
                      fill="#121c32"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d={`M-7 ${d * 4}h14`}
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                  </g>
                )),
              )}
              <rect
                x={-width / 2}
                y="-22"
                width={width}
                height="44"
                rx={t.round ? 22 : 5}
                fill="#091325"
                stroke="currentColor"
                strokeWidth="2"
              />
              <rect
                x={-width / 2}
                y="-22"
                width={width}
                height="44"
                rx={t.round ? 22 : 5}
                fill="currentColor"
                opacity={
                  editing ? 0.12 : booking?.seated ? 0.8 : booking ? 0.4 : 0.09
                }
              />
            </g>
            <text
              x="0"
              y="8"
              textAnchor="middle"
              fontSize="26"
              fontWeight="650"
              fill={booking?.seated && !editing ? "#091325" : "white"}
            >
              {t.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
