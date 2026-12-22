export default function Spinner({ text = "Loading..." }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-6">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-panel-line border-t-ono-red" />
        <p className="font-body text-sm text-stone">{text}</p>
      </div>
    </main>
  );
}
