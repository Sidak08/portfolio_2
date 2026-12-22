import fs from "node:fs";
import { z } from "zod";
const str = z.string().trim().min(1),
  list = z.array(str).min(1),
  link = z.url({ protocol: /^https$/ }).optional();
const schema = z.strictObject({
  slug: str.regex(/^[a-z0-9-]+$/),
  title: str,
  summary: str,
  technologies: list,
  categories: list,
  featured: z.number().positive().optional(),
  showcase: z
    .strictObject({
      label: str,
      copy: str,
      interaction: z
        .enum(["drawing", "checkout", "seating", "status-bar"])
        .optional(),
    })
    .optional(),
  tags: list.optional(),
  role: str.optional(),
  status: str.optional(),
  github: link,
  live: link,
  demo: link,
  sandbox: z.enum(["emnist", "heart-of-india", "reservations"]).optional(),
  scene: z
    .object({
      folder: str.regex(/^[a-z0-9-]+$/),
      accent: str.regex(/^#[0-9a-f]{6}$/i),
    })
    .optional(),
  npm: link,
  sections: z.record(str, str).optional(),
  screenshots: z
    .array(z.object({ src: str.regex(/^\/projects\//), alt: str }))
    .optional(),
});
export type Project = z.infer<typeof schema>;
const root = process.cwd() + "/content/projects";
export const projects = fs
  .readdirSync(root)
  .filter((f) => f.endsWith(".json"))
  .map((f) =>
    schema.parse({
      ...JSON.parse(fs.readFileSync(root + "/" + f, "utf8")),
      slug: f.slice(0, -5),
    }),
  )
  .sort(
    (a, b) =>
      (a.featured ?? Infinity) - (b.featured ?? Infinity) ||
      a.title.localeCompare(b.title),
  );
