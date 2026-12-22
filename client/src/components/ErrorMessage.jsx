export default function ErrorMessage({ message }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-body text-sm text-ink">{message}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="btn-hollow rounded-full bg-ono-red px-6 py-2 font-body text-sm font-semibold text-white"
      >
        Try Again
      </button>
    </main>
  );
}
