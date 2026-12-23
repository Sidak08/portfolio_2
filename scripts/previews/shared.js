// Messages contain no app data. Only the parent owning this frame responds.
const notify = (type) => parent.postMessage("preview:" + type, "*");
for (const event of ["pointerdown", "focusin", "keydown"]) {
  window.addEventListener(event, () => notify("interact"), { passive: true });
}
window.addEventListener("wheel", () => notify("interact"), {
  once: true,
  passive: true,
});
window.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !event.defaultPrevented &&
    !document.querySelector('[role="dialog"]')
  )
    notify("escape");
});
const mounted = new MutationObserver(() => {
  if (
    document.querySelector(".floorCommands option:nth-child(2),.menu-layout")
  ) {
    mounted.disconnect();
    notify("ready");
  }
});
mounted.observe(document.getElementById("app"), {
  childList: true,
  subtree: true,
});
window.addEventListener("error", () => notify("error"));
