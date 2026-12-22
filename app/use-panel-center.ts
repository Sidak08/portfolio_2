import { useEffect, useRef } from "react";

// A thin line across the viewport intersects each panel's CSS-defined zone.
// Only the zone moves when the grid changes shape or stacks on mobile.
export function usePanelCenter<T extends HTMLElement>(resultsKey = "") {
  const root = useRef<T>(null);
  useEffect(() => {
    const container = root.current!;
    const markers = container.querySelectorAll<HTMLElement>("[data-midpoint]");
    const centered = new Set<HTMLElement>();
    let pointed: HTMLElement | null = null;
    let observer: IntersectionObserver;

    function connect() {
      observer?.disconnect();
      const inset = Math.floor((innerHeight - 1) / 2);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const panel = entry.target.parentElement!;
            if (entry.isIntersecting) centered.add(panel);
            else centered.delete(panel);
            panel.toggleAttribute(
              "data-centered",
              !pointed && entry.isIntersecting,
            );
          }
        },
        { rootMargin: `-${inset}px 0px` },
      );
      markers.forEach((marker) => observer.observe(marker));
    }

    // A stationary cursor shouldn't keep another row lit while scrolling.
    function point(panel: HTMLElement | null) {
      if (panel === pointed) return;
      pointed?.removeAttribute("data-pointed");
      pointed?.style.removeProperty("--x");
      pointed?.style.removeProperty("--y");
      pointed = panel;
      pointed?.setAttribute("data-pointed", "");
      for (const item of centered)
        item.toggleAttribute("data-centered", !pointed);
    }
    const release = () => point(null);
    let x: number | undefined, y: number | undefined;
    function move(event: PointerEvent) {
      // WebKit dispatches pointermove on scroll even for a stationary mouse.
      if (
        event.pointerType === "touch" ||
        (event.clientX === x && event.clientY === y)
      )
        return;
      x = event.clientX;
      y = event.clientY;
      point((event.target as Element).closest<HTMLElement>(".panel.row"));
    }

    connect();
    container.addEventListener("pointermove", move);
    container.addEventListener("pointerleave", release);
    window.addEventListener("scroll", release, { passive: true });
    window.addEventListener("resize", connect);
    return () => {
      observer.disconnect();
      release();
      container.removeEventListener("pointermove", move);
      container.removeEventListener("pointerleave", release);
      window.removeEventListener("scroll", release);
      window.removeEventListener("resize", connect);
    };
  }, [resultsKey]);
  return root;
}
