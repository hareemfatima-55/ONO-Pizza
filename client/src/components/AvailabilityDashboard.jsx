import { useState } from "react";
import AnimatedNumber from "./AnimatedNumber";
import Segmented from "./reports/Segmented";
import { AvailabilityToggle, FlashChip } from "./admin/ui";
import useAdminSend from "../hooks/useAdminSend";
import useFlash from "../hooks/useFlash";
import { useToastStore } from "../store/toastStore";

export default function AvailabilityDashboard({
  initialItems,
  isOwner,
  myBranch,
  branches,
}) {
  const [items, setItems] = useState(initialItems);
  // If the owner is using this page, let them pick which branch
  // they're managing availability for. A branch login always manages
  // their own branch, with no picker needed.
  const [activeBranch, setActiveBranch] = useState(
    isOwner ? (branches[0]?.slug ?? "") : myBranch,
  );
  const [updating, setUpdating] = useState({});
  const [flashes, flash] = useFlash();
  const send = useAdminSend();
  const toast = useToastStore((state) => state.showToast);

  const isOffHere = (item) => (item.unavailableAt || []).includes(activeBranch);
  const soldOut = items.filter(isOffHere).length;
  const branchName = branches.find((b) => b.slug === activeBranch)?.name;

  async function toggleAtBranch(item) {
    const id = String(item._id);
    const current = item.unavailableAt || [];
    const isOff = current.includes(activeBranch);
    const nextUnavailableAt = isOff
      ? current.filter((slug) => slug !== activeBranch)
      : [...current, activeBranch];

    setUpdating((all) => ({ ...all, [id]: true }));
    const res = await send(`/api/menu/${id}`, "PUT", {
      unavailableAt: nextUnavailableAt,
    });
    if (res.ok) {
      setItems((prev) => prev.map((i) => (String(i._id) === id ? res.data : i)));
      flash(`${activeBranch}:${id}`, "saved");
      toast(
        `“${item.name}” is now ${isOff ? "available" : "sold out"}` +
          (branchName ? ` at ${branchName}` : ""),
        "success",
      );
    } else {
      toast(res.message, "error");
    }
    setUpdating((all) => ({ ...all, [id]: false }));
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Availability</h1>
      <p className="mt-1 font-body text-sm text-stone">
        Mark items sold out at {isOwner ? "a specific branch" : "your branch"} — this only
        hides the item there, everywhere else is unaffected.
      </p>

      {isOwner && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-body text-sm text-ink">Managing branch:</span>
          <Segmented
            label="Managing branch"
            options={branches.map((b) => ({ value: b.slug, label: b.name }))}
            value={activeBranch}
            onChange={setActiveBranch}
            small
          />
        </div>
      )}

      <p className="mt-4 flex flex-wrap gap-2 font-body text-xs font-semibold">
        <span className="rounded-full bg-green-100 px-3 py-1 text-green-900">
          <AnimatedNumber value={items.length - soldOut} from={0} /> available
        </span>
        <span className="rounded-full bg-panel px-3 py-1 text-ink">
          <AnimatedNumber value={soldOut} from={0} /> sold out here
        </span>
      </p>

      {/* Remounts when the branch changes, so the list visibly refreshes */}
      <div key={activeBranch} className="mt-4 space-y-2">
        {items.map((item, index) => {
          const id = String(item._id);
          const key = `${activeBranch}:${id}`;
          const isOff = isOffHere(item);
          return (
            <div
              key={id}
              data-flash={flashes[key]}
              style={{ "--i": index }}
              className={`admin-row flex flex-wrap items-center justify-between gap-2 rounded-xl border border-panel-line p-3 ${
                isOff ? "bg-stone/10" : "bg-panel"
              } ${index < 8 ? "row-in" : ""}`}
            >
              <div>
                <p className="font-body font-semibold text-ink">{item.name}</p>
                <p className="font-body text-xs text-stone">{item.category}</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <FlashChip kind={flashes[key]} />
                <AvailabilityToggle
                  on={!isOff}
                  busy={Boolean(updating[id])}
                  disabled={!activeBranch}
                  onText="Available Here"
                  offText="Sold Out Here"
                  onClick={() => toggleAtBranch(item)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
