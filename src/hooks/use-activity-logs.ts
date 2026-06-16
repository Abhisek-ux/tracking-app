"use client";

import { useEffect, useState } from "react";
import { isFirebaseConfigured } from "@/lib/firebase";
import { subscribeToActivityLogs } from "@/lib/firestore";
import { getLocalActivityLogs } from "@/lib/local-store";
import type { ActivityLog } from "@/types/shipment";

export function useActivityLogs() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | undefined;

    if (!isFirebaseConfigured) {
      setError("Firebase environment variables are missing.");
      setIsLoading(false);
      return;
    }

    async function loadLogsFromApi() {
      try {
        const response = await fetch("/api/activity-logs", { cache: "no-store" });
        const payload = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(payload?.error || "Unable to load activity logs.");
        }

        if (isMounted) {
          setLogs(payload.logs || []);
          setError(null);
          setIsLoading(false);
        }
      } catch (apiError) {
        if (isMounted) {
          setLogs(getLocalActivityLogs());
          setError(
            apiError instanceof Error
              ? `Firebase is unreachable. Showing local activity. ${apiError.message}`
              : "Firebase is unreachable. Showing local activity."
          );
          setIsLoading(false);
        }
      }
    }

    void loadLogsFromApi();

    try {
      unsubscribe = subscribeToActivityLogs(
      (nextLogs) => {
        if (isMounted) {
          setLogs(nextLogs);
          setError(null);
          setIsLoading(false);
        }
      },
      (firestoreError) => {
        if (isMounted) {
          setError(`Realtime log listener unavailable. Using polling fallback. ${firestoreError.message}`);
          setIsLoading(false);
        }
      }
    );
    } catch (subscriptionError) {
      if (isMounted) {
        setError(
          subscriptionError instanceof Error
            ? `Realtime log listener unavailable. Using polling fallback. ${subscriptionError.message}`
            : "Realtime log listener unavailable. Using polling fallback."
        );
      }
    }

    const intervalId = window.setInterval(() => {
      void loadLogsFromApi();
    }, 5000);

    const handleLocalStoreChange = () => {
      setLogs(getLocalActivityLogs());
    };

    window.addEventListener("logitrack:local-store-change", handleLocalStoreChange);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener("logitrack:local-store-change", handleLocalStoreChange);
      unsubscribe?.();
    };
  }, []);

  return { logs, isLoading, error };
}
