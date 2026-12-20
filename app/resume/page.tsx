import { Work, Skills, Study } from "../sections";
import { Print } from "../controls";
import { email, github, linkedin } from "../../content/profile";
import { projects } from "../../content/data";
export const metadata = {
  title: "Résumé",
  alternates: { canonical: "/resume" },
};
export default function Resume() {
  return (
    <div className="block detail">
      <Print />
      <h1>Sidak Singh</h1>
      <strong>
        Full-Stack Software Engineer · Greater Toronto Area, Ontario, Canada
      </strong>
      <div className="links">
        <a href={"mailto:" + email}>{email}</a>
        <a href={github}>github.com/Sidak08</a>
        <a href={linkedin}>linkedin.com/in/sidak08</a>
      </div>
      <h2>Experience</h2>
      <Work print />
      <h2>Education & awards</h2>
      <Study />
      <h2>Selected projects</h2>
      {projects
        .filter((x) => x.featured)
        .map((x) => (
          <p key={x.slug}>
            <a href={"/projects/" + x.slug}>{x.title}</a> · {x.summary}
          </p>
        ))}
      <h2>Skills</h2>
      <Skills />
    </div>
  );
}
