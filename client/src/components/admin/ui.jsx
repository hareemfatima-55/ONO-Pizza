// Small pieces shared by the admin and owner pages

export const inputClass =
  "admin-input w-full rounded-lg border border-panel-line bg-page px-3 py-2 font-body text-sm text-ink outline-none";

export function Spin({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
    />
  );
}

const icons = {
  pencil: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  trash: "M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

export function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

// A labelled box. `changed` marks it "Edited"; `group` is for several inputs.
export function Field({ label, changed, order = 0, group, className = "", children }) {
  const Tag = group ? "div" : "label";
  return (
    <Tag
      className={`field block ${className}`}
      data-changed={changed || undefined}
      style={{ "--i": order }}
    >
      <span className="mb-1 flex min-h-5 flex-wrap items-center gap-2 font-body text-xs font-semibold text-stone">
        {label}
        {changed && (
          <span
            aria-hidden="true"
            className="pop-in rounded-full bg-amber px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
          >
            Edited
          </span>
        )}
      </span>
      {children}
    </Tag>
  );
}

// An on / off switch with its state written beside it
export function AvailabilityToggle({ on, busy, disabled, onText, offText, onClick }) {
  const shown = busy ? !on : on; // the knob moves as soon as it's pressed
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy || disabled}
      aria-pressed={on}
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 font-body text-xs font-semibold ${
        shown
          ? "border-green-700/40 bg-green-100 text-green-900"
          : "border-stone/40 bg-stone/10 text-ink"
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative h-4 w-7 rounded-full transition-colors duration-300 ${
          shown ? "bg-green-700" : "bg-stone"
        }`}
      >
        <span
          className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-[left] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            shown ? "left-3.5" : "left-0.5"
          }`}
        />
      </span>
      {busy ? "Updating..." : on ? onText : offText}
    </button>
  );
}

export function EditButton({ active, ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-body text-xs font-semibold disabled:opacity-50 ${
        active
          ? "border-ono-red bg-ono-red text-white"
          : "border-panel-line text-ink hover:border-ink"
      }`}
    >
      <Icon name="pencil" />
      {active ? "Editing" : "Edit"}
    </button>
  );
}

export function DeleteButton({ busy, disabled, ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={busy || disabled}
      className="inline-flex items-center gap-1.5 rounded-full border border-transparent px-2.5 py-1 font-body text-xs font-semibold text-stone hover:border-red-700 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
    >
      {busy ? <Spin /> : <Icon name="trash" />}
      {busy ? "Deleting..." : "Delete"}
    </button>
  );
}

const flashText = {
  saved: "Saved",
  added: "Added",
  updated: "Updated",
  new: "New order",
};

// The short "✓ Saved" label that appears on a row
export function FlashChip({ kind }) {
  if (!kind) return null;
  return (
    <span className="pop-in inline-flex items-center gap-1 rounded-full bg-green-700 px-2.5 py-0.5 font-body text-[11px] font-bold text-white">
      {kind !== "new" && <Icon name="check" />}
      {flashText[kind]}
    </span>
  );
}

// Grey shapes that shimmer while a page's data is on its way
export function PageSkeleton({ title }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10" role="status">
      <span className="sr-only">Loading...</span>
      {title ? (
        <p className="font-display text-3xl font-extrabold text-ink">{title}</p>
      ) : (
        <div className="skeleton h-9 w-48" />
      )}
      <div className="mt-8 space-y-3">
        {[0, 1, 2, 3, 4].map((n) => (
          <div key={n} className="skeleton h-16" />
        ))}
      </div>
    </div>
  );
}
