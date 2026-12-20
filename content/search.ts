import type { Project } from "./data";
export function searchProjects(items: Project[], term: string, filter: string) {
  const filters = [
    "All",
    ...(items.some((x) => x.featured) ? ["Featured"] : []),
    ...new Set(items.flatMap((x) => x.categories)),
  ];
  const results = items.filter(
    (x) =>
      (filter === "All" ||
        (filter === "Featured" ? x.featured : x.categories.includes(filter))) &&
      [
        x.title,
        x.summary,
        ...x.technologies,
        ...x.categories,
        ...(x.tags || []),
        ...Object.values(x.sections || {}),
      ]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  return { filters, results };
}
