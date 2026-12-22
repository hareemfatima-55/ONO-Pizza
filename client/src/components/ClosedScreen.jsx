import { formatTime } from "../lib/branchHours";
import { logo } from "../lib/images";

export default function ClosedScreen({ branchName, openTime, closeTime }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-6 py-16 text-center">
      <img
        src={logo}
        alt="ONO Pizza logo"
        width={72}
        height={72}
        className="h-18 w-18 rounded-full object-cover opacity-70"
      />
      <h1 className="mt-6 font-display text-3xl font-extrabold uppercase text-ink">
        We&rsquo;re Closed Right Now
      </h1>
      <p className="mt-2 max-w-sm font-body text-sm text-stone">
        {branchName} is open daily from{" "}
        <span className="text-amber">{formatTime(openTime)}</span> to{" "}
        <span className="text-amber">{formatTime(closeTime)}</span>. Come back during
        those hours to order.
      </p>
    </main>
  );
}
