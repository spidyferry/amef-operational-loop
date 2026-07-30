"use client";
import { useEffect, useRef, useState } from "react";
export function usePublicStatus<T>(url: string, intervalMs = 15000) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState(false);
  const etag = useRef<string>();
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      try {
        const response = await fetch(url, {
          headers: etag.current ? { "If-None-Match": etag.current } : {},
        });
        if (response.status !== 304) {
          if (!response.ok) throw new Error("request failed");
          etag.current = response.headers.get("etag") ?? undefined;
          const next = await response.json();
          if (active) setData(next);
        }
        if (active) setError(false);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) timer = setTimeout(load, intervalMs);
      }
    };
    load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [url, intervalMs]);
  return { data, error };
}
