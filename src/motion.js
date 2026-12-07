// Respect the visitor's OS setting to reduce motion (Windows: Settings > Accessibility >
// Visual effects > Animation effects; macOS: Accessibility > Display > Reduce motion).
export const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Smooth scrolling for everyone else; an instant jump for reduced motion.
export const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");
