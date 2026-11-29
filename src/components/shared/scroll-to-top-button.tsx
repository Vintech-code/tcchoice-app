import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

interface ScrollToTopButtonProps {
  threshold?: number;
  className?: string;
}

function ScrollToTopButton({
  threshold = 24,
  className,
}: ScrollToTopButtonProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      setVisible(scrollTop > threshold);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, [threshold]);

  const scrollToTop = () => {
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const button = (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      title="Back to top"
      className={cn(
        "fixed bottom-5 right-5 z-50 inline-flex size-11 items-center justify-center rounded-full border border-white/70 bg-card/55 text-primary-ink ring-1 ring-primary/15 shadow-[0_8px_24px_-6px_rgba(32,52,15,0.22),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md backdrop-saturate-150 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/85 hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 sm:bottom-6 sm:right-6",
        visible
          ? "visible translate-y-0 opacity-100"
          : "pointer-events-none invisible translate-y-2 opacity-0",
        className,
      )}
    >
      <ArrowUp aria-hidden="true" className="size-5" />
    </button>
  );

  if (typeof document === "undefined") {
    return button;
  }

  return createPortal(button, document.body);
}

export { ScrollToTopButton };
