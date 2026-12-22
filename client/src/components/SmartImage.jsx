import { useState } from "react";
import { imageProps, logo } from "../lib/images";

// Loads a light version of the photo, falls back to the original, and shows
// the logo as a placeholder when there is no photo at all
// eager: for photos visible as soon as the page opens
export default function SmartImage({ src, alt, eager = false }) {
  const [failure, setFailure] = useState({ src: null, count: 0 });
  const failures = failure.src === src ? failure.count : 0;
  const light = imageProps(src);
  const hasLightVersion = light.src !== src;

  if (!src || failures > (hasLightVersion ? 1 : 0)) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-page">
        <img
          src={logo}
          alt=""
          width={96}
          height={96}
          className="h-1/2 max-h-24 w-auto rounded-full opacity-30"
        />
      </div>
    );
  }

  return (
    <img
      {...(failures ? { src } : light)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      onError={() => setFailure({ src, count: failures + 1 })}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}
