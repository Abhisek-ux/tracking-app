"use client";

import { useEffect, useMemo, useState } from "react";
import { isFirebaseConfigured } from "@/lib/firebase";
import { subscribeToShipments } from "@/lib/firestore";
import { getLocalShipments } from "@/lib/local-store";
import type { Shipment, ShipmentStatus } from "@/types/shipment";

type ShipmentFilter = ShipmentStatus | "All";

export function useShipments(
  statusFilter: ShipmentFilter,
  searchTerm: string,
  enabled = true
) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [isLoading, setIsLoading] = useState(isFirebaseConfigured && enabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | undefined;

    if (!enabled) {
      setShipments([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    if (!isFirebaseConfigured) {
      setError("Firebase environment variables are missing.");
      setIsLoading(false);
      return;
    }

    async function loadShipmentsFromApi(showLoading = false) {
      if (showLoading) {
        setIsLoading(true);
      }

      try {
        const response = await fetch("/api/shipments", { cache: "no-store" });
        const payload = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(payload?.error || "Unable to load shipments.");
        }

        if (isMounted) {
          setShipments(payload.shipments || []);
          setError(null);
          setIsLoading(false);
        }
      } catch (apiError) {
        if (isMounted) {
          setShipments(getLocalShipments());
          setError(
            apiError instanceof Error
              ? `Firebase is unreachable. Showing locally saved shipments. ${apiError.message}`
              : "Firebase is unreachable. Showing locally saved shipments."
          );
          setIsLoading(false);
        }
      }
    }

    setIsLoading(true);
    void loadShipmentsFromApi();

    try {
      unsubscribe = subscribeToShipments(
      (nextShipments) => {
        if (isMounted) {
          setShipments(nextShipments);
          setError(null);
          setIsLoading(false);
        }
      },
      (firestoreError) => {
        if (isMounted) {
          setError(`Realtime listener unavailable. Using polling fallback. ${firestoreError.message}`);
          setIsLoading(false);
        }
      }
    );
    } catch (subscriptionError) {
      if (isMounted) {
        setError(
          subscriptionError instanceof Error
            ? `Realtime listener unavailable. Using polling fallback. ${subscriptionError.message}`
            : "Realtime listener unavailable. Using polling fallback."
        );
      }
    }

    const intervalId = window.setInterval(() => {
      void loadShipmentsFromApi();
    }, 5000);

    const handleLocalStoreChange = () => {
      setShipments(getLocalShipments());
    };

    window.addEventListener("logitrack:local-store-change", handleLocalStoreChange);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener("logitrack:local-store-change", handleLocalStoreChange);
      unsubscribe?.();
    };
  }, [enabled]);

  const filteredShipments = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return shipments.filter((shipment) => {
      const matchesStatus =
        statusFilter === "All" || shipment.status === statusFilter;
      const matchesSearch =
        !normalizedSearch ||
        shipment.trackingId.toLowerCase().includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [shipments, searchTerm, statusFilter]);

  return {
    shipments,
    filteredShipments,
    isLoading,
    error
  };
}
