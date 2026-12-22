import { useEffect, useState } from "react";
import { motion } from "motion/react";
import MagneticButton from "../components/MagneticButton";
import TrackOrderButton from "../components/TrackOrderButton";
import LogoCoin from "../components/LogoCoin";
import BackToTop from "../components/BackToTop";
import AccountMenu from "../components/AccountMenu";
import CartWidget from "../components/CartWidget";
import HeroSlideshow from "../components/HeroSlideshow";
import BranchGate from "../components/BranchGate";
import ClosedScreen from "../components/ClosedScreen";
import BranchIndicator from "../components/BranchIndicator";
import MenuBrowser from "../components/MenuBrowser";
import Spinner from "../components/Spinner";
import ErrorMessage from "../components/ErrorMessage";
import useFetch from "../hooks/useFetch";
import { isBranchOpen, formatTime, shortBranchName } from "../lib/branchHours";
import { getBranchCookie, setBranchCookie } from "../lib/branchCookie";
import { logo } from "../lib/images";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export default function Home() {
  // The chosen branch is remembered in a cookie
  const [slug, setSlug] = useState(getBranchCookie);
  const branches = useFetch("/api/branches");
  const selectedBranch = branches.data?.find((b) => b.slug === slug);
  const isOpen = Boolean(
    selectedBranch && isBranchOpen(selectedBranch.openTime, selectedBranch.closeTime),
  );

  // Only load the menu once we know the branch is open
  const menu = useFetch(isOpen ? "/api/menu" : null);
  const deals = useFetch(isOpen ? "/api/deals" : null);
  const ready = Boolean(menu.data && deals.data);

  // The category bar sticks right under the header, whatever height it has
  const [header, setHeader] = useState(null);
  useEffect(() => {
    if (!header) return;
    const observer = new ResizeObserver(() => {
      const height = `${header.offsetHeight - 1}px`;
      document.documentElement.style.setProperty("--header-height", height);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, [header]);

  // Supports links such as /#menu-nav from other pages
  useEffect(() => {
    if (ready && window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, [ready]);

  function chooseBranch(newSlug) {
    setBranchCookie(newSlug);
    setSlug(newSlug);
  }

  const error = branches.error || menu.error || deals.error;
  if (error) return <ErrorMessage message={error.message} />;
  if (!branches.data) return <Spinner text="Loading ONO Pizza..." />;

  if (!selectedBranch) {
    return <BranchGate branches={branches.data} onChoose={chooseBranch} />;
  }

  if (!isOpen) {
    return (
      <ClosedScreen
        branchName={selectedBranch.name}
        openTime={selectedBranch.openTime}
        closeTime={selectedBranch.closeTime}
      />
    );
  }

  return (
    <main className="flex-1">
      {/* ---------- Sticky Header ---------- */}
      <header
        ref={setHeader}
        className="sticky top-0 z-50 border-b border-panel-line bg-panel/95 backdrop-blur shadow-md"
      >
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={logo}
                alt="ONO Pizza logo"
                width={40}
                height={40}
                className="h-10 w-10 flex-shrink-0 rounded-full object-cover sm:h-12 sm:w-12"
              />
              <div className="min-w-0 leading-tight">
                <p className="truncate font-display text-lg font-extrabold tracking-wide text-ink sm:text-xl">
                  ONO PIZZA
                </p>
                <p className="truncate font-body text-[10px] uppercase tracking-[0.2em] text-stone sm:text-[11px]">
                  Olive &amp; Onion
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <TrackOrderButton shortOnMobile />
              <CartWidget />
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 border-t border-panel-line/40 pt-2 font-body text-[11px] sm:text-xs">
            <div className="min-w-0 text-stone">
              <BranchIndicator
                branchName={selectedBranch.name}
                onChange={() => setSlug(null)}
              />
            </div>
            <AccountMenu />
          </div>
        </div>
      </header>

      {/* ---------- Hero (Slideshow + Compact CTA) ---------- */}
      <section className="border-b border-panel-line">
        <HeroSlideshow />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 sm:py-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
            className="min-w-0"
          >
            <motion.p
              variants={fadeUp}
              className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-amber"
            >
              Bahria Town, Lahore · Late-night eats
            </motion.p>

            <motion.div variants={fadeUp} className="mt-3 flex flex-wrap gap-3">
              <MagneticButton
                as="a"
                href="#menu"
                actionArea="global"
                range={140}
                className="btn-hollow inline-block rounded-full bg-ono-red px-6 py-3 font-body text-sm font-bold text-white shadow-md transition-colors"
              >
                View Menu &amp; Order
              </MagneticButton>
              <TrackOrderButton className="[&>a]:h-full [&>a]:px-6 [&>a]:text-sm" />
            </motion.div>

            <motion.p
              variants={fadeUp}
              className="mt-3 max-w-md font-body text-xs text-stone sm:text-sm"
            >
              Pizza, wings, wraps, and deals — the OG pizza brand, made fresh and ready
              when you are.
            </motion.p>
          </motion.div>

          <LogoCoin className="h-24 w-24 sm:mr-10 sm:h-44 sm:w-44" />
        </div>
      </section>

      {ready ? (
        <MenuBrowser
          initialItems={menu.data}
          initialDeals={deals.data}
          branchSlug={selectedBranch.slug}
        />
      ) : (
        // Tall enough that the footer doesn't jump when the menu arrives
        <p role="status" className="min-h-screen py-12 text-center font-body text-stone">
          Loading the menu...
        </p>
      )}

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-panel-line bg-panel">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <img
                src={logo}
                alt="ONO Pizza logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover"
              />
              <span className="font-display text-lg font-extrabold text-ink">
                ONO PIZZA
              </span>
            </div>
            <p className="mt-3 font-body text-sm text-stone">
              The OG Pizza Brand — Olive &amp; Onion.
            </p>
          </div>
          <div>
            <p className="font-body text-sm font-semibold uppercase tracking-[0.15em] text-amber">
              Locations
            </p>
            <ul className="mt-3 space-y-1 font-body text-sm text-stone">
              <li>Lahore (Bahria Town): 0315-2777717 · 0309-1414480</li>
              <li>Gujrat: 0311-2777716 · 0320-8822288</li>
              <li>Kunjah: 0340-8222234</li>
            </ul>
          </div>
          <div>
            <p className="font-body text-sm font-semibold uppercase tracking-[0.15em] text-amber">
              Hours
            </p>
            {/* The real hours of every branch, as saved in Admin > Branches */}
            <ul className="mt-3 space-y-1 font-body text-sm text-stone">
              {branches.data.map((b) => (
                <li key={b._id}>
                  {shortBranchName(b.name)}: {formatTime(b.openTime)} –{" "}
                  {formatTime(b.closeTime)}, every day
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-panel-line px-6 py-4 text-center font-body text-xs text-stone">
          © {new Date().getFullYear()} ONO Pizza. All rights reserved.
        </div>
      </footer>
      <BackToTop />
    </main>
  );
}
