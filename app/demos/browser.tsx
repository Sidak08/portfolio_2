"use client";
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Maximize2, Minimize2, RotateCw, Monitor } from "lucide-react";
import { LoadBoundary } from "./load-boundary";
import "./browser.css";

const Classifier = lazy(() => import("./classifier"));

type Site = "reservations" | "heart-of-india";
const names = {
  emnist: "EMNIST / Classifier",
  reservations: "RSVP / Floor plan",
  "heart-of-india": "Heart of India",
};

export function PreviewFrame({
  site,
  interact,
  escape,
}: {
  site: Site;
  interact?: () => void;
  escape: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const callbacks = useRef({ interact, escape });
  useEffect(() => {
    callbacks.current = { interact, escape };
  }, [interact, escape]);
  useLayoutEffect(() => {
    const el = frame.current!;
    let timer = 0;
    function message(e: MessageEvent) {
      if (!el.contentWindow || e.source !== el.contentWindow) return;
      if (e.data === "preview:interact") callbacks.current.interact?.();
      if (e.data === "preview:sheet")
        el.closest(".projectBrowser:not(:modal)")?.scrollIntoView({
          block: "nearest",
        });
      if (e.data === "preview:escape") callbacks.current.escape();
      if (e.data === "preview:ready") clearTimeout(timer);
      if (e.data === "preview:error") {
        clearTimeout(timer);
        setFailed(true);
      }
    }
    window.addEventListener("message", message);
    timer = window.setTimeout(() => setFailed(true), 14000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("message", message);
    };
  }, [site, attempt]);
  return (
    <>
      <iframe
        key={attempt}
        src={"/previews/" + site + "/index.html"}
        ref={frame}
        title={names[site]}
        className="previewFrame"
        sandbox={
          site === "heart-of-india"
            ? "allow-scripts allow-forms allow-popups"
            : "allow-scripts allow-forms"
        }
        referrerPolicy="no-referrer"
        hidden={failed}
      />
      {failed && (
        <div className="previewRetry" role="alert">
          Preview unavailable.{" "}
          <button
            onClick={() => {
              setFailed(false);
              retry((n) => n + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
    </>
  );
}

export function ProjectBrowser({
  site,
  active,
  interact,
}: {
  site: keyof typeof names;
  active: boolean;
  interact: () => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    shell = useRef<HTMLDialogElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false),
    [run, reset] = useState(0),
    [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && active) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "350px" },
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, [active]);
  // Keep the frame mounted while changing top layers so the cart and layout survive.
  useEffect(() => {
    let focusFrame = 0;
    function restore() {
      const node = shell.current!;
      const big = active && history.state?.inlinePreview === site;
      if (big === node.matches(":modal")) return;
      node.close();
      if (big) node.showModal();
      else node.open = true;
      setExpanded(big);
      // Restore focus after the browser finishes reapplying the fragment.
      cancelAnimationFrame(focusFrame);
      focusFrame = requestAnimationFrame(() =>
        toggle.current?.focus({ preventScroll: true }),
      );
    }
    window.addEventListener("popstate", restore);
    return () => {
      cancelAnimationFrame(focusFrame);
      window.removeEventListener("popstate", restore);
    };
  }, [active, site]);
  function resize(big: boolean) {
    const node = shell.current!;
    if (big === node.matches(":modal")) return;
    interact();
    if (!big && history.state?.inlinePreview === site) {
      history.back();
      return;
    }
    node.close();
    if (big) {
      history.pushState({ ...history.state, inlinePreview: site }, "");
      node.showModal();
    } else node.open = true;
    setExpanded(big);
    toggle.current?.focus({ preventScroll: true });
  }
  const action = expanded ? "Restore preview" : "Expand preview";
  return (
    <div ref={host} className="browserSpace">
      <dialog
        open
        className="projectBrowser"
        ref={shell}
        aria-label={names[site] + " preview"}
        onCancel={(e) => {
          e.preventDefault();
          resize(false);
        }}
        onClick={(e) => {
          if (e.target === shell.current && expanded) resize(false);
        }}
      >
        <div className="previewChrome">
          <Monitor aria-hidden />
          <span>{names[site]}</span>
          <small>
            {site === "heart-of-india" ? "Test orders only" : "Local demo"}
          </small>
          <button
            title="Reset preview"
            aria-label="Reset preview"
            onClick={() => {
              interact();
              reset((n) => n + 1);
            }}
          >
            <RotateCw />
          </button>
          <button
            ref={toggle}
            title={action}
            aria-label={action}
            onClick={() => resize(!expanded)}
          >
            {expanded ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        {near &&
          (site === "emnist" ? (
            <div
              key={run}
              className="demoSurface demoBody inlineClassifier"
              data-demo="emnist"
            >
              <LoadBoundary>
                <Suspense
                  fallback={
                    <p className="demoLoading" role="status">
                      Loading classifier…
                    </p>
                  }
                >
                  <Classifier />
                </Suspense>
              </LoadBoundary>
            </div>
          ) : (
            <PreviewFrame
              site={site}
              interact={interact}
              escape={() => resize(false)}
              key={run}
            />
          ))}
      </dialog>
    </div>
  );
}
