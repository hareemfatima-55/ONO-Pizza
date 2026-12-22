const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function bringIntoView(node, block = "start") {
  node?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block });
}

export const wait = (ms) => new Promise((done) => setTimeout(done, calm() ? 0 : ms));
