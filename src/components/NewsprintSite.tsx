import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Paths that keep the plain working UI (admin and editor tools). */
const TOOL_PATHS = /^\/(admin|editorial|dashboard)(\/|$)/;

/** Puts every public page in the newspaper look by scoping `.broadsheet-reader` on <body>. */
export function NewsprintSite() {
  const { pathname } = useLocation();
  useEffect(() => {
    const on = !TOOL_PATHS.test(pathname);
    document.body.classList.toggle("broadsheet-reader", on);
  }, [pathname]);
  return null;
}
