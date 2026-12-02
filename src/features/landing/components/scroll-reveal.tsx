import { animate } from "framer-motion/dom/mini";
import { useEffect, useRef, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  duration: number;
  fade?: false;
  variant: "hero" | "guidance" | "journey" | "riasec" | "faq" | "scale" | "footer";
}

function ScrollReveal({ children, className, duration, variant }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = Array.from(node.querySelectorAll<HTMLElement>("[data-motion]"));
    const animations = new Map<HTMLElement, ReturnType<typeof animate>>();

    const reset = (target: HTMLElement) => {
      target.style.removeProperty("transform");
      target.style.removeProperty("opacity");
    };

    const finish = (target: HTMLElement) => {
      animations.get(target)?.stop();
      animations.delete(target);
      reset(target);
    };

    const observer = new IntersectionObserver((entries) => {
      if (preference.matches) return;

      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target as HTMLElement;
        observer.unobserve(target);
        if (target.matches(":focus-within")) continue;
        const style = getComputedStyle(target);
        const from = style.getPropertyValue("--landing-enter").trim();
        if (!from) continue;
        const delay = Number.parseFloat(style.getPropertyValue("--landing-delay")) || 0;
        const opacity = Number.parseFloat(style.getPropertyValue("--landing-opacity"));
        const keyframes = Number.isFinite(opacity)
          ? { transform: [from, "none"], opacity: [opacity, 1] }
          : { transform: [from, "none"] };
        animations.set(target, animate(target, keyframes, {
          duration: duration / 1000,
          delay: delay / 1000,
          ease: [0.2, 0.75, 0.25, 1],
          onComplete: () => {
            animations.delete(target);
            reset(target);
          },
        }));
        node.dataset.revealPlayed = "true";
      }
    }, { rootMargin: "0px 0px -12px 0px" });

    if (!preference.matches) targets.forEach((target) => observer.observe(target));
    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement)) return;
      for (const target of targets) {
        if (!target.contains(event.target)) continue;
        observer.unobserve(target);
        finish(target);
      }
    };
    node.addEventListener("focusin", onFocus);
    const onPreferenceChange = () => {
      if (preference.matches) {
        observer.disconnect();
        animations.forEach((_, target) => finish(target));
      }
    };
    preference.addEventListener("change", onPreferenceChange);
    return () => {
      observer.disconnect();
      node.removeEventListener("focusin", onFocus);
      preference.removeEventListener("change", onPreferenceChange);
      animations.forEach((_, target) => finish(target));
    };
  }, [duration]);

  return (
    <div ref={ref} className={className} data-landing-reveal={variant} data-reveal-duration={duration} data-reveal-fade="false">
      {children}
    </div>
  );
}

export { ScrollReveal };
