// Respect the visitor's OS setting to reduce motion (Windows: Settings > Accessibility >
// Visual effects > Animation effects; macOS: Accessibility > Display > Reduce motion).
export const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Smooth scrolling for everyone else; an instant jump for reduced motion.
export const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");

// Scroll a section to the top of the screen ("Begin the journey", constellation stars).
// The background (Universe.jsx) is told the destination first, so it heads straight for
// that section's background and has finished changing by the time the page lands.
export const NAVIGATE_EVENT = "universe:navigate";

export function navigateTo(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const destination = Math.min(
        el.getBoundingClientRect().top + window.scrollY,
        document.documentElement.scrollHeight - window.innerHeight
    );
    window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: destination }));
    el.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}
