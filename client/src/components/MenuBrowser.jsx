import { Fragment, useEffect, useMemo, useState } from "react";
import MenuItemCard from "./MenuItemCard";
import ExtraToppingCard from "./ExtraToppingCard";
import { isExtraTopping } from "../lib/extras";
import DealCard from "./DealCard";
import Reveal from "./motion/Reveal";
import CategoryNav, { toAnchorId } from "./CategoryNav";
import SectionHeading from "./SectionHeading";
import useGradualCount from "../hooks/useGradualCount";
import { sortDeals } from "../lib/deals";

const DEALS = "Deals";

function groupByCategory(items) {
  const groups = {};
  for (const item of items) {
    if (!groups[item.category]) groups[item.category] = [];
    groups[item.category].push(item);
  }
  return groups;
}

// Keeps the old list when nothing changed, so the cards aren't redrawn
const ifChanged = (next) => (previous) =>
  JSON.stringify(previous) === JSON.stringify(next) ? previous : next;

export default function MenuBrowser({ initialItems, initialDeals, branchSlug }) {
  const [items, setItems] = useState(initialItems);
  const [deals, setDeals] = useState(initialDeals);
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const [menuRes, dealsRes] = await Promise.all([
          fetch("/api/menu"),
          fetch("/api/deals"),
        ]);
        if (menuRes.ok) setItems(ifChanged(await menuRes.json()));
        if (dealsRes.ok) setDeals(ifChanged(await dealsRes.json()));
      } catch {
        // Quiet retry
      }
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const visibleItems = items.filter(
    (item) => item.available && !item.unavailableAt?.includes(branchSlug),
  );
  const visibleDeals = sortDeals(deals.filter((deal) => deal.available));

  const grouped = groupByCategory(visibleItems);
  // Same array until the category names change, so the nav isn't reset on
  // every refresh
  const categoryKey = Object.keys(grouped).join("|");
  const categories = useMemo(
    () => (categoryKey ? categoryKey.split("|") : []),
    [categoryKey],
  );
  // What the menu bar lists: the deals first, then every menu category
  const hasDeals = visibleDeals.length > 0;
  const navItems = useMemo(
    () => (hasDeals ? [DEALS, ...categories] : categories),
    [hasDeals, categories],
  );

  // Deals are built first, then the menu from top to bottom
  const built = useGradualCount(visibleDeals.length + visibleItems.length);
  let position = visibleDeals.length;
  const placeholder = (
    <div className="min-h-[270px] rounded-2xl bg-panel/60 sm:min-h-[350px]" />
  );

  return (
    <>
      {/* The menu links land here, so the bar settles right under the header */}
      <div id="menu" className="scroll-mt-[var(--header-height,104px)]" />
      <CategoryNav categories={navItems} />

      {/* ---------- Deals Pe Deals ---------- */}
      {hasDeals && (
        <section className="mx-auto max-w-6xl px-6 pt-10">
          <div id={toAnchorId(DEALS)} className="scroll-mt-52">
            <SectionHeading>Deals Pe Deals</SectionHeading>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleDeals.map((deal, i) => (
                <Fragment key={deal._id}>
                  {i < built ? (
                    <Reveal index={i} effect="zoom">
                      <DealCard deal={deal} eager={i === 0} />
                    </Reveal>
                  ) : (
                    placeholder
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Menu ---------- */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        {categories.length === 0 && (
          <p className="mt-6 font-body text-stone">
            No items available right now — check back soon.
          </p>
        )}

        <div className="space-y-16">
          {categories.map((category) => (
            <div key={category} id={toAnchorId(category)} className="scroll-mt-52">
              <SectionHeading>{category}</SectionHeading>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {grouped[category].map((item, i) => (
                  <Fragment key={item._id}>
                    {position++ < built ? (
                      <Reveal index={i}>
                        {isExtraTopping(item) ? (
                          <ExtraToppingCard item={item} />
                        ) : (
                          <MenuItemCard item={item} />
                        )}
                      </Reveal>
                    ) : (
                      placeholder
                    )}
                  </Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
