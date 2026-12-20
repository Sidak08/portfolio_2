"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import styles from "./boot.module.css";

const command = "ssh sidak.dev";
const messages = [
  "Resolving sidak.dev",
  "Toronto relay online",
  "Mounting /projects",
  "Starting AI Lab",
  "City feed online",
];

// Run before hydration so a returning visitor never sees the terminal flash.
// The dialog starts closed. Blocked scripts or storage leave the page usable.
const start = `
(() => {
  try {
    if (location.hash || scrollY || sessionStorage.getItem("sidak:intro") ||
        localStorage.getItem("motion") === "off" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;
    const screen = document.getElementById("terminal-intro");
    sessionStorage.setItem("sidak:intro","seen");
    screen.showModal();
    const fallback = setTimeout(() => screen.close(), 3400);
    screen.addEventListener("close", () => clearTimeout(fallback), {once:true});
  } catch {}
})();
`;

export function ReplayIntro() {
  const path = usePathname();
  if (path !== "/") return null;
  return (
    <button
      className="replay"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        document
          .querySelector<HTMLDialogElement>("#terminal-intro")
          ?.showModal();
      }}
    >
      <RotateCcw />
      Replay intro
    </button>
  );
}
export default function Boot() {
  const dialog = useRef<HTMLDialogElement>(null);
  const keyboardSkip = useRef(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const close = () => dialog.current?.close();
    const controller = new AbortController();
    const options = { signal: controller.signal };
    motion.addEventListener("change", close, options);
    window.addEventListener("hashchange", close, options);
    window.addEventListener("pagehide", close, options);
    return () => controller.abort();
  }, []);
  return (
    <>
      <dialog
        id="terminal-intro"
        ref={dialog}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onWheel={(e) => e.currentTarget.close()}
        onTouchMove={(e) => e.currentTarget.close()}
        onKeyDown={(e) => {
          keyboardSkip.current = ["Escape", "Enter", " "].includes(e.key);
          if (e.key !== "Tab" && e.key !== "Enter" && e.key !== " ")
            e.currentTarget.close();
        }}
        onClose={() => {
          const skipped = keyboardSkip.current;
          keyboardSkip.current = false;
          if (document.querySelector("dialog[open]")) return;
          if (skipped) {
            document
              .querySelector<HTMLAnchorElement>(".skip")
              ?.focus({ preventScroll: true });
          } else {
            // Restore the tab order at the start of the document. Leaving body
            // focusable makes WebKit blur the mobile menu before links activate.
            document.body.tabIndex = -1;
            document.body.focus({ preventScroll: true });
            document.body.removeAttribute("tabindex");
          }
        }}
        className={styles.boot}
        aria-label="Sidak Singh portfolio intro"
        suppressHydrationWarning
      >
        <div className={styles.display}>
          <div className={styles.city} aria-hidden>
            <div className="scene">
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className={styles.console}>
            <div className={styles.bar}>
              <div aria-hidden>
                <b>&gt;_</b> sidak.dev
              </div>
              <form method="dialog">
                <button>
                  Skip intro <kbd>Esc</kbd>
                </button>
              </form>
            </div>
            <div className={styles.session} aria-hidden>
              <div className={styles.prompt}>
                visitor:~$&nbsp;
                <strong
                  style={{
                    width: command.length + "ch",
                    animationTimingFunction: "steps(" + command.length + ")",
                  }}
                >
                  {command}
                </strong>
              </div>
              <div className={styles.lines}>
                {messages.map((message, i) => (
                  <div
                    key={message}
                    style={{ animationDelay: 1080 + i * 160 + "ms" }}
                  >
                    <b>[ OK ]</b> {message}
                  </div>
                ))}
              </div>
              <div className={styles.access}>Access granted</div>
            </div>
          </div>
        </div>
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: start }} />
    </>
  );
}
