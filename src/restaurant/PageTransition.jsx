import { useLayoutEffect, useRef, useState } from "react";
import "./passage.css";

// Navigation already updates history, focus and metadata. This decoration
// follows that change without delaying the route or intercepting links.
export default function PageTransition({ destination }) {
  const previous = useRef(destination);
  const [active, setActive] = useState(null);

  useLayoutEffect(() => {
    if (previous.current === destination) return;
    previous.current = destination;
    setActive(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? null : destination);
  }, [destination]);

  if (!active) return null;
  return <div key={active} className="r-passage" aria-hidden="true"
    onAnimationEnd={event => {
      if (event.currentTarget === event.target) setActive(null);
    }}>
    <div className="r-passage-seal">
      <svg viewBox="0 0 512 512" focusable="false">
        <circle cx="256" cy="194" r="88" fill="#ffedc5" />
        <path d="M101 278c49 20 95 10 133-28 8-8 14-16 22-26 8 10 14 18 22 26 38 38 84 48 133 28-25 48-67 83-116 80-16-1-29-6-39-15-10 9-23 14-39 15-49 3-91-32-116-80Z" fill="currentColor" />
        <path d="M105 335c88 45 214 45 302 0" fill="none" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
      </svg>
    </div>
    <div className="r-passage-logo" />
  </div>;
}
