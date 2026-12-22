import manifest from "../generated/image-manifest.json";

// Cloudinary can resize and re-compress on the fly. Only untouched upload
// URLs (".../image/upload/v123/...") are changed.
const cloudinaryUpload =
  /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;

// Returns the <img> attributes for the lightest version of a photo
export function imageProps(src) {
  const local = manifest[src];
  if (local) {
    return {
      src: local.small,
      srcSet: `${local.small} 1x, ${local.large} 2x`,
      width: local.width,
      height: local.height,
    };
  }

  const match = src?.match(cloudinaryUpload);
  if (match) {
    const sized = (width) => `${match[1]}f_auto,q_auto,c_limit,w_${width}/${match[2]}`;
    return { src: sized(600), srcSet: `${sized(600)} 1x, ${sized(1200)} 2x` };
  }

  return { src };
}

// For wide photos shown at a fixed height: lets the browser pick the copy that
// matches the screen. Heights are in CSS pixels: phone, tablet, desktop.
export function bannerProps(src, [phone, tablet, desktop]) {
  const local = manifest[src];
  if (!local?.largeWidth) return imageProps(src);

  const ratio = local.width / local.height;
  const px = (height) => `${Math.round(height * ratio)}px`;
  return {
    // "sizes" must come first so the browser knows it before choosing
    sizes: `(min-width: 1024px) ${px(desktop)}, (min-width: 640px) ${px(tablet)}, ${px(phone)}`,
    srcSet: `${local.small} ${local.width}w, ${local.large} ${local.largeWidth}w`,
    src: local.small,
    width: local.width,
    height: local.height,
  };
}

export const logo = imageProps("/images/ono-logo.png").src;
