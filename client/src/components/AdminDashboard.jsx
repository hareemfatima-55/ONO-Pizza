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
import useFetch from "../hooks/useFetch";

const emptyForm = {
  name: "",
  category: "",
  newCategory: "",
  description: "",
  image: "",
  variants: [{ label: "", price: "" }],
  unavailableAt: [],
  hasCustomization: false,
  customizationPrompt: "",
  customizationChoices: [""],
  customizationCount: "",
};

function toForm(item) {
  return {
    name: item.name,
    category: item.category,
    newCategory: "",
    description: item.description || "",
    image: item.image || "",
    variants:
      item.variants && item.variants.length > 0
        ? item.variants.map((v) => ({ label: v.label, price: String(v.price) }))
        : [{ label: "", price: "" }],
    unavailableAt: item.unavailableAt || [],
    hasCustomization: !!item.customization,
    customizationPrompt: item.customization?.prompt || "",
    customizationChoices:
      item.customization?.choices && item.customization.choices.length > 0
        ? item.customization.choices
        : [""],
    customizationCount: item.customization ? String(item.customization.maxSelect) : "",
  };
}

// Turns the form's text fields into the actual shape our MenuItem
// schema expects — a plain list of {label, price} variants, with
// empty rows filtered out and prices converted to numbers.
function buildPayload(f) {
  const variants = f.variants
    .filter((v) => v.price.trim() !== "")
    .map((v) => ({ label: v.label.trim(), price: Number(v.price) }));

  // "__new__" is the sentinel for "the person is typing a brand new
  // category" — otherwise we use the exact string picked from the
  // dropdown, so it always matches an existing category exactly
  // (no stray capitalization/whitespace creating a duplicate).
  const category = f.category === "__new__" ? f.newCategory.trim() : f.category;

  const customization = f.hasCustomization
    ? {
        prompt: f.customizationPrompt.trim(),
        choices: f.customizationChoices.map((c) => c.trim()).filter(Boolean),
        maxSelect: Number(f.customizationCount) || 1,
      }
    : null; // null (not undefined) so unchecking this actually clears
  // any existing customization when saved — JSON.stringify drops
  // "undefined" keys entirely, which would leave stale data behind.

  return {
    name: f.name,
    category,
    description: f.description,
    image: f.image,
    unavailableAt: f.unavailableAt,
    variants,
    customization,
  };
}

// The parts of the form that can show an "Edited" label
const groups = {
  name: (f) => f.name,
  category: (f) => [f.category, f.newCategory],
  image: (f) => f.image,
  description: (f) => f.description,
  prices: (f) => f.variants,
  options: (f) => [
    f.hasCustomization,
    f.customizationPrompt,
    f.customizationChoices,
    f.customizationCount,
  ],
  branches: (f) => [...f.unavailableAt].sort(),
};

