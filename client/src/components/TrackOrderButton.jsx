import { Link } from "react-router-dom";

function ScooterIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
    >
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export default function TrackOrderButton({ className = "", shortOnMobile = false }) {
  return (
    <span className={`glow inline-block ${className}`}>
      <Link
        to="/track"
        aria-label="Track Order"
        className="group relative flex items-center gap-1.5 rounded-full border-2 border-ono-red bg-panel px-3.5 py-2 font-body text-xs font-bold text-ono-red shadow-sm transition-colors duration-200 hover:bg-ono-red hover:text-white sm:px-4"
      >
        <ScooterIcon />
        <span>
          Track<span className={shortOnMobile ? "hidden sm:inline" : ""}> Order</span>
        </span>
        {/* Pulsing dot to draw the eye */}
        <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
          <span className="absolute h-full w-full animate-ping rounded-full bg-ono-red opacity-70" />
          <span className="relative h-3 w-3 rounded-full border-2 border-white bg-ono-red" />
        </span>
      </Link>
    </span>
  );
}
