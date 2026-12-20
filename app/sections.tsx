import Billboard from "./billboard";
import {
  jobs,
  skills,
  education,
  achievements,
  email,
  resume,
  github,
  linkedin,
} from "../content/profile";
import { projects } from "../content/data";
import { Archive, Clipboard } from "./controls";
export function Study() {
  return (
    <>
      {education.map(([name, degree, place, date, note]) => (
        <article key={name}>
          <small>
            {date} · {place}
          </small>
          <h3>{name}</h3>
          <p>{degree}</p>
          {note && <p>{note}</p>}
        </article>
      ))}
      <p>{achievements.join(" · ")}</p>
    </>
  );
}
export function Work() {
  return jobs.map((j) => (
    <article key={j.company} className="row">
      <small>
        {j.period}
        <br />
        {j.location}
      </small>
      <div>
        <h3>{j.company}</h3>
        <strong>{j.role}</strong>
        <p>{j.description}</p>
        <small>{j.tools}</small>
      </div>
    </article>
  ));
}
export function Skills() {
  return Object.entries(skills).map(([group, items]) => (
    <p key={group}>
      <strong>{group}</strong> · {items}
    </p>
  ));
}
export function Gallery() {
  return (
    <section className="block" id="projects">
      <small>03 / Underground arcade</small>
      <h2>Projects</h2>
      <Billboard items={projects.filter((p) => p.featured).slice(0, 5)} />
      <Archive items={projects} />
    </section>
  );
}
export default function Sections() {
  return (
    <>
      <section id="about" className="block">
        <small>01 / After hours</small>
        <h2>About me</h2>
        <div className="columns">
          <div>
            <p>
              I’m Sidak, a Computer Science student at the University of
              Toronto. I started teaching myself to program in Grade 10. Since
              then, I’ve built software for real customers, published a React
              Native package and taught students how to debug robots.
            </p>
            <p>
              I’m curious about where coding agents fail and how better tools
              can help. I also enjoy badminton, exploring early-stage startups
              and mentoring new programmers at events like{" "}
              <a href="/projects/scrapyard">Scrapyard Brampton ↗</a>.
            </p>
          </div>
          <div>
            <Study />
          </div>
        </div>
        <details>
          <summary>Technical skills & tools</summary>
          <Skills />
        </details>
      </section>
      <div className="district">
        <img
          width="256"
          height="192"
          loading="lazy"
          alt=""
          src="/art/far-buildings.png"
        />
      </div>
      <section id="experience" className="block">
        <small>02 / Business district</small>
        <h2>Experience</h2>
        <Work />
      </section>
      <Gallery />
      <section className="block" id="lab">
        <small>04 / Model inspection</small>
        <h2>AI Lab</h2>
        <div className="columns">
          <div>
            <h3>From handwriting to 62 scores</h3>
            <p>
              Explore the default EMNIST classifier layer by layer. These
              dimensions follow a 28 × 28 grayscale input through the network.
            </p>
            <a href="/projects/emnist">Read the project ↗</a>
          </div>
          <div>
            {[
              [
                "01   Feature extraction",
                "A 3 × 3 convolution learns 32 feature maps. Batch normalization, ReLU and max pooling leave 32 × 14 × 14 values.",
              ],
              [
                "02   Spatial reduction",
                "A second block produces 64 × 7 × 7 features. Adaptive average pooling reduces each map to one value.",
              ],
              [
                "03   Classification",
                "A hidden layer of 128 units feeds 62 output scores for letters and digits. Cross-entropy loss compares those scores with training labels.",
              ],
            ].map(([name, text]) => (
              <details key={name}>
                <summary>{name}</summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        </div>
        <article>
          <h3>Evaluating coding agents</h3>
          <p>
            I work with reproducible tests, agent harnesses and MCP to study how
            coding agents handle multi-service systems. I’m also interested in
            local inference and computer vision, including gesture controls in{" "}
            <a href="/projects/ai-que-cards">AI Que Cards ↗</a>.
          </p>
        </article>
      </section>
      <section id="contact" className="block">
        <small>05 / Toronto, Ontario</small>
        <h2>Get in touch</h2>
        <p>
          Working on developer tools, AI or robotics? I’d love to hear from you.
        </p>
        <a href={"mailto:" + email}>{email}</a>
        <Clipboard value={email} label="Copy email" />
        <div className="links">
          <a href={github}>GitHub ↗</a>
          <a href={linkedin}>LinkedIn ↗</a>
          <a href={resume}>Résumé ↗</a>
          <a href="#home">Back to top ↑</a>
        </div>
      </section>
    </>
  );
}
