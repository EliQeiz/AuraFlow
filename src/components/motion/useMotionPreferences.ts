import { useEffect, useState } from "react";
import { motionDesigns } from "../../data/motionDesigns";

const savedKey = "auraflow.motion.saved.v1";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  return reduced;
}

export function useSavedDesigns() {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(savedKey) || "[]");
      return Array.isArray(value)
        ? [
            ...new Set(
              value.filter(
                (slug): slug is string =>
                  typeof slug === "string" &&
                  motionDesigns.some((design) => design.slug === slug),
              ),
            ),
          ]
        : [];
    } catch {
      return [];
    }
  });
  const toggle = (slug: string) => {
    const next = saved.includes(slug)
      ? saved.filter((item) => item !== slug)
      : [...saved, slug];
    setSaved(next);
    try {
      localStorage.setItem(savedKey, JSON.stringify(next));
    } catch {
      // Session-only favourites remain usable.
    }
  };
  return { saved, toggle };
}
