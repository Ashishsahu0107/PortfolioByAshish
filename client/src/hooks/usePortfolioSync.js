import { useEffect, useRef } from "react";

/**
 * Custom hook to subscribe a component to real-time portfolio updates.
 * Whenever an admin adds, edits, or deletes content anywhere (same window or another tab),
 * or when the user focuses back on the portfolio, `onSync` is called to fetch fresh data.
 *
 * @param {Function} onSync - The callback function to re-fetch live data from the API
 * @param {string} [endpointFilter] - Optional endpoint prefix or keyword to filter events
 */
export function usePortfolioSync(onSync, endpointFilter) {
  const syncRef = useRef(onSync);
  const lastSyncedAtRef = useRef(Date.now());

  useEffect(() => {
    syncRef.current = onSync;
  }, [onSync]);

  useEffect(() => {
    let debounceTimer = null;

    const triggerSync = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (typeof syncRef.current === "function") {
          lastSyncedAtRef.current = Date.now();
          syncRef.current();
        }
      }, 50);
    };

    // 1. Same-window CustomEvent listener
    const handlePortfolioUpdated = (e) => {
      if (endpointFilter && e.detail?.endpoint) {
        if (!e.detail.endpoint.includes(endpointFilter)) {
          return;
        }
      }
      triggerSync();
    };
    window.addEventListener("portfolio_updated", handlePortfolioUpdated);

    // 2. Cross-tab BroadcastChannel + storage event listeners
    let channel = null;
    const handleBroadcast = (e) => {
      if (endpointFilter && e.data?.endpoint) {
        if (!e.data.endpoint.includes(endpointFilter)) {
          return;
        }
      }
      triggerSync();
    };
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel("portfolio_realtime_sync");
        channel.addEventListener("message", handleBroadcast);
      } catch {}
    }

    const handleStorage = (e) => {
      if (e.key === "portfolio_sync_timestamp") {
        triggerSync();
      }
    };
    window.addEventListener("storage", handleStorage);

    // 3. Only re-sync on tab visibility if another tab recorded a newer mutation
    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      try {
        const latestTs = Number(
          localStorage.getItem("portfolio_sync_timestamp") || 0,
        );
        if (latestTs > lastSyncedAtRef.current) {
          triggerSync();
        }
      } catch {}
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("portfolio_updated", handlePortfolioUpdated);
      if (channel) {
        channel.removeEventListener("message", handleBroadcast);
        channel.close();
      }
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [endpointFilter]);
}
