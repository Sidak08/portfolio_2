import menu from "./menu.json";
export const dishes = menu.items;
export const categories = menu.categories;
export const popular = [
  "curries-butter-chicken",
  "biriyani-vegetable-biriyani",
  "tandoori-paneer-tikka",
  "special-combos-veg-curry-combo",
  "side-orders-garlic-naan",
  "special-combos-non-veg-curry-combo",
  "curries-saag-paneer",
  "thali-butter-chicken-thali",
];
export type Dish = (typeof dishes)[number];
export type Line = {
  dish: Dish;
  option: string;
  qty: number;
  key: string;
  unit: number;
};
export const stages = [
  "New",
  "Preparing",
  "Ready for pickup",
  "Completed",
  "Cancelled",
] as const;
export type Order = {
  number: number;
  name: string;
  lines: Line[];
  stage: number;
  paid: boolean;
};
export const money = (cents: number) => "$" + (cents / 100).toFixed(2);
export function addLine(
  lines: Line[],
  dish: Dish,
  option: string,
  qty: number,
) {
  const group = dish.optionGroups[0],
    choice = group?.options.find((o) => o.id === option);
  if ((group?.required && !choice) || !Number.isInteger(qty) || qty < 1)
    return lines;
  const key = dish.id + "/" + option,
    existing = lines.find((l) => l.key === key);
  if (existing)
    return lines.map((l) => (l === existing ? { ...l, qty: l.qty + qty } : l));
  return [
    ...lines,
    {
      dish,
      key,
      qty,
      option: choice?.name ?? "",
      unit: dish.priceCents + (choice?.priceDeltaCents ?? 0),
    },
  ];
}
export function quote(lines: Line[]) {
  const subtotal = lines.reduce((n, line) => n + line.unit * line.qty, 0);
  const tax = lines.reduce(
    (n, line) => n + Math.round((line.unit * line.qty * 1300) / 10000),
    0,
  );
  return { subtotal, tax, total: subtotal + tax };
}
