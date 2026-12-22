import { useState } from "react";
import { Spin } from "./admin/ui";

export default function ImageUploadField({ value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploaded, setUploaded] = useState("");

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);

    // This is Cloudinary's "unsigned upload" pattern — the browser
    // uploads directly to Cloudinary, no server code or API secret
    // involved. It's safe because the upload preset (configured in
    // your Cloudinary dashboard) restricts what an unsigned upload is
    // allowed to do, rather than relying on a hidden secret.
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !preset) {
      setError("Image upload isn't configured yet.");
      setUploading(false);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", preset);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData },
      );
      const data = await res.json();
      if (data.secure_url) {
        onChange(data.secure_url);
        setUploaded(data.secure_url);
      } else {
        setError("Upload failed — please try again.");
      }
    } catch {
      setError("Upload failed — check your connection and try again.");
    }

    setUploading(false);
    e.target.value = ""; // so the same photo can be chosen again
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        {value && (
          <img
            key={value}
            src={value}
            alt="Preview"
            width="56"
            height="56"
            className="pop-in h-14 w-14 flex-shrink-0 rounded-lg object-cover"
          />
        )}
        <label
          data-empty={value ? undefined : ""}
          className="admin-input flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-panel-line bg-page px-3 py-2 font-body text-sm text-ink focus-within:border-ono-red hover:border-ono-red hover:bg-red-50"
        >
          {uploading && <Spin />}
          {uploading ? "Uploading..." : value ? "Change Photo" : "Upload Photo"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>
      <p aria-live="polite" className="font-body text-xs">
        {error && <span className="shake mt-1 block text-red-700">{error}</span>}
        {!error && uploaded && uploaded === value && (
          <span className="pop-in mt-1 inline-block font-semibold text-green-800">
            ✓ Photo uploaded
          </span>
        )}
      </p>
    </div>
  );
}
