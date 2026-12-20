import Sections from "./sections";
import { resume } from "../content/profile";
export const metadata = { alternates: { canonical: "/" } };
import Scene from "./scene";
import {
  ArrowRight,
  FileText,
  Mail,
  ChevronsDown,
  Utensils,
  Cpu,
  Radio,
} from "lucide-react";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";
export default function Home() {
  return (
    <>
      <link
        rel="preload"
        href="/art/foreground.png"
        as="image"
        fetchPriority="high"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Sidak Singh",
            url: "https://sidak.dev",
            jobTitle: "Full-Stack Software Engineer",
            sameAs: [
              "https://github.com/Sidak08",
              "https://www.linkedin.com/in/sidak08",
            ],
          }),
        }}
      />
      <section id="home">
        <Scene />
        <div className="intro">
          <h1>Sidak Singh</h1>
          <h2>Full-Stack Software Engineer</h2>
          <p>
            I build web applications, evaluate AI systems,
            <br className="wide" /> and teach robotics.
          </p>
          <div className="actions">
            <a className="primary" href="#projects">
              Explore Projects <ArrowRight />
            </a>
            <a href={resume}>
              <FileText /> View Résumé
            </a>
          </div>
        </div>
        <a
          href="/projects/heart-of-india"
          className="spot"
          aria-label="Heart of India"
        >
          <Utensils />
          Heart of India
        </a>
        <a className="signal" href="#lab">
          <Cpu />
          AI Lab
        </a>
        <a className="antenna" href="#contact">
          <Radio />
          Contact
        </a>
        <div className="social">
          {[faGithub, faLinkedin].map((f, i) => (
            <a
              key={i}
              aria-label={i ? "LinkedIn" : "GitHub"}
              href={
                i
                  ? "https://www.linkedin.com/in/sidak08"
                  : "https://github.com/Sidak08"
              }
            >
              <svg
                width="22"
                height="22"
                viewBox={"0 0 " + f.icon.slice(0, 2).join(" ")}
              >
                <path fill="currentColor" d={String(f.icon[4])} />
              </svg>
            </a>
          ))}
          <a aria-label="Email" href="mailto:SidakSingh318@gmail.com">
            <Mail />
          </a>
        </div>
        <a href="#about" className="scroll">
          About me <ChevronsDown />
        </a>
      </section>
      <Sections />
    </>
  );
}
