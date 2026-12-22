import { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import MagneticButton from "./MagneticButton";
import AnimatedNumber from "./AnimatedNumber";
import { useNavigate } from "react-router-dom";
import { useCartStore, cartTotal, cartItemCount } from "../store/cartStore";

function CartDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const total = cartTotal(items);

  function goToCheckout() {
    onClose();
    navigate("/checkout");
  }

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer pinned fixed top-to-bottom */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-sm transform flex-col bg-panel transition-transform duration-300 ${
          open ? "translate-x-0 shadow-2xl" : "translate-x-full"
        }`}
        inert={!open} // closed: nothing inside can be focused or read out
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-panel-line p-4">
          <h2 className="font-display text-xl font-extrabold text-ink">Your Order</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="font-body text-2xl leading-none text-stone hover:text-ink"
          >
            &times;
          </button>
        </div>

        {/* Items list container */}
        <div className="relative flex flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden p-4">
          {items.length === 0 && (
            <p className="font-body text-sm text-stone">
              Your cart is empty — add something tasty from the menu.
            </p>
          )}

          <AnimatePresence initial={false} mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 120 }}
                transition={{ type: "spring", stiffness: 320, damping: 30 }}
                className="flex items-center gap-3 rounded-xl border border-panel-line p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-body text-sm font-semibold text-ink">
                    {item.name}
                  </p>
                  {item.selectedOptions?.length > 0 && (
                    <p className="truncate font-body text-xs text-stone">
                      {item.selectedOptions.join(" • ")}
                    </p>
                  )}
                  <p className="font-body text-xs text-amber">Rs. {item.price} each</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="flex h-6 w-6 items-center justify-center rounded-full border border-panel-line text-ink hover:border-ono-red"
                  >
                    −
                  </button>
                  <motion.span
                    key={item.quantity}
                    initial={{ scale: 1.6 }}
                    animate={{ scale: 1 }}
                    className="w-4 text-center font-body text-sm text-ink"
                  >
                    {item.quantity}
                  </motion.span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="flex h-6 w-6 items-center justify-center rounded-full border border-panel-line text-ink hover:border-ono-red"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name} from cart`}
                  className="font-body text-xs text-stone hover:text-ono-red"
                >
                  Remove
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Pinned Bottom Footer */}
        <div className="shrink-0 border-t border-panel-line bg-panel p-4">
          <div className="mb-3 flex items-center justify-between font-body text-ink">
            <span className="font-semibold">Total</span>
            <span className="font-display text-xl font-extrabold text-amber">
              Rs. <AnimatedNumber value={total} />
            </span>
          </div>
          <MagneticButton
            wrapperClassName="block"
            onClick={goToCheckout}
            disabled={items.length === 0}
            className="btn-hollow w-full rounded-full bg-ono-red py-3 font-body text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Checkout
          </MagneticButton>
        </div>
      </aside>
    </>
  );
}

export default function CartWidget() {
  const [open, setOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const count = cartItemCount(items);

  return (
    <>
      <span className="glow inline-block shrink-0">
        <MagneticButton
          actionArea="global"
          range={80}
          labelClassName="flex items-center gap-2"
          onClick={() => setOpen(true)}
          aria-label="Open cart"
          data-cart-target
          className="btn-hollow relative flex items-center gap-2 rounded-full bg-ono-red px-4 py-2 font-body text-xs font-bold text-white shadow-md"
        >
          {/* Wiggles each time the number of items changes */}
          <motion.span
            key={`label-${count}`}
            animate={count > 0 ? { rotate: [0, -14, 12, -6, 0] } : {}}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="inline-block"
          >
            Cart
          </motion.span>
          {count > 0 && (
            <motion.span
              key={count}
              initial={{ scale: 0.3 }}
              animate={{ scale: [0.3, 1.5, 1] }}
              transition={{ duration: 0.45, delay: 0.6 }}
              className="btn-badge flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-extrabold text-ono-red shadow-sm"
            >
              {count}
            </motion.span>
          )}
        </MagneticButton>
      </span>

      {createPortal(
        <CartDrawer open={open} onClose={() => setOpen(false)} />,
        document.body,
      )}
    </>
  );
}
