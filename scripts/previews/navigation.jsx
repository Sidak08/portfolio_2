import { cloneElement } from "react";
export function usePathname() {
  return "/menu";
}
export function useSearchParams() {
  return new URLSearchParams();
}
const router = { replace() {} };
export function useRouter() {
  return router;
}
export default function Link({ href, children, onClick, ...props }) {
  if (href.startsWith("dashboard/") || href === "") {
    const label = {
      "dashboard/home": "Reservations",
      "dashboard/edit": "Edit layout",
      "dashboard/draw": "Draw walls",
    }[href];
    return label
      ? cloneElement(children, { "aria-label": label, title: label })
      : null;
  }
  return (
    <a
      {...props}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        e.preventDefault();
        window.navigate(href);
      }}
    >
      {children}
    </a>
  );
}
