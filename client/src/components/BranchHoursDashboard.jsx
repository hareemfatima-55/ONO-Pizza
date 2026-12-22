import { useState } from "react";
import { Field, Icon, Spin, inputClass } from "./admin/ui";
import useAdminSend from "../hooks/useAdminSend";
import useFlash from "../hooks/useFlash";
import { isBranchOpen, formatTime } from "../lib/branchHours";
import { useToastStore } from "../store/toastStore";

// The four things the owner can change for a branch
const FIELDS = ["address", "phone", "openTime", "closeTime"];

export default function BranchHoursDashboard({ initialBranches }) {
  const [branches, setBranches] = useState(initialBranches);
  const [saved, setSaved] = useState(initialBranches); // what the server has
  const [saving, setSaving] = useState({});
  const [flashes, flash] = useFlash();
  const send = useAdminSend();
  const toast = useToastStore((state) => state.showToast);

  function updateLocal(id, field, value) {
    setBranches((prev) =>
      prev.map((b) => (String(b._id) === id ? { ...b, [field]: value } : b)),
    );
  }

  async function handleSave(e, branch) {
    e.preventDefault();
    const id = String(branch._id);
    const before = saved.find((b) => String(b._id) === id);
    // send only what changed
    const changes = Object.fromEntries(
      FIELDS.filter((f) => branch[f] !== before[f]).map((f) => [f, branch[f]]),
    );
    setSaving((all) => ({ ...all, [id]: true }));
    const res = await send(`/api/branches/${id}`, "PUT", changes);
    if (res.ok) {
      // the server tidies the text (extra spaces), so show what it really saved
      const fresh = Object.fromEntries(FIELDS.map((f) => [f, res.data[f] ?? branch[f]]));
      setSaved((prev) => prev.map((b) => (String(b._id) === id ? { ...b, ...fresh } : b)));
      setBranches((prev) => prev.map((b) => (String(b._id) === id ? { ...b, ...fresh } : b)));
      flash(id, "saved");
      toast(`Saved ${branch.name}`, "success");
    } else {
      toast(res.message, "error");
    }
    setSaving((all) => ({ ...all, [id]: false }));
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Branches</h1>
      <p className="mt-1 font-body text-sm text-stone">
        The address and phone show at checkout when a customer picks pickup, and the chat
        bot gives them out too. Outside the opening hours, customers see a
        &ldquo;we&rsquo;re closed&rdquo; message instead of the menu. Times wrap past
        midnight fine — e.g. 16:00 to 04:00 for a late-night branch.
      </p>

      <div className="mt-6 space-y-3">
        {branches.map((branch, index) => {
          const id = String(branch._id);
          const before = saved.find((b) => String(b._id) === id);
          const open = isBranchOpen(before.openTime, before.closeTime);
          const openChanged = branch.openTime !== before.openTime;
          const closeChanged = branch.closeTime !== before.closeTime;
          const addressChanged = branch.address !== before.address;
          const phoneChanged = branch.phone !== before.phone;
          const dirty = openChanged || closeChanged || addressChanged || phoneChanged;
          const done = flashes[id] === "saved" && !dirty;
          return (
            <form
              key={id}
              onSubmit={(e) => handleSave(e, branch)}
              data-flash={flashes[id]}
              data-editing={dirty || undefined}
              style={{ "--i": index }}
              className="admin-row row-in rounded-xl border border-panel-line bg-panel p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-body font-semibold text-ink">{branch.name}</p>
                <span
                  key={String(open)}
                  className={`pop-in inline-flex items-center gap-2 rounded-full px-3 py-1 font-body text-xs font-semibold ${
                    open ? "bg-green-100 text-green-900" : "bg-stone/10 text-ink"
                  }`}
                >
                  <span aria-hidden="true" className="relative flex h-2 w-2">
                    {open && (
                      <span className="absolute inset-0 animate-ping rounded-full bg-green-600" />
                    )}
                    <span
                      className={`relative h-2 w-2 rounded-full ${open ? "bg-green-700" : "bg-stone"}`}
                    />
                  </span>
                  {open ? "Currently Open" : "Currently Closed"}
                </span>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr]">
                <Field label="Address" changed={addressChanged}>
                  <input
                    type="text"
                    required
                    minLength={5}
                    maxLength={200}
                    value={branch.address || ""}
                    onChange={(e) => updateLocal(id, "address", e.target.value)}
                    className={inputClass}
                  />
                </Field>
                <Field label="Phone" changed={phoneChanged}>
                  <input
                    type="tel"
                    required
                    maxLength={20}
                    value={branch.phone || ""}
                    onChange={(e) => updateLocal(id, "phone", e.target.value)}
                    className={inputClass}
                  />
                </Field>
              </div>

              <div className="mt-3 flex flex-wrap items-end gap-3">
                <Field label="Opens" changed={openChanged}>
                  <input
                    type="time"
                    required
                    value={branch.openTime}
                    onChange={(e) => updateLocal(id, "openTime", e.target.value)}
                    className={inputClass}
                  />
                </Field>
                <Field label="Closes" changed={closeChanged}>
                  <input
                    type="time"
                    required
                    value={branch.closeTime}
                    onChange={(e) => updateLocal(id, "closeTime", e.target.value)}
                    className={inputClass}
                  />
                </Field>
                <button
                  type="submit"
                  disabled={saving[id] || !dirty}
                  className={`btn-hollow inline-flex min-w-24 items-center justify-center gap-2 rounded-full px-5 py-2 font-body text-sm font-semibold text-white ${
                    done ? "bg-green-700" : "bg-ono-red"
                  } ${dirty || done ? "" : "opacity-50"} ${dirty && !saving[id] ? "nudge" : ""}`}
                >
                  {saving[id] && <Spin />}
                  {done && <Icon name="check" />}
                  {saving[id] ? "Saving..." : done ? "Saved" : "Save"}
                </button>
                <span
                  key={`${branch.openTime}-${branch.closeTime}`}
                  className="pop-in pb-2 font-body text-xs text-stone"
                >
                  {formatTime(branch.openTime)} – {formatTime(branch.closeTime)}
                </span>
              </div>
              <p
                aria-live="polite"
                className="font-body text-xs font-semibold text-amber"
              >
                {dirty && <span className="mt-2 block">Not saved yet</span>}
              </p>
            </form>
          );
        })}
      </div>
    </div>
  );
}
