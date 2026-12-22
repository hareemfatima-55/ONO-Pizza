import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Start each new page at the top (unless the link points to a section)
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
