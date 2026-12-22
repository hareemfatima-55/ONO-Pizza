import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { useFlyStore } from "../../store/flyStore";
import { imageProps, logo } from "../../lib/images";

const SIZE = 56;

export default function FlyToCart() {
  const flights = useFlyStore((state) => state.flights);
  const land = useFlyStore((state) => state.land);
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return null;

  return createPortal(
    flights.map(({ id, image, from, to }) => (
      <motion.img
        key={id}
        data-flying
        src={image ? imageProps(image).src : logo}
        alt=""
        className="pointer-events-none fixed left-0 top-0 z-[90] rounded-full border-2 border-white object-cover shadow-xl"
        style={{ width: SIZE, height: SIZE }}
        initial={{ x: from.x - SIZE / 2, y: from.y - SIZE / 2, scale: 0.6 }}
        // Sideways at a steady pace, up and over vertically: an arc
        animate={{
          x: to.x - SIZE / 2,
          y: [from.y - SIZE / 2, Math.min(from.y, to.y) - 110, to.y - SIZE / 2],
          scale: [0.6, 1.1, 0.25],
          rotate: 360,
        }}
        transition={{ duration: 0.75, ease: "easeInOut" }}
        onAnimationComplete={() => land(id)}
      />
    )),
    document.body,
  );
}
