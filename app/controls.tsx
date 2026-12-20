"use client";
import Billboard from "./billboard";
import { useState } from "react";
import { Copy, ArrowUpRight } from "lucide-react";
import type { Project } from "../content/data";
export function Clipboard({ value, label }: { value: string; label: string }) {
  const [message, set] = useState("");
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          set("Copied");
        } catch {
          set("Select and copy manually");
        }
        setTimeout(() => set(""), 2500);
      }}
    >
      <Copy />
      <span aria-live="polite">{message || label}</span>
    </button>
  );
}
export function Print() {
  return (
    <button className="print" onClick={() => window.print()}>
      Print / Save as PDF
    </button>
  );
}
export function Archive({ items }: { items: Project[] }) {
  const [term, search] = useState(""),
    [filter, select] = useState("All");
  const { filters, results } = searchProjects(items, term, filter);
  const [more, expand] = useState(false);
  const active = !!term || filter !== "All";
  const quick = ["All", "Featured", "Mobile"];
  const visible = filters.filter(
    (f) => more || quick.includes(f) || filter === f,
  );
  return (
    <>
      <div className="archiveBar">
        <input
          id="search"
          type="search"
          aria-label="Search projects"
          placeholder="Search projects or technologies…"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
        <div className="filters">
          {visible.map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => select(f)}
            >
              {f}
            </button>
          ))}
          {filters.some((f) => !quick.includes(f)) && (
            <button
              className="more"
              aria-expanded={more}
              onClick={() => expand(!more)}
            >
              {more ? "Fewer filters" : "More filters"}
            </button>
          )}
        </div>
      </div>
      {!active && (
        <Billboard items={items.filter((p) => p.featured).slice(0, 5)} />
      )}
      <div className="resultStatus">
        <small aria-live="polite">
          {results.length
            ? results.length + (results.length === 1 ? " project" : " projects")
            : "No projects match " +
              (term ? "“" + term + "”" : "") +
              (filter !== "All" ? " in " + filter : "") +
              "."}
        </small>
        {active && (
          <button
            className="reset"
            onClick={() => {
              search("");
              select("All");
              document.getElementById("search")?.focus();
            }}
          >
            Clear search and filters
          </button>
        )}
      </div>
      {[...results]
        .sort((a, b) => a.title.localeCompare(b.title, "en"))
        .map((x) => (
          <a className="row" key={x.slug} href={"/projects/" + x.slug}>
            <small>{x.categories[0]}</small>
            <div>
              <h3>{x.title}</h3>
              <p>{x.summary}</p>
              <small>{x.technologies.join(" · ")}</small>
            </div>
            <ArrowUpRight />
          </a>
        ))}
    </>
  );
}

import { searchProjects } from "../content/search";
