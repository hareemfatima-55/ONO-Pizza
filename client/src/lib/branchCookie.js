const COOKIE_NAME = "selected_branch";

export function getBranchCookie() {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function setBranchCookie(slug) {
  // Not httpOnly on purpose — this is just a browsing preference, not
  // sensitive data, and the React app needs to read it.
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(slug)}; path=/; max-age=${60 * 60 * 24 * 30}`;
}

export function clearBranchCookie() {
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
}
