import { useState } from "react";
import { logo } from "../lib/images";

function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function BranchGate({ branches, onChoose }) {
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState("");

  function useMyLocation() {
    if (!navigator.geolocation) {
      setLocateError("Your browser doesn't support location detection.");
      return;
    }
    setLocating(true);
    setLocateError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        let nearest = branches[0];
        let nearestDist = distanceKm(latitude, longitude, nearest.lat, nearest.lng);
        for (const branch of branches) {
          const d = distanceKm(latitude, longitude, branch.lat, branch.lng);
          if (d < nearestDist) {
            nearest = branch;
            nearestDist = d;
          }
        }
        setLocating(false);
        onChoose(nearest.slug);
      },
      () => {
        setLocating(false);
        setLocateError("Couldn't get your location — please pick a branch below.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-6 py-16">
      <img
        src={logo}
        alt="ONO Pizza logo"
        width={72}
        height={72}
        className="h-18 w-18 rounded-full object-cover"
      />
      <h1 className="mt-6 font-display text-3xl font-extrabold uppercase text-ink">
        Choose Your Branch
      </h1>
      <p className="mt-2 max-w-sm text-center font-body text-sm text-stone">
        Menu and availability can vary slightly by location — let&rsquo;s get you the
        right one.
      </p>

      <button
        onClick={useMyLocation}
        disabled={locating}
        className="btn-hollow mt-8 rounded-full bg-ono-red px-6 py-3 font-body text-sm font-semibold text-white transition-colors disabled:opacity-50"
      >
        {locating ? "Locating..." : "📍 Use my current location"}
      </button>
      {locateError && <p className="mt-2 font-body text-xs text-amber">{locateError}</p>}

      <div className="mt-8 w-full max-w-sm space-y-3">
        <p className="text-center font-body text-xs uppercase tracking-wide text-stone">
          or pick manually
        </p>
        {branches.map((branch) => (
          <button
            key={branch.slug}
            onClick={() => onChoose(branch.slug)}
            className="block w-full rounded-xl border border-panel-line bg-panel p-4 text-left transition-colors hover:border-ono-red"
          >
            <p className="font-body font-semibold text-ink">{branch.name}</p>
            <p className="font-body text-xs text-stone">{branch.address}</p>
          </button>
        ))}
      </div>
    </main>
  );
}
