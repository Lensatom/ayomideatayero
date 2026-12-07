import { useSyncExternalStore } from "react";

/**
 * Whether `query` matches, kept up to date as the window changes. Null on the server and during hydration, when it
 * can't be known yet: render nothing that depends on it until then.
 */
export function useMediaQuery(query: string): boolean | null {
  return useSyncExternalStore(
    (onChange) => {
      const list = matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => matchMedia(query).matches,
    () => null,
  );
}
