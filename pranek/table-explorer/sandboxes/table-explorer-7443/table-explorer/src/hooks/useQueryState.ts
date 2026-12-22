import { useCallback, useEffect, useState } from "react";
import type { QueryState } from "../types";
import { parseQuery, serializeQuery } from "../lib/url";

/** Query state mirrored to the URL (replaceState, back/forward aware). */
export function useQueryState() {
  const [state, setState] = useState<QueryState>(() => parseQuery(window.location.search));

  useEffect(() => {
    const next = serializeQuery(state);
    if (next !== (window.location.search || "?")) window.history.replaceState(null, "", next);
  }, [state]);

  useEffect(() => {
    const onPop = () => setState(parseQuery(window.location.search));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  /** Patch state; anything that changes the result set resets to page 1. */
  const update = useCallback((patch: Partial<QueryState>) => {
    setState((s) => {
      if (patch.ds && patch.ds !== s.ds) return { ...parseQuery(""), ds: patch.ds, size: s.size };
      const resets = "q" in patch || "sort" in patch || "filters" in patch || "group" in patch || "size" in patch;
      return { ...s, ...(resets && !("page" in patch) ? { page: 1 } : {}), ...patch };
    });
  }, []);

  /** Replace the whole state (used when applying a saved view). */
  const replace = useCallback((next: QueryState) => setState(next), []);

  return [state, update, replace] as const;
}
