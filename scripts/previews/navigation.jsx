import { cloneElement, createContext, useContext } from "react";
export const Route = createContext("/");
export function usePathname() {
  return useContext(Route);
}
export function useSearchParams() {
  return new URLSearchParams(window.menuQuery);
}
const router = {
  replace(url) {
    window.menuQuery = url.split("?")[1];
  },
};
export function useRouter() {
  return router;
}
export default function Link({
  href,
  children,
  onClick,
  prefetch: _prefetch,
  ...props
}) {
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
