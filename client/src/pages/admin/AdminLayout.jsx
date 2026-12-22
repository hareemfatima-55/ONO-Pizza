import { Suspense, useEffect, useRef } from "react";
import { Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import LogoutButton from "../../components/LogoutButton";
import NotificationSetup from "../../components/NotificationSetup";
import { PageSkeleton } from "../../components/admin/ui";
import useFetch from "../../hooks/useFetch";

const links = [
  { to: "/admin", label: "Menu", ownerOnly: true },
  { to: "/admin/deals", label: "Deals", ownerOnly: true },
  { to: "/admin/branches", label: "Branches", ownerOnly: true },
  { to: "/admin/availability", label: "Availability" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/reports", label: "Reports" },
];

// The row of page links, with a highlight that slides to the open page
function AdminNav({ isOwner }) {
  const { pathname } = useLocation();
  const row = useRef(null);

  // On a narrow screen, keep the open page's link in view
  useEffect(() => {
    const box = row.current;
    const active = box?.querySelector("[aria-current=page]");
    if (!active) return;
    const left = active.offsetLeft - box.offsetLeft;
    if (
      left < box.scrollLeft ||
      left + active.offsetWidth > box.scrollLeft + box.clientWidth
    ) {
      box.scrollTo({ left: left - 16, behavior: "smooth" });
    }
  }, [pathname]);

  return (
    <div ref={row} className="mt-3 flex items-center gap-4 overflow-x-auto py-1">
      <nav aria-label="Admin pages" className="flex flex-shrink-0 gap-1">
        {links
          .filter((link) => isOwner || !link.ownerOnly)
          .map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `relative whitespace-nowrap rounded-full px-3 py-1.5 font-body text-sm font-semibold transition-colors duration-200 ${
                  isActive ? "text-white" : "text-stone hover:bg-page hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-ono-red"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
      </nav>
      <div className="flex-shrink-0 border-l border-panel-line pl-4">
        <NotificationSetup />
      </div>
    </div>
  );
}

// Protects every admin page: no valid session means back to the login page.
// (The API enforces the same rules on the server.)
export default function AdminLayout() {
  const { data, error } = useFetch("/api/admin/session");
  const location = useLocation();

  if (error) return <Navigate to="/admin/login" replace />;

  const role = data?.role;
  const isOwner = role === "owner";

  return (
    <div className="admin min-h-screen bg-page">
      <header className="border-b border-panel-line bg-panel">
        <div className="mx-auto max-w-4xl px-6 py-4">
          {/* Row 1: identity + role + logout — always fits, never wraps */}
          <div className="flex min-h-10 items-center justify-between gap-3">
            <span className="font-display text-lg font-extrabold text-ink">
              ONO Admin
            </span>
            {data && (
              <div className="flex items-center gap-3">
                <span className="font-body text-xs uppercase tracking-wide text-amber">
                  {isOwner ? "Owner" : role || "Staff"}
                </span>
                <LogoutButton />
              </div>
            )}
          </div>

          {/* Row 2: nav links + notification toggle — scrolls horizontally
              instead of squeezing or wrapping awkwardly on narrow screens */}
          {data ? (
            <AdminNav isOwner={isOwner} />
          ) : (
            <div className="skeleton mt-3 h-10 max-w-md" />
          )}
        </div>
      </header>
      <main>
        {data ? (
          // Slides in on moving between pages, not on the first visit
          <div
            key={location.pathname}
            className={location.key === "default" ? "" : "page-in"}
          >
            <Suspense fallback={<PageSkeleton />}>
              <Outlet context={{ role }} />
            </Suspense>
          </div>
        ) : (
          <PageSkeleton />
        )}
      </main>
    </div>
  );
}
