import { useState } from "react";
import ImageUploadField from "./ImageUploadField";
import EditorForm from "./admin/EditorForm";
import {
  AvailabilityToggle,
  DeleteButton,
  EditButton,
  Field,
  FlashChip,
  inputClass,
} from "./admin/ui";
import useEditor from "../hooks/useEditor";
import { sortDeals } from "../lib/deals";

const emptyForm = {
  name: "",
  description: "",
  image: "",
  includes: [{ name: "", selections: [] }],
  discountPrice: "",
  originalPrice: "",
};

function toForm(deal) {
  // Convert existing DB formats (both legacy strings and Scenario B objects) into form state
  const normalizedIncludes = deal.includes.map((inc) => {
    if (typeof inc === "string") {
      return { name: inc, selections: [] };
    }
    return {
      name: inc.name,
      selections: (inc.selections || []).map((s) => ({
        label: s.label,
        optionsRaw: s.options.join(", "),
      })),
    };
  });

  return {
    name: deal.name,
    description: deal.description || "",
    image: deal.image || "",
    includes:
      normalizedIncludes.length > 0 ? normalizedIncludes : [{ name: "", selections: [] }],
    discountPrice: String(deal.discountPrice),
    originalPrice:
      deal.originalPrice !== deal.discountPrice ? String(deal.originalPrice) : "",
  };
}

function buildPayload(f) {
  return {
    name: f.name,
    description: f.description.trim(),
    image: f.image,
    includes: f.includes
      .filter((item) => item.name.trim().length > 0)
      .map((item) => ({
        name: item.name.trim(),
        selections: item.selections
          .filter((sel) => sel.label.trim().length > 0)
          .map((sel) => ({
            label: sel.label.trim(),
            options: sel.optionsRaw
              .split(",")
              .map((opt) => opt.trim())
              .filter(Boolean),
          })),
      })),
    discountPrice: Number(f.discountPrice),
    originalPrice: f.originalPrice ? Number(f.originalPrice) : Number(f.discountPrice),
  };
}

// The parts of the form that can show an "Edited" label
const groups = {
  name: (f) => f.name,
  price: (f) => f.discountPrice,
  before: (f) => f.originalPrice,
  description: (f) => f.description,
  image: (f) => f.image,
  includes: (f) => f.includes,
};

