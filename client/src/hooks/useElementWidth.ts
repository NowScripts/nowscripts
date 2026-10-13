import { useEffect, useRef, useState } from "react";

/**
 * Reports the rendered width of an element.
 *
 * Google's button renderer only accepts a fixed pixel width, so the width is
 * measured from the real container to keep the surrounding layout responsive.
 * Updates are debounced so a window drag does not re-render the Google button
 * (an iframe) on every frame.
 */
export default function useElementWidth<T extends HTMLElement>(
  fallback: number,
  debounceMs = 120
) {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(fallback);
  const committedRef = useRef(fallback);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const commit = (next: number) => {
      if (next <= 0 || next === committedRef.current) return;
      committedRef.current = next;
      setWidth(next);
    };

    const measure = () => {
      const measured = Math.round(element.getBoundingClientRect().width);
      if (measured <= 0) return;

      // First measurement applies immediately so the button is not undersized
      // during the initial paint.
      if (committedRef.current === fallback) {
        commit(measured);
        return;
      }

      if (timer) clearTimeout(timer);
      timer = setTimeout(() => commit(measured), debounceMs);
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => {
        window.removeEventListener("resize", measure);
        if (timer) clearTimeout(timer);
      };
    }

    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [debounceMs, fallback]);

  return [ref, width] as const;
}
