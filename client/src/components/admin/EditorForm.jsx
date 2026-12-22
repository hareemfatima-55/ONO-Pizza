import { Icon, Spin } from "./ui";

// The add / edit card at the top of the Menu and Deals pages
export default function EditorForm({ editor, noun, addLabel, children }) {
  const { editing, changes, saving, error } = editor;

  return (
    <form
      ref={editor.formRef}
      onSubmit={editor.submit}
      data-editing={editing ? "" : undefined}
      className="editor mt-8 scroll-mt-20 rounded-2xl border border-panel-line bg-panel p-5"
    >
      <h2 tabIndex={-1} className="font-display text-lg font-bold text-ink outline-none">
        {editing ? `Edit ${noun}` : `Add New ${noun}`}
      </h2>

      {/* Appears at full size: growing it would interrupt the scroll to the form */}
      {editing && (
        <div
          key={editing.id}
          data-editing-banner
          className="row-enter mt-3 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3"
        >
          <span className="pop-in flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber text-white">
            <Icon name="pencil" />
          </span>
          <p className="min-w-0 font-body text-sm text-ink">
            <span className="block font-bold">Editing “{editing.name}”</span>
            <span className="block text-xs text-stone">
              Its details are filled in below. Change what you need, then save.
            </span>
          </p>
        </div>
      )}

      {children}

      {error && (
        <p role="alert" className="shake mt-3 font-body text-sm text-red-700">
          {error}
        </p>
      )}

      {/* While editing, Save stays within reach at the bottom of the screen */}
      <div
        className={`mt-5 flex flex-wrap items-center gap-2 ${
          editing
            ? "sticky bottom-3 z-10 rounded-2xl border border-panel-line bg-panel p-3 shadow-lg"
            : ""
        }`}
      >
        <button
          type="submit"
          disabled={saving}
          className="btn-hollow inline-flex items-center gap-2 rounded-full bg-ono-red px-5 py-2 font-body text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving && <Spin />}
          {saving ? "Saving..." : editing ? "Save Changes" : addLabel}
        </button>
        {editing && (
          <button
            type="button"
            onClick={editor.cancel}
            disabled={saving}
            className="rounded-full border border-panel-line px-5 py-2 font-body text-sm text-stone hover:border-ink hover:text-ink"
          >
            Cancel
          </button>
        )}
        <span aria-live="polite" className="font-body text-xs font-semibold">
          {editing &&
            (changes ? (
              <span key={changes} className="pop-in inline-block text-amber">
                {changes} {changes === 1 ? "change" : "changes"} not saved yet
              </span>
            ) : (
              <span className="text-stone">No changes yet</span>
            ))}
        </span>
      </div>
    </form>
  );
}
