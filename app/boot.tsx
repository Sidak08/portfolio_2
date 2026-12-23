"use client";
import { useEffect, useRef } from "react";
import styles from "./boot.module.css";

// Run before hydration. Normal and cache-bypassing refreshes both report "reload".
// The dialog starts closed. Blocked scripts or storage leave the page usable.
const start = `
(() => {
  try {
    const navigation = performance.getEntriesByType("navigation")[0]?.type;
    const reload = navigation === "reload";
    if (navigation === "back_forward" ||
        (location.hash && !(reload && location.hash === "#home")) ||
        (!reload && (scrollY || sessionStorage.getItem("sidak:intro"))) ||
        localStorage.getItem("motion") === "off" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const screen = document.getElementById("terminal-intro");
    sessionStorage.setItem("sidak:intro","seen");
    screen.showModal();
    const fallback = setTimeout(() => screen.close(), 3400);
    screen.addEventListener("close", () => clearTimeout(fallback), {once:true});
  } catch {}
})();
`;

function Prompt({
  host,
  command,
  delay,
  duration,
}: {
  host: string;
  command: string;
  delay: number;
  duration: number;
}) {
  return (
    <div className={styles.prompt} style={{ animationDelay: delay + "ms" }}>
      <b>guest@{host}</b>:<em>~</em>$&nbsp;
      <code
        style={{
          width: command.length + "ch",
          animationDuration: duration + "ms",
          animationDelay: delay + "ms",
          animationTimingFunction: "steps(" + command.length + ")",
        }}
      >
        {command}
      </code>
      <i style={{ animationDelay: delay + duration + 90 + "ms" }} />
    </div>
  );
}
export default function Boot({ directories }: { directories: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const keyboardSkip = useRef(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const close = () => dialog.current?.close();
    const controller = new AbortController();
    const options = { signal: controller.signal };
    motion.addEventListener("change", close, options);
    // Preferences can change between the first paint and hydration.
    if (motion.matches) close();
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
          if (document.querySelector("dialog:modal")) return;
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
        <form method="dialog" className={styles.skip}>
          <button aria-label="Skip intro">
            Skip<small> intro</small> <kbd>[esc]</kbd>
          </button>
        </form>
        <div className={styles.session} aria-hidden>
          <Prompt
            host="local"
            command="ssh sidak.dev"
            delay={100}
            duration={640}
          />
          <Prompt
            host="sidak"
            command="ls -1 projects"
            delay={930}
            duration={480}
          />
          <div className={styles.files}>
            {directories.map((name, index) => (
              <div
                key={name}
                style={{
                  animationDelay:
                    1540 + (index * 390) / directories.length + "ms",
                }}
              >
                {name}
              </div>
            ))}
          </div>
          <Prompt
            host="sidak"
            command="npm start"
            delay={2020}
            duration={360}
          />
          <div className={styles.output}>&gt; next start</div>
        </div>
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: start }} />
    </>
  );
}
