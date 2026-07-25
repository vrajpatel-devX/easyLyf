import { useEffect, useState, useCallback, useRef } from "react";
import { getCache, setCache, subscribe } from "./cache";

export function useCachedFetch<T>(key: string, fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | undefined>(() => getCache<T>(key));
  const [isLoading, setIsLoading] = useState(getCache<T>(key) === undefined);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const revalidate = useCallback(async () => {
    try {
      const fresh = await fetcherRef.current();
      setCache(key, fresh);
    } catch (error) {
      console.error(`useCachedFetch("${key}") failed:`, error);
    } finally {
      setIsLoading(false);
    }
  }, [key]);

  useEffect(() => {
    // Cached data (if any) turant dikhao, phir background revalidate.
    const cached = getCache<T>(key);
    if (cached !== undefined) {
      setData(cached);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    const unsubscribe = subscribe(key, () => setData(getCache<T>(key)));
    revalidate();

    return unsubscribe;
  }, [key, revalidate]);

  const mutate = useCallback((updater: T | ((prev: T | undefined) => T)) => {
    const next = typeof updater === "function" ? (updater as (prev: T | undefined) => T)(getCache<T>(key)) : updater;
    setCache(key, next);
  }, [key]);

  return { data, isLoading, revalidate, mutate };
}
