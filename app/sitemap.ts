import { projects } from "../content/data";
export default function sitemap() {
  return [
    "/",
    "/projects",
    "/resume",
    ...projects.map((p) => "/projects/" + p.slug),
  ].map((path) => ({ url: "https://sidak.dev" + path }));
}
