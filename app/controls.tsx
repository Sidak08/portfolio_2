"use client";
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
  return (
    <>
      <input
        id="search"
        type="search"
        aria-label="Search projects"
        placeholder="Search projects or technologies…"
        value={term}
        onChange={(e) => search(e.target.value)}
      />
      <div className="filters">
        {filters.map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => select(f)}>
            {f}
          </button>
        ))}
      </div>
      <small aria-live="polite">{results.length} projects</small>
      {results.length===0 && <button className="reset" onClick={()=>{search("");select("All")}}>Clear search and filters</button>}
      {results.map((x) => (
        <a className="row" key={x.slug} href={"/projects/" + x.slug}>
          <small>{x.featured ? "Featured" : x.categories[0]}</small>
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
