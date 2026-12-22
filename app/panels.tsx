"use client";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, ExternalLink, Play, Package } from "lucide-react";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import type { Project } from "../content/data";
import type { Shape } from "./archive-layout";
import { Stack } from "./technology";

export function Panel({
  children,
  className,
  scene,
  inert,
}: {
  children: ReactNode;
  className: string;
  scene?: Project["scene"];
  inert?: boolean;
}) {
  const path = "/art/projects/" + scene?.folder + "/";
  return (
    <article
      className={"panel " + className}
      inert={inert}
      style={scene ? ({ "--light": scene.accent } as CSSProperties) : undefined}
      onPointerMove={(e) => {
        if (
          e.pointerType === "touch" ||
          e.currentTarget.matches(".row:not([data-pointed])") ||
          document.body.classList.contains("paused")
        )
          return;
        const el = e.currentTarget,
          rect = el.getBoundingClientRect();
        el.style.setProperty(
          "--x",
          String((2 * (e.clientX - rect.left)) / rect.width - 1),
        );
        el.style.setProperty(
          "--y",
          String((2 * (e.clientY - rect.top)) / rect.height - 1),
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--x");
        e.currentTarget.style.removeProperty("--y");
      }}
    >
      {scene && (
        <div aria-hidden className="vista">
          {["sky", "middle", "front"].map((name) => (
            <img
              alt=""
              key={name}
              loading="lazy"
              draggable="false"
              src={path + name + ".webp"}
              width="576"
              height="324"
            />
          ))}
          <div className="sign">
            <i style={{ maskImage: "url(" + path + "sign.svg)" }} />
          </div>
        </div>
      )}
      {children}
    </article>
  );
}
export function ProjectActions({ p }: { p: Project }) {
  if (!p.github && !p.live && !p.npm && !p.demo) return null;
  return (
    <div className="projectActions">
      {p.github && (
        <a href={p.github} aria-label={"GitHub for " + p.title}>
          <svg
            aria-hidden
            width="17"
            height="17"
            viewBox={"0 0 " + faGithub.icon.slice(0, 2).join(" ")}
          >
            <path fill="currentColor" d={String(faGithub.icon[4])} />
          </svg>
          GitHub
        </a>
      )}
      {p.demo && (
        <a
          href={p.demo}
          aria-label={
            p.demo === "/#lab"
              ? "Layer demo for " + p.title
              : "Demo of " + p.title
          }
        >
          <Play aria-hidden />
          {p.demo === "/#lab" ? "Layer demo" : "Demo"}
        </a>
      )}
      {p.live && (
        <a href={p.live} aria-label={"Try it · " + p.title}>
          <ExternalLink aria-hidden />
          Try it
        </a>
      )}
      {p.npm && (
        <a href={p.npm} aria-label={"npm package for " + p.title}>
          <Package aria-hidden />
          npm
        </a>
      )}
    </div>
  );
}
export function ProjectPanel({
  p,
  selected,
  detail = false,
  shape,
}: {
  p: Project;
  selected?: boolean;
  detail?: boolean;
  shape?: Shape;
}) {
  const featured = selected !== undefined;
  return (
    <Panel
      scene={p.scene}
      className={
        "project " + (featured ? "slide" : detail ? "masthead" : "row " + shape)
      }
      inert={featured ? !selected : undefined}
    >
      {!detail && <i data-midpoint aria-hidden />}
      <div className="description">
        {!featured && (
          <small>
            {detail
              ? [p.role, p.status, ...p.categories].filter(Boolean).join(" · ")
              : p.categories[0]}
          </small>
        )}
        {detail ? (
          <h1>{p.title}</h1>
        ) : (
          <h3>
            <a href={"/projects/" + p.slug}>
              {p.title} <ArrowUpRight aria-hidden />
            </a>
          </h3>
        )}
        <p>{p.summary}</p>
        <Stack items={p.technologies} />
        <ProjectActions p={p} />
      </div>
    </Panel>
  );
}
