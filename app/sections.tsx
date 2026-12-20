import { Stack } from "./technology";
import { Panel } from "./panels";
import { FileText, ArrowUpRight } from "lucide-react";
import SkillsCarousel from "./skills-carousel";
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
export function Work({ print = false }: { print?: boolean }) {
  const Row = print ? "article" : Panel;
  return jobs.map((j) => (
    <Row key={j.company} className="row">
      <small>
        <span>{j.period}</span>
        <br />
        <span>{j.location}</span>
      </small>
      <div>
        <h3>{j.company}</h3>
        <strong>{j.role}</strong>
        <p>{j.description}</p>
        {print ? (
          <small>{j.tools}</small>
        ) : (
          <Stack items={j.tools.split(" · ")} />
        )}
      </div>
    </Row>
  ));
}
export function Skills() {
  return Object.entries(skills).map(([group, items]) => (
    <p key={group}>
      <strong>{group}</strong> · {items.join(", ")}
    </p>
  ));
}
export function Gallery() {
  return (
    <section className="block" id="projects">
      <h2>Projects</h2>
      <Archive items={projects} />
    </section>
  );
}
export default function Sections() {
  return (
    <>
      <section id="about" className="block">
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
        <SkillsCarousel />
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
        <h2>Experience</h2>
        <Work />
      </section>
      <Gallery />
      <section className="block" id="lab">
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
      <ResumeSection />
      <section id="contact" className="block">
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

function ResumeSection() {
  const pdf = /\.pdf$/i.test(resume);
  return (
    <section className="block" id="resume">
      <h2>Résumé</h2>
      <a className="openResume" href={resume}>
        <FileText aria-hidden />
        {pdf ? "Open PDF" : "Open résumé"} <ArrowUpRight aria-hidden />
      </a>
      <div className="document">
        {pdf ? (
          <object
            data={resume + "#view=FitH&toolbar=0"}
            type="application/pdf"
            aria-label="Résumé PDF"
          >
            <a href={resume}>Open PDF</a>
          </object>
        ) : (
          <a className="paper" href={resume}>
            <b>Sidak Singh</b>
            <div>Full-Stack Software Engineer</div>
            <div>{email} · sidak.dev</div>
            <h3>Education</h3>
            <b>{education[0][0]}</b>
            <div>{education[0][1]}</div>
            <h3>Experience</h3>
            {jobs.map((j) => (
              <div key={j.company}>
                <b>{j.company}</b>{" "}
                <span className="paperDate">· {j.period}</span>
                <div>{j.role}</div>
              </div>
            ))}
          </a>
        )}
      </div>
    </section>
  );
}
