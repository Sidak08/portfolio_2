export type Table = {
  id: number;
  x: number;
  y: number;
  seats: number;
  round: boolean;
  turned: boolean;
};
export type Booking = {
  id: number;
  table: number;
  guest: string;
  party: number;
  date: string;
  time: number;
  seated: boolean;
};
export const slots = Array.from({ length: 11 }, (_, i) => 17 * 60 + i * 30);
export const clock = (t: number) =>
  (Math.floor(t / 60) % 12) + ":" + (t % 60 ? "30" : "00") + " PM";
export const original: Table[] = [2, 4, 6, 2, 4, 2, 4, 4, 6, 4, 2, 4].map(
  (seats, i) => ({
    id: i + 1,
    x: [90, 240, 430, 590][i % 4],
    y: [80, 190, 300][Math.floor(i / 4)],
    seats,
    round: [0, 3, 5, 7, 10].includes(i),
    turned: false,
  }),
);
export const day = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Toronto" }).format(
    new Date(),
  );
export function seed(date: string): Booking[] {
  return [
    "Maya",
    "Eli",
    "Sam",
    "Asha",
    "Luca",
    "Noor",
    "Kit",
    "Ravi",
    "Ari",
    "Dev",
    "Alex",
    "Jo",
  ].map((guest, i) => ({
    guest,
    date,
    id: i + 1,
    table: [1, 3, 4, 6, 7, 8, 10, 11, 12, 1, 2, 5][i],
    party: [2, 5, 2, 2, 4, 3, 3, 2, 4, 2, 4, 3][i],
    time: slots[[0, 3, 4, 3, 4, 5, 2, 4, 6, 4, 7, 8][i]],
    seated: [1, 3, 6, 9].includes(i),
  }));
}
export function occupying(b: Booking, date: string, time: number) {
  return b.date === date && b.time <= time && time < b.time + 90;
}
export function conflict(bookings: Booking[], b: Booking) {
  return bookings.some(
    (other) =>
      other.id !== b.id &&
      other.date === b.date &&
      other.table === b.table &&
      Math.abs(other.time - b.time) < 90,
  );
}
export function available(
  tables: Table[],
  bookings: Booking[],
  party: number,
  date: string,
  time: number,
) {
  return tables
    .filter(
      (t) =>
        t.seats >= party &&
        !conflict(bookings, {
          id: -1,
          guest: "",
          party,
          seated: false,
          table: t.id,
          date,
          time,
        }),
    )
    .sort((a, b) => a.seats - b.seats);
}
export function bounds(t: Table) {
  const width = t.seats === 6 ? 104 : t.seats === 4 ? 76 : 60,
    height = t.seats === 6 ? 86 : 80;
  return t.turned ? [height, width] : [width, height];
}
export function fits(t: Table, all: Table[]) {
  const [w, h] = bounds(t);
  if (
    t.x - w / 2 < 34 ||
    t.x + w / 2 > 646 ||
    t.y - h / 2 < 26 ||
    t.y + h / 2 > 354
  )
    return false;
  return all.every((other) => {
    const [ow, oh] = bounds(other);
    return (
      t.id === other.id ||
      Math.abs(other.x - t.x) >= (w + ow) / 2 + 6 ||
      Math.abs(other.y - t.y) >= (h + oh) / 2 + 6
    );
  });
}
export function insert(tables: Table[], round: boolean) {
  const id = Math.max(0, ...tables.map((t) => t.id)) + 1;
  for (let y = 70; y <= 310; y += 10)
    for (let x = 70; x <= 610; x += 10) {
      const candidate = { x, y, seats: 2, round, turned: false, id };
      if (fits(candidate, tables)) return candidate;
    }
}