export default function DealsDashboard({ initialDeals }) {
  const [deals, setDeals] = useState(initialDeals);
  const editor = useEditor({
    url: "/api/deals",
    noun: "deal",
    emptyForm,
    toForm,
    toPayload: buildPayload,
    groups,
    setList: setDeals,
  });
  const { form, setForm, changed, editing } = editor;

  // --- Handlers for Main Items ---
  function updateItemName(index, name) {
    setForm((prev) => ({
      ...prev,
      includes: prev.includes.map((item, i) => (i === index ? { ...item, name } : item)),
    }));
  }

  function addItemRow() {
    setForm((prev) => ({
      ...prev,
      includes: [...prev.includes, { name: "", selections: [] }],
    }));
  }

  function removeItemRow(index) {
    setForm((prev) => ({
      ...prev,
      includes: prev.includes.filter((_, i) => i !== index),
    }));
  }

  // --- Handlers for Dropdown Selections (Scenario B) ---
  function addSelectionToItem(itemIndex) {
    setForm((prev) => ({
      ...prev,
      includes: prev.includes.map((item, i) => {
        if (i !== itemIndex) return item;
        return {
          ...item,
          selections: [...item.selections, { label: "", optionsRaw: "" }],
        };
      }),
    }));
  }

  function updateSelection(itemIndex, selIndex, field, value) {
    setForm((prev) => ({
      ...prev,
      includes: prev.includes.map((item, i) => {
        if (i !== itemIndex) return item;
        return {
          ...item,
          selections: item.selections.map((sel, sI) =>
            sI === selIndex ? { ...sel, [field]: value } : sel,
          ),
        };
      }),
    }));
  }

  function removeSelection(itemIndex, selIndex) {
    setForm((prev) => ({
      ...prev,
      includes: prev.includes.map((item, i) => {
        if (i !== itemIndex) return item;
        return {
          ...item,
          selections: item.selections.filter((_, sI) => sI !== selIndex),
        };
      }),
    }));
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Deals Pe Deals</h1>

      <EditorForm editor={editor} noun="Deal" addLabel="Add Deal">
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Deal name" changed={changed.name} order={0}>
            <input
              required
              data-first-field
              placeholder="Deal name (e.g. Deal 5)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Price" changed={changed.price} order={1}>
              <input
                required
                type="number"
                placeholder="Price"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Before price" changed={changed.before} order={2}>
              <input
                type="number"
                placeholder="Before price (optional)"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>
        </div>

        <Field
          label="Description"
          changed={changed.description}
          order={3}
          className="mt-3"
        >
          <textarea
            rows={2}
            placeholder="Short description (shown on the deal card)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </Field>

        <Field
          label="Deal image"
          changed={changed.image}
          order={4}
          group
          className="mt-3"
        >
          <ImageUploadField
            value={form.image}
            onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
          />
          {form.image && (
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, image: "" }))}
              className="mt-1 font-body text-xs text-stone underline hover:text-red-700"
            >
              Remove image
            </button>
          )}
        </Field>

        <Field
          label="What’s included"
          changed={changed.includes}
          order={5}
          group
          className="mt-4"
        >
          <div className="mt-1 space-y-4">
            {form.includes.map((item, itemIdx) => (
              <div
                key={itemIdx}
                className="row-enter space-y-2 rounded-xl border border-panel-line bg-page/50 p-3"
              >
                <div className="flex gap-2">
                  <input
                    aria-label={`Included item ${itemIdx + 1}`}
                    placeholder="e.g. 2 Medium Special Pizzas"
                    value={item.name}
                    onChange={(e) => updateItemName(itemIdx, e.target.value)}
                    className={`${inputClass} min-w-0 flex-1`}
                  />
                  {form.includes.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove included item ${itemIdx + 1}`}
                      onClick={() => removeItemRow(itemIdx)}
                      className="rounded-full px-2 font-body text-sm text-stone hover:bg-red-50 hover:text-red-700"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Sub-Selections List for Scenario B */}
                {item.selections.length > 0 && (
                  <div className="mt-2 space-y-2 border-l-2 border-panel-line pl-4">
                    {item.selections.map((sel, selIdx) => (
                      <div
                        key={selIdx}
                        className="row-enter grid grid-cols-1 items-center gap-2 sm:grid-cols-2"
                      >
                        <input
                          aria-label={`Dropdown label ${selIdx + 1}`}
                          placeholder="Label (e.g. Pizza 1 Flavor)"
                          value={sel.label}
                          onChange={(e) =>
                            updateSelection(itemIdx, selIdx, "label", e.target.value)
                          }
                          className={`${inputClass} !py-1.5 !text-xs`}
                        />
                        <div className="flex gap-2">
                          <input
                            aria-label={`Dropdown options ${selIdx + 1}`}
                            placeholder="Options: Fajita, Tikka, Pepperoni"
                            value={sel.optionsRaw}
                            onChange={(e) =>
                              updateSelection(
                                itemIdx,
                                selIdx,
                                "optionsRaw",
                                e.target.value,
                              )
                            }
                            className={`${inputClass} min-w-0 flex-1 !py-1.5 !text-xs`}
                          />
                          <button
                            type="button"
                            aria-label={`Remove dropdown ${selIdx + 1}`}
                            onClick={() => removeSelection(itemIdx, selIdx)}
                            className="rounded-full px-2 text-xs text-stone hover:bg-red-50 hover:text-red-700"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => addSelectionToItem(itemIdx)}
                  className="block font-body text-xs text-amber underline"
                >
                  + Add option dropdown (e.g. Pizza 1 Flavor)
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addItemRow}
            className="mt-3 rounded-full border border-dashed border-ono-red px-3 py-1 font-body text-xs font-semibold text-ono-red hover:bg-red-50"
          >
            + Add another item to deal
          </button>
        </Field>
      </EditorForm>

      {/* Admin List Preview */}
      <div className="mt-8 space-y-2">
        {sortDeals(deals).map((deal, index) => {
          const id = String(deal._id);
          const busy = editor.busy[id];
          const active = editing?.id === id;
          return (
            <div
              key={id}
              data-row-id={id}
              data-editing={active || undefined}
              data-flash={editor.flashes[id]}
              data-leaving={editor.leavingId === id || undefined}
              style={{ "--i": index }}
              className={`admin-row flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-panel-line bg-panel p-3 ${
                index < 8 ? "row-in" : ""
              }`}
            >
              {deal.image ? (
                <img
                  src={deal.image}
                  alt=""
                  width="64"
                  height="64"
                  loading="lazy"
                  className="h-16 w-16 flex-shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg border border-dashed border-panel-line text-center font-body text-[10px] text-stone">
                  No image
                </div>
              )}
              <div className="min-w-0 flex-1 basis-40">
                <p className="font-body font-semibold text-ink">{deal.name}</p>
                <div className="font-body text-xs text-stone">
                  {deal.includes.map((inc, i) => {
                    if (typeof inc === "string") return <span key={i}>{inc} </span>;
                    return (
                      <div key={i}>
                        • {inc.name}{" "}
                        {inc.selections && inc.selections.length > 0 && (
                          <span className="text-amber">
                            [{inc.selections.map((s) => s.label).join(", ")}]
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-1 font-body text-xs text-amber">
                  Rs. {deal.discountPrice}
                  {deal.originalPrice !== deal.discountPrice &&
                    ` (was Rs. ${deal.originalPrice})`}
                </p>
              </div>
              <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                <FlashChip kind={editor.flashes[id]} />
                <AvailabilityToggle
                  on={deal.available}
                  busy={busy === "toggle"}
                  onText="Available"
                  offText="Off"
                  onClick={() => editor.toggle(deal, "off")}
                />
                <EditButton
                  active={active}
                  disabled={editor.saving || Boolean(busy)}
                  onClick={() => editor.startEdit(deal)}
                />
                <DeleteButton
                  busy={busy === "delete"}
                  disabled={editor.saving}
                  onClick={() => editor.remove(deal)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
