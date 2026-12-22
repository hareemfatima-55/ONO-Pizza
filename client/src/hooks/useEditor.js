import { useEffect, useRef, useState } from "react";
import useAdminSend from "./useAdminSend";
import useFlash from "./useFlash";
import { bringIntoView, wait } from "../lib/motion";
import { useToastStore } from "../store/toastStore";

// The add / edit / delete / on-off behaviour shared by the Menu and Deals pages.
//   toForm(entry)    saved entry  -> what the form shows
//   toPayload(form)  form         -> what the server saves
//   groups           the parts of the form that can be marked "Edited"
export default function useEditor({
  url,
  noun,
  emptyForm,
  toForm,
  toPayload,
  groups,
  setList,
}) {
  const [form, setForm] = useState(emptyForm);
  const [original, setOriginal] = useState(emptyForm);
  const [editing, setEditing] = useState(null); // { id, name }
  const [filledAt, setFilledAt] = useState(0); // goes up on every press of Edit
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState({}); // id -> "toggle" | "delete"
  const [leavingId, setLeavingId] = useState(null);
  const [flashes, flash] = useFlash();
  const formRef = useRef(null);
  const send = useAdminSend();
  const toast = useToastStore((state) => state.showToast);

  const changed = Object.fromEntries(
    Object.entries(groups).map(([key, pick]) => [
      key,
      JSON.stringify(pick(form)) !== JSON.stringify(pick(original)),
    ]),
  );
  const changes = Object.values(changed).filter(Boolean).length;

  // Takes the person to the filled form and lights up what was filled in
  useEffect(() => {
    if (!filledAt) return;
    const node = formRef.current;
    delete node.dataset.filled;
    void node.offsetWidth; // lets the animation start again
    node.dataset.filled = "";
    bringIntoView(node);
    // On a phone, focusing a box would open the keyboard over the form
    const target = window.matchMedia("(pointer: fine)").matches
      ? "[data-first-field]"
      : "h2";
    node.querySelector(target)?.focus({ preventScroll: true });
    const timer = setTimeout(() => delete node.dataset.filled, 2800);
    return () => clearTimeout(timer);
  }, [filledAt]);

  function reset() {
    setForm(emptyForm);
    setOriginal(emptyForm);
    setEditing(null);
    setError("");
    delete formRef.current?.dataset.filled;
  }

  const rowOf = (id) => document.querySelector(`[data-row-id="${id}"]`);

  function startEdit(entry) {
    const id = String(entry._id);
    if (editing?.id !== id) {
      const question = editing
        ? `Discard your unsaved changes to “${editing.name}”?`
        : `Discard what you've typed for the new ${noun}?`;
      if (changes > 0 && !confirm(question)) return;
      const values = toForm(entry);
      setForm(values);
      setOriginal(values);
      setEditing({ id, name: entry.name });
      setError("");
      toast(`“${entry.name}” is filled in and ready to edit`, "edit");
    }
    setFilledAt((n) => n + 1);
  }

  function cancel() {
    const id = editing?.id;
    reset();
    if (id) bringIntoView(rowOf(id), "center");
  }

  async function submit(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    const target = editing;
    const res = await send(
      target ? `${url}/${target.id}` : url,
      target ? "PUT" : "POST",
      toPayload(form),
    );
    setSaving(false);
    if (!res.ok) {
      setError(res.message);
      toast(res.message, "error");
      return;
    }

    const saved = res.data;
    const id = String(saved._id);
    setList((list) =>
      target
        ? list.map((entry) => (String(entry._id) === id ? saved : entry))
        : [...list, saved],
    );
    reset();
    flash(id, target ? "saved" : "added", 3500);
    toast(
      target ? `Saved changes to “${saved.name}”` : `“${saved.name}” added`,
      "success",
    );
    // Back to the row that was just changed
    if (target) setTimeout(() => bringIntoView(rowOf(id), "center"), 60);
  }

  const setBusyFor = (id, what) =>
    setBusy((all) => {
      const next = { ...all, [id]: what };
      if (!what) delete next[id];
      return next;
    });

  async function remove(entry) {
    const id = String(entry._id);
    if (!confirm(`Delete “${entry.name}”? This can't be undone.`)) return;
    setBusyFor(id, "delete");
    const res = await send(`${url}/${id}`, "DELETE");
    if (res.ok) {
      setLeavingId(id);
      await wait(280);
      setList((list) => list.filter((other) => String(other._id) !== id));
      if (editing?.id === id) reset();
      setLeavingId(null);
      toast(`“${entry.name}” deleted`, "success");
    } else {
      toast(res.message, "error");
    }
    setBusyFor(id, null);
  }

  async function toggle(entry, offWord) {
    const id = String(entry._id);
    setBusyFor(id, "toggle");
    const res = await send(`${url}/${id}`, "PUT", { available: !entry.available });
    if (res.ok) {
      setList((list) =>
        list.map((other) => (String(other._id) === id ? res.data : other)),
      );
      flash(id, "updated");
      toast(
        `“${entry.name}” is now ${res.data.available ? "available" : offWord}`,
        "success",
      );
    } else {
      toast(res.message, "error");
    }
    setBusyFor(id, null);
  }

  return {
    form,
    setForm,
    formRef,
    editing,
    changed: editing ? changed : {},
    changes,
    saving,
    error,
    busy,
    leavingId,
    flashes,
    startEdit,
    cancel,
    submit,
    remove,
    toggle,
  };
}