export default function AdminDashboard({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const branches = useFetch("/api/branches").data || [];
  const editor = useEditor({
    url: "/api/menu",
    noun: "item",
    emptyForm,
    toForm,
    toPayload: buildPayload,
    groups,
    setList: setItems,
  });
  const { form, setForm, changed, editing } = editor;

  const existingCategories = Array.from(
    new Set(items.map((item) => item.category)),
  ).sort();

  function toggleUnavailableAt(slug) {
    setForm((prev) => ({
      ...prev,
      unavailableAt: prev.unavailableAt.includes(slug)
        ? prev.unavailableAt.filter((s) => s !== slug)
        : [...prev.unavailableAt, slug],
    }));
  }

  function updateVariant(index, field, value) {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === index ? { ...v, [field]: value } : v)),
    }));
  }

  function addVariantRow() {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { label: "", price: "" }],
    }));
  }

  function removeVariantRow(index) {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  }

  function updateChoice(index, value) {
    setForm((prev) => ({
      ...prev,
      customizationChoices: prev.customizationChoices.map((c, i) =>
        i === index ? value : c,
      ),
    }));
  }

  function addChoiceRow() {
    setForm((prev) => ({
      ...prev,
      customizationChoices: [...prev.customizationChoices, ""],
    }));
  }

  function removeChoiceRow(index) {
    setForm((prev) => ({
      ...prev,
      customizationChoices: prev.customizationChoices.filter((_, i) => i !== index),
    }));
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Menu Admin</h1>

      {/* ---- Add / Edit form ---- */}
      <EditorForm editor={editor} noun="Item" addLabel="Add Item">
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Name" changed={changed.name} order={0}>
            <input
              required
              data-first-field
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Category" changed={changed.category} order={1} group>
            <select
              required
              aria-label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              <option value="" disabled>
                Choose a category...
              </option>
              {existingCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value="__new__">+ New category...</option>
            </select>
            {form.category === "__new__" && (
              <input
                required
                aria-label="New category name"
                placeholder="New category name"
                value={form.newCategory}
                onChange={(e) => setForm({ ...form, newCategory: e.target.value })}
                className={`${inputClass} row-enter mt-2`}
              />
            )}
          </Field>
          <Field label="Photo" changed={changed.image} order={2} group>
            <ImageUploadField
              value={form.image}
              onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
            />
          </Field>
          <Field label="Description" changed={changed.description} order={3}>
            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Prices" changed={changed.prices} order={4} group className="mt-4">
          <p className="font-body text-xs text-stone">
            Add one row for a simple item, or several for different options (sizes,
            portion counts, bottle sizes...)
          </p>
          <div className="mt-2 space-y-2">
            {form.variants.map((variant, index) => (
              <div key={index} className="row-enter flex gap-2">
                <input
                  required
                  aria-label={`Label for price ${index + 1}`}
                  placeholder="Label (e.g. Regular, Small, 6 pcs, 500ml)"
                  value={variant.label}
                  onChange={(e) => updateVariant(index, "label", e.target.value)}
                  className={`${inputClass} min-w-0 flex-1`}
                />
                <input
                  type="number"
                  aria-label={`Price ${index + 1} in rupees`}
                  placeholder="Price"
                  value={variant.price}
                  onChange={(e) => updateVariant(index, "price", e.target.value)}
                  className={`${inputClass} !w-28 shrink-0`}
                />
                {form.variants.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove price ${index + 1}`}
                    onClick={() => removeVariantRow(index)}
                    className="rounded-full px-2 font-body text-sm text-stone hover:bg-red-50 hover:text-red-700"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addVariantRow}
            className="mt-2 rounded-full border border-dashed border-ono-red px-3 py-1 font-body text-xs font-semibold text-ono-red hover:bg-red-50"
          >
            + Add another price option
          </button>
        </Field>

        <Field
          label="Customer choices"
          changed={changed.options}
          order={5}
          group
          className="mt-4"
        >
          <div
            className={`rounded-xl border p-3 transition-colors duration-300 ${
              form.hasCustomization
                ? "border-ono-red/50 bg-red-50/40"
                : "border-panel-line"
            }`}
          >
            <label className="flex cursor-pointer items-center gap-2 font-body text-sm text-ink">
              <input
                type="checkbox"
                checked={form.hasCustomization}
                onChange={(e) => setForm({ ...form, hasCustomization: e.target.checked })}
              />
              This item needs the customer to pick from a list (e.g. &ldquo;choose your 4
              flavors&rdquo;)
            </label>

            {form.hasCustomization && (
              <div className="row-enter mt-3 space-y-3">
                <input
                  aria-label="Question shown to the customer"
                  placeholder="Prompt shown to the customer (e.g. Choose your 4 flavors)"
                  value={form.customizationPrompt}
                  onChange={(e) =>
                    setForm({ ...form, customizationPrompt: e.target.value })
                  }
                  className={inputClass}
                />
                <input
                  type="number"
                  min={1}
                  aria-label="Number of choices the customer must pick"
                  placeholder="Exactly how many must they pick? (e.g. 4)"
                  value={form.customizationCount}
                  onChange={(e) =>
                    setForm({ ...form, customizationCount: e.target.value })
                  }
                  className={inputClass}
                />

                <div>
                  <p className="font-body text-xs text-stone">Choices:</p>
                  <div className="mt-2 space-y-2">
                    {form.customizationChoices.map((choice, index) => (
                      <div key={index} className="row-enter flex gap-2">
                        <input
                          aria-label={`Choice ${index + 1}`}
                          placeholder="e.g. BBQ"
                          value={choice}
                          onChange={(e) => updateChoice(index, e.target.value)}
                          className={`${inputClass} min-w-0 flex-1`}
                        />
                        {form.customizationChoices.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove choice ${index + 1}`}
                            onClick={() => removeChoiceRow(index)}
                            className="rounded-full px-2 font-body text-sm text-stone hover:bg-red-50 hover:text-red-700"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={addChoiceRow}
                    className="mt-2 rounded-full border border-dashed border-ono-red px-3 py-1 font-body text-xs font-semibold text-ono-red hover:bg-red-50"
                  >
                    + Add another choice
                  </button>
                </div>
              </div>
            )}
          </div>
        </Field>

        {branches.length > 0 && (
          <Field
            label="Unavailable at these branches"
            changed={changed.branches}
            order={6}
            group
            className="mt-4"
          >
            <div className="flex flex-wrap gap-2">
              {branches.map((branch) => (
                <label
                  key={branch.slug}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-body text-sm transition-colors ${
                    form.unavailableAt.includes(branch.slug)
                      ? "fill-mark border-ono-red bg-red-50 text-ink"
                      : "border-panel-line text-stone hover:border-ink"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.unavailableAt.includes(branch.slug)}
                    onChange={() => toggleUnavailableAt(branch.slug)}
                  />
                  {branch.name}
                </label>
              ))}
            </div>
            <p className="mt-1 font-body text-xs text-stone">
              Leave all unchecked if this item is available everywhere.
            </p>
          </Field>
        )}
      </EditorForm>

      {/* ---- Item list ---- */}
      <div className="mt-8 space-y-2">
        {items.map((item, index) => {
          const id = String(item._id);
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
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-body font-semibold text-ink">
                  {item.name}{" "}
                  <span className="font-normal text-stone">· {item.category}</span>
                </p>
                <p className="font-body text-xs text-amber">
                  {item.variants && item.variants.length > 0
                    ? item.variants
                        .map((v) =>
                          v.label ? `${v.label} Rs.${v.price}` : `Rs.${v.price}`,
                        )
                        .join(" · ")
                    : "No price set"}
                </p>
                {item.unavailableAt && item.unavailableAt.length > 0 && (
                  <p className="mt-0.5 font-body text-[11px] text-red-700">
                    Off at: {item.unavailableAt.join(", ")}
                  </p>
                )}
              </div>

              <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                <FlashChip kind={editor.flashes[id]} />
                <AvailabilityToggle
                  on={item.available}
                  busy={busy === "toggle"}
                  onText="Available"
                  offText="Sold Out"
                  onClick={() => editor.toggle(item, "sold out")}
                />
                <EditButton
                  active={active}
                  disabled={editor.saving || Boolean(busy)}
                  onClick={() => editor.startEdit(item)}
                />
                <DeleteButton
                  busy={busy === "delete"}
                  disabled={editor.saving}
                  onClick={() => editor.remove(item)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
