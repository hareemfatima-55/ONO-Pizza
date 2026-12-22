import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-3xl font-extrabold text-ink">Page Not Found</h1>
      <Link to="/" className="font-body text-sm text-ono-red underline">
        Back to the menu
      </Link>
    </main>
  );
}
