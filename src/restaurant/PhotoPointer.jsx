import { useEffect, useRef } from "react";
import { Plus } from "lucide-react";

// Keep the native pointer until the lens can follow a real mouse. Touch,
// keyboard, high contrast and reduced motion retain the usual controls.
const photos = ".r-food-piece, .r-gallery-photo, .r-carousel-photo";
const covers = ".r-page-heading-photo, .r-hero, .r-booking";

export default function PhotoPointer({ siteRef, page }) {
  const lensRef = useRef(null);

  useEffect(() => {
    const site = siteRef.current;
    const lens = lensRef.current;
    const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
    let active;
    let frame;
    let point;

    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!active) return;
      active.classList.remove("r-magnify");
      active.style.removeProperty("--pointer-x");
      active.style.removeProperty("--pointer-y");
      lens.classList.remove("is-visible");
      active = null;
    }

    function paint() {
      frame = 0;
      if (!point.target.isConnected) return clear();
      const next = point.target.closest(photos + ", " + covers);
      if (next !== active) clear();
      if (!next) return;
      active = next;
      if (active.matches(photos)) {
        lens.style.transform = "translate3d(" + point.clientX + "px," + point.clientY + "px,0)";
        lens.classList.add("is-visible");
        active.classList.add("r-magnify");
      } else {
        const rect = active.getBoundingClientRect();
        active.style.setProperty("--pointer-x", ((point.clientX - rect.left) / rect.width * 2 - 1).toFixed(3));
        active.style.setProperty("--pointer-y", ((point.clientY - rect.top) / rect.height * 2 - 1).toFixed(3));
      }
    }

    function move(event) {
      if (!enabled.matches || event.pointerType !== "mouse") return;
      point = event;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    site.addEventListener("pointermove", move, { passive: true });
    site.addEventListener("pointerleave", clear);
    site.addEventListener("click", clear);
    window.addEventListener("scroll", clear, { passive: true });
    window.addEventListener("blur", clear);
    enabled.addEventListener("change", clear);
    return () => {
      clear();
      site.removeEventListener("pointermove", move);
      site.removeEventListener("pointerleave", clear);
      site.removeEventListener("click", clear);
      window.removeEventListener("scroll", clear);
      window.removeEventListener("blur", clear);
      enabled.removeEventListener("change", clear);
    };
  }, [siteRef, page]);

  return <div ref={lensRef} className="r-loupe" aria-hidden="true">
    <span><Plus size={25} strokeWidth={1.2} /></span>
  </div>;
}
