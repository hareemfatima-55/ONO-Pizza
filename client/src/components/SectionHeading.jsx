import { motion } from "motion/react";

// A heading with a red underline that sweeps in when it comes into view
export default function SectionHeading({ children }) {
  return (
    <div>
      <h2 className="font-display text-3xl font-extrabold uppercase tracking-wide text-ink">
        {children}
      </h2>
      <motion.span
        aria-hidden="true"
        className="mt-1 block h-1 w-16 origin-left rounded-full bg-ono-red"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
      />
    </div>
  );
}
