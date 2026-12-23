import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigationType, useSearchParams } from "react-router-dom";

export function useEmployeeSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigationType = useNavigationType();
  const urlSearchQuery = searchParams.get("search") || "";

  // A controlled input must update synchronously with each keystroke.
  // Router navigation is a transition and must not control its caret.
  const [searchQuery, setSearchQuery] = useState(urlSearchQuery);
  const [observedLocationKey, setObservedLocationKey] = useState(location.key);

  if (observedLocationKey !== location.key) {
    setObservedLocationKey(location.key);
    // Back/forward navigation should restore the saved search. Our own
    // delayed URL writes must not overwrite newer text still being typed.
    if (navigationType === "POP") {
      setSearchQuery(urlSearchQuery);
    }
  }

  const updateParams = useCallback((key: string, value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const isAllFilter = (key === "status" || key === "unit") && value === "ALL";
        if (value && !isAllFilter) {
          next.set(key, value);
        } else {
          next.delete(key);
        }
        if (key !== "page") {
          next.delete("page");
        }
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  useEffect(() => {
    if (searchQuery === urlSearchQuery) return;
    const timer = setTimeout(() => updateParams("search", searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery, urlSearchQuery, updateParams]);

  const reset = () => {
    setSearchQuery("");
    setSearchParams({}, { replace: true });
  };

  // The URL is committed only after typing pauses; it drives the API query.
  return { searchParams, searchQuery, setSearchQuery, updateParams, reset, debouncedSearch: urlSearchQuery };
}
