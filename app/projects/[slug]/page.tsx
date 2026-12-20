import { projects } from "../../../content/data";
import { notFound } from "next/navigation";
import { Clipboard } from "../../controls";
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () =>
  projects.map(({ slug }) => ({ slug }));
function find(slug: string) {
  return projects.find((x) => x.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const p = find((await params).slug);
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: "/projects/" + p.slug },
  };
}
export default async function Page({ params }: Props) {
  const p = find((await params).slug);
  const install = p.npm
    ? "npm install " + new URL(p.npm).pathname.split("/package/")[1]
    : "";
  const related = projects
    .filter(
      (x) => x !== p && x.categories.some((c) => p.categories.includes(c)),
    )
    .slice(0, 3);
  return (
    <div className="block detail caseStudy">
      <a href="/#projects">← Projects</a>
      <h1>{p.title}</h1>
      <small>
        {[p.role, p.status, ...p.categories].filter(Boolean).join(" · ")}
      </small>
      <p>{p.summary}</p>
      <strong>{p.technologies.join(" · ")}</strong>
      <div className="links">
        {p.slug === "emnist" && (
          <a href="/#lab">Explore the layers in AI Lab</a>
        )}
        {p.github && <a href={p.github}>Source ↗</a>}
        {p.live && <a href={p.live}>Live site ↗</a>}
        {p.npm && <a href={p.npm}>npm ↗</a>}
      </div>
      {install && <Clipboard label={install} value={install} />}
      {p.screenshots?.map((s) => (
        <img key={s.src} src={s.src} alt={s.alt} />
      ))}
      {Object.entries(p.sections || {}).map(([k, v]) => (
        <article key={k}>
          <h2>{k}</h2>
          <p>{v}</p>
        </article>
      ))}
      {related.length > 0 && (
        <>
          <h2>Related projects</h2>
          <div className="links">
            {related.map((x) => (
              <a key={x.slug} href={"/projects/" + x.slug}>
                {x.title} ↗
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
