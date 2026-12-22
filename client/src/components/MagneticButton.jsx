import Magnetic from "./motion/Magnetic";

// A button (or link) with a two-layer magnetic effect: the button moves
// towards the pointer, and its label moves a little further.
export default function MagneticButton({
  as: Tag = "button",
  actionArea = "self",
  range = 100,
  wrapperClassName = "inline-block",
  labelClassName = "inline-block",
  children,
  ...props
}) {
  const buttonProps = Tag === "button" ? { type: "button", ...props } : props;

  return (
    <Magnetic
      intensity={0.2}
      range={range}
      actionArea={actionArea}
      className={wrapperClassName}
    >
      <Tag {...buttonProps}>
        <Magnetic
          intensity={0.1}
          range={range}
          actionArea={actionArea}
          className={labelClassName}
        >
          {children}
        </Magnetic>
      </Tag>
    </Magnetic>
  );
}
