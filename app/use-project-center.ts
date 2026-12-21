import { useEffect, useRef } from "react";

// Observe each tile's midpoint instead of its edges. A portrait and a short
// landscape should light up at the same distance from the viewport center.
export function useProjectCenter(resultsKey: string) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const markers =
      root.current!.querySelectorAll<HTMLElement>("[data-midpoint]");
    let observer: IntersectionObserver;
    function connect() {
      observer?.disconnect();
      const inset = Math.max(
        0,
        innerHeight / 2 - Math.min(68, innerHeight * 0.085),
      );
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            entry.target.parentElement?.toggleAttribute(
              "data-centered",
              entry.isIntersecting,
            );
        },
        { rootMargin: `-${inset}px 0px` },
      );
      markers.forEach((marker) => observer.observe(marker));
    }
    connect();
    window.addEventListener("resize", connect);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", connect);
    };
  }, [resultsKey]);
  return root;
}
