import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import MorphingDialog, { morphSpring } from "./motion/MorphingDialog";
import ImageCursor from "./motion/ImageCursor";
import MagneticButton from "./MagneticButton";
import SmartImage from "./SmartImage";
import Reveal from "./motion/Reveal";
import TextMorph from "./motion/TextMorph";
import { useFlyStore } from "../store/flyStore";

export function Price({ price, originalPrice, starting }) {
  return (
    // Always one line; the wording adapts to how wide the card is
    <div className="@container">
      <div className="flex h-7 items-center gap-x-1 whitespace-nowrap @min-[11rem]:gap-x-2">
        {originalPrice > price && (
          <span className="font-body text-xs text-stone line-through">
            Rs. {originalPrice}
          </span>
        )}
        <span className="font-display text-xl font-extrabold text-ono-red">
          Rs. {price}
        </span>
        {starting && (
          <span className="rounded-full font-body text-[10px] font-semibold text-ono-red @min-[7.5rem]:bg-ono-red/10 @min-[7.5rem]:px-1.5 @min-[11rem]:px-2 @min-[11rem]:py-0.5">
            <span className="@min-[11rem]:hidden">from</span>
            <span className="hidden @min-[11rem]:inline">Starting price</span>
          </span>
        )}
      </div>
    </div>
  );
}

// The card shown in the grid, plus the detail dialog it morphs into.
// Used for both menu items and deals.
export default function ProductCard({
  id,
  name,
  description,
  image,
  price,
  originalPrice,
  starting,
  eager, // this card is on screen when the page opens
  wide = false, // deal cards: wider photo, and the description under the name
  needsChoice, // true: "Add to Cart" opens the dialog first
  onQuickAdd,
  onDialogAdd,
  dialogPrice,
  canAdd = true,
  hint,
  children, // the options shown inside the dialog
}) {
  const [open, setOpen] = useState(false);
  // The pop-up is only set up once somebody actually opens this card
  const [dialogUsed, setDialogUsed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const timeout = useRef(null);
  const [closing, setClosing] = useState(false);
  const closingTimeout = useRef(null);
  const flyToCart = useFlyStore((state) => state.flyToCart);

  useEffect(
    () => () => {
      clearTimeout(timeout.current);
      clearTimeout(closingTimeout.current);
    },
    [],
  );

  function openDialog() {
    setDialogUsed(true);
    setOpen(true);
  }

  function closeDialog() {
    setOpen(false);
    setClosing(true);
    clearTimeout(closingTimeout.current);
    closingTimeout.current = setTimeout(() => setClosing(false), 700);
  }

  function flashAdded() {
    setJustAdded(true);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setJustAdded(false), 1200);
  }

  function handleCardButton(e) {
    e.stopPropagation(); // don't also open the dialog through the card
    if (needsChoice) {
      openDialog();
    } else {
      onQuickAdd();
      flyToCart(e.currentTarget, image);
      flashAdded();
    }
  }

  function handleDialogAdd(e) {
    onDialogAdd();
    flyToCart(e.currentTarget, image);
    closeDialog();
    flashAdded();
  }

  const titleId = `title-${id}`;

  return (
    <>
      {/* A card that is shrinking back stays above its neighbours */}
      <div className={`glow h-full [--glow-radius:16px] ${closing ? "z-30" : ""}`}>
        <motion.article
          layoutId={`card-${id}`}
          layoutDependency={open}
          transition={morphSpring}
          onClick={openDialog}
          style={{ borderRadius: 16 }}
          className="group flex h-full cursor-pointer flex-col overflow-hidden border border-panel-line bg-panel shadow-[0_2px_4px_rgba(60,30,10,0.08),0_10px_26px_rgba(60,30,10,0.12)]"
        >
          <ImageCursor>
            <motion.div
              layoutId={`image-${id}`}
              layoutDependency={open}
              transition={morphSpring}
              className={`w-full overflow-hidden ${
                wide ? "aspect-[15/8]" : "aspect-[4/3]"
              }`}
            >
              {/* The photo grows into focus when it scrolls into view */}
              <Reveal effect="photo">
                <SmartImage src={image} alt={name} eager={eager} />
              </Reveal>
            </motion.div>
          </ImageCursor>

          <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
            {/* A fixed height, so every card in the menu is the same size */}
            <div className={wide ? "h-[52px] overflow-hidden" : "h-10 overflow-hidden"}>
              <h3 className="font-body text-sm font-semibold leading-5 text-ink sm:text-[15px]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openDialog();
                  }}
                  aria-label={`View details of ${name}`}
                  title={name}
                  className={`text-left ${wide ? "line-clamp-1" : "line-clamp-2"}`}
                >
                  {name}
                </button>
              </h3>
              {wide && (
                <p className="line-clamp-2 font-body text-xs leading-4 text-stone">
                  {description}
                </p>
              )}
            </div>
            <div className="mt-auto space-y-2">
              <Price price={price} originalPrice={originalPrice} starting={starting} />
              <MagneticButton
                onClick={handleCardButton}
                aria-label={`Add ${name} to cart`}
                wrapperClassName="block"
                className={`btn-hollow w-full rounded-full px-3 py-2.5 font-body text-xs font-bold text-white shadow-md sm:text-sm ${
                  justAdded ? "bg-green-600 [--btn-color:#15803d]" : "bg-ono-red"
                }`}
              >
                <TextMorph>{justAdded ? "Added ✓" : "+ Add to Cart"}</TextMorph>
              </MagneticButton>
            </div>
          </div>
        </motion.article>
      </div>

      {dialogUsed && (
        <MorphingDialog
          open={open}
          onClose={closeDialog}
          layoutId={`card-${id}`}
          labelledBy={titleId}
        >
          <motion.div layoutScroll className="flex-1 overflow-y-auto">
            <motion.div
              layoutId={`image-${id}`}
              transition={morphSpring}
              className="aspect-[4/3] max-h-[40vh] w-full overflow-hidden"
            >
              <SmartImage src={image} alt={name} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.1 }}
              layout="position"
              className="space-y-4 p-5"
            >
              <div className="space-y-2">
                <h2
                  id={titleId}
                  className="font-display text-2xl font-extrabold text-ink"
                >
                  {name}
                </h2>
                {description && (
                  <p className="font-body text-sm text-stone">{description}</p>
                )}
                <Price
                  price={dialogPrice ?? price}
                  originalPrice={originalPrice}
                  starting={starting && dialogPrice === undefined}
                />
              </div>
              {children}
            </motion.div>
          </motion.div>
          <div className="shrink-0 border-t border-panel-line p-4">
            {!canAdd && hint && (
              <p className="mb-2 text-center font-body text-xs text-stone">{hint}</p>
            )}
            <MagneticButton
              onClick={handleDialogAdd}
              disabled={!canAdd}
              wrapperClassName="block"
              className="btn-hollow w-full rounded-full bg-ono-red py-3 font-body text-sm font-bold text-white disabled:opacity-40"
            >
              Add to Cart
            </MagneticButton>
          </div>
        </MorphingDialog>
      )}
    </>
  );
}
