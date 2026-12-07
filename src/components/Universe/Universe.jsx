import { useEffect, useRef } from "react";
import "./universe.css";
import { sceneMap } from "./sceneMap";
import { NAVIGATE_EVENT, prefersReducedMotion } from "../../motion";
import spaceVoid from "../../assets/backgrounds/void.webp";

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};

// The camera position is a scene index: 0 = first scene ... last = the void. Each scene is
// fully shown when its section reaches the top of the screen (the void at the constellation),
// so a visitor who lands on a section sees that section's background, not a blend of two.
//
// Easing per 60 fps frame: normal scrolling keeps the slow, floaty glide; a long manual
// scroll eases in a faster catch-up; a click navigation ("Begin the journey", a star) heads
// straight for the destination's background and finishes before the page lands.
const GLIDE = 0.035;
const CATCH_UP = 0.14;
const NAVIGATE = 0.07; // ~1 s to settle; the smooth scroll itself takes ~2 s
const WIDTH = 0.35; // crossfade width (scene units^2): an arrived section is ~95% one image
const SECTION_FOR_SCENE = { void: "constellation" };

export default function Universe() {
    const universeRef = useRef(null);
    const darknessRef = useRef(null);
    const dimRef = useRef(null);

    const camera = useRef(0);
    const frame = useRef(null);
    const layers = useRef([]);

    useEffect(() => {
        const reduce = prefersReducedMotion();
        const total = sceneMap.length;
        const last = new Map(); // element -> last written values: skip no-op style writes

        const set = (el, key, value) => {
            let prev = last.get(el);
            if (!prev) last.set(el, (prev = {}));
            if (prev[key] !== value) {
                prev[key] = value;
                el.style[key] = value;
            }
        };

        // Decode every background up front so the first time one fades in during a fast
        // scroll the browser isn't decoding a large image mid-animation.
        [...sceneMap.map((s) => s.bg), spaceVoid].forEach((src) => {
            const img = new Image();
            img.src = src;
            img.decode?.().catch(() => {});
        });

        // Scroll position -> scene index, from where each scene's section sits on the page.
        const sceneAt = (y) => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            let prev = -Infinity;
            const anchors = sceneMap.map((scene) => {
                const el = document.getElementById(SECTION_FOR_SCENE[scene.id] ?? scene.id);
                const top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
                prev = Math.max(prev, Math.min(top, max)); // in order, and reachable
                return prev;
            });
            if (y <= anchors[0]) return 0;
            for (let i = 0; i < total - 1; i++) {
                if (y < anchors[i + 1]) {
                    const span = anchors[i + 1] - anchors[i];
                    return span > 0 ? i + (y - anchors[i]) / span : i + 1;
                }
            }
            return total - 1;
        };

        // A click navigation announces its destination (motion.js navigateTo); the user
        // scrolling, swiping or pressing a key takes over again.
        let navDest = null;
        let navStarted = 0;
        const onNavigate = (e) => {
            navDest = e.detail;
            navStarted = performance.now();
        };
        const cancelNav = () => (navDest = null);
        window.addEventListener(NAVIGATE_EVENT, onNavigate);
        ["wheel", "touchstart", "keydown"].forEach((t) =>
            window.addEventListener(t, cancelNav, { passive: true })
        );

        let prevTime = performance.now();

        const render = (now = performance.now()) => {
            const dt = Math.min((now - prevTime) / (1000 / 60), 4); // frames elapsed, capped
            prevTime = now;

            if (navDest !== null && (Math.abs(window.scrollY - navDest) < 3 || now - navStarted > 4000)) {
                navDest = null; // arrived (or the scroll was interrupted)
            }
            const target = sceneAt(navDest ?? window.scrollY);

            if (reduce) {
                camera.current = target; // backgrounds follow the scroll directly
            } else {
                const gap = Math.abs(target - camera.current);
                const k = navDest !== null
                    ? NAVIGATE
                    : GLIDE + (CATCH_UP - GLIDE) * smoothstep(0.25, 1.2, gap);
                camera.current += (target - camera.current) * (1 - Math.pow(1 - k, dt));
                // end of the glide: snap instead of creeping (and repainting) for seconds
                if (Math.abs(target - camera.current) < 0.01) camera.current = target;
            }
            const cam = camera.current;

            // VOID PROGRESS (approach to the constellation section)
            const constSection = document.getElementById("constellation");
            let voidProgress = 0;
            if (constSection) {
                const top = constSection.getBoundingClientRect().top;
                const start = window.innerHeight * 0.7;
                const end = window.innerHeight * 0.2;
                voidProgress = 1 - clamp01((top - end) / (start - end));
            }

            // SCENE CROSSFADE: only ~3 layers are ever visible; hide the rest entirely so
            // the browser doesn't composite full-screen images at opacity ~0.
            layers.current.forEach((layer, i) => {
                if (!layer) return;
                const dist = cam - i;
                const opacity = Math.exp(-(dist * dist) / WIDTH);
                const visible = opacity > 0.02; // below 2% it can't be seen; don't draw it
                set(layer, "visibility", visible ? "visible" : "hidden");
                if (!visible) return;
                set(layer, "opacity", opacity.toFixed(3));
                set(layer, "transform", `translate3d(0, ${(dist * 3).toFixed(2)}px, 0) scale(1.05)`);
            });

            // VOID LAYER, DIMMING, DARKNESS
            // (A black overlay replaces the old full-screen CSS filter, which forced a repaint
            // of every background layer on every frame.)
            const v = voidProgress.toFixed(3);
            const voidLayer = layers.current.void;
            if (voidLayer) set(voidLayer, "opacity", v);
            if (dimRef.current) set(dimRef.current, "opacity", (voidProgress * 0.25).toFixed(3));
            if (darknessRef.current) set(darknessRef.current, "opacity", v);
            if (universeRef.current) {
                set(universeRef.current, "transform", `scale(${(1 + voidProgress * 0.02).toFixed(4)})`);
            }

            frame.current = requestAnimationFrame(render);
        };

        render();

        return () => {
            cancelAnimationFrame(frame.current);
            window.removeEventListener(NAVIGATE_EVENT, onNavigate);
            ["wheel", "touchstart", "keydown"].forEach((t) =>
                window.removeEventListener(t, cancelNav)
            );
        };
    }, []);

    return (
        <div ref={universeRef} className="universe">

            {sceneMap.map((scene, i) => (
                <div
                    key={scene.id}
                    ref={(el) => (layers.current[i] = el)}
                    className="universe-layer"
                    style={{
                        backgroundImage: `url(${scene.bg})`,
                        zIndex: i
                    }}
                />
            ))}

            {/* VOID BACKGROUND LAYER (imported so the build serves the hashed file; the old
                hard-coded /assets/backgrounds/void.webp path returned 404 in production) */}
            <div
                className="universe-void"
                ref={(el) => (layers.current.void = el)}
                style={{
                    backgroundImage: `url(${spaceVoid})`,
                    zIndex: -1,
                    opacity: 0
                }}
            />

            <div ref={dimRef} className="universe-dim" />

            <div className="universe-vignette" />

            <div
                ref={darknessRef}
                className="universe-darkness"
            />

        </div>
    );
}
