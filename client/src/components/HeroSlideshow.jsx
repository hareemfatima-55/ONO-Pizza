import InfiniteSlider from "./motion/InfiniteSlider";
import { bannerProps } from "../lib/images";

const slides = [
  {
    src: "/images/hero/new-hero-1.png",
    alt: "Wings, Special Platter, Bihari Spin Rolls",
  },
  {
    src: "/images/hero/new-hero-2.png",
    alt: "Mexican Sandwich, ONO's Zinger, ONO's Crown Crust",
  },
  {
    src: "/images/hero/new-hero-3.png",
    alt: "Loaded Fries, Special Wrap, Special Pizza",
  },
  { src: "/images/hero/new-hero-4.png", alt: "Life's better with ONO Pizza" },
];

// Matches the h-40 / sm:h-64 / lg:h-80 classes below
const imageProps = (slide) => bannerProps(slide.src, [160, 256, 320]);

// Starts downloading the first photo before the page has asked for it
export function preloadBanner() {
  const { sizes, srcSet, src } = imageProps(slides[0]);
  const image = new Image();
  image.fetchPriority = "high";
  if (sizes) image.sizes = sizes;
  if (srcSet) image.srcset = srcSet;
  image.src = src;
}

export default function HeroSlideshow() {
  return (
    <div className="py-4">
      <InfiniteSlider gap={24} speed={60} speedOnHover={20} reverse>
        {slides.map((slide, i) => (
          <img
            key={slide.src}
            {...imageProps(slide)}
            // The first two are on screen straight away, so fetch them first
            fetchPriority={i < 2 ? "high" : "low"}
            alt={slide.alt}
            className="h-40 w-auto max-w-none rounded-2xl sm:h-64 lg:h-80"
          />
        ))}
      </InfiniteSlider>
    </div>
  );
}
