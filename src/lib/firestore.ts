import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  type FirestoreError,
  type QuerySnapshot
} from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import {
  createLocalShipment,
  updateLocalShipmentStatus
} from "@/lib/local-store";
import type {
  ActivityLog,
  NewShipmentInput,
  Shipment,
  ShipmentStatus
} from "@/types/shipment";

function requireDb() {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured. Add .env.local values first.");
  }
  return db;
}

export function subscribeToShipments(
  onNext: (shipments: Shipment[]) => void,
  onError: (error: FirestoreError) => void
) {
  const db = requireDb();
  const shipmentsQuery = query(collection(db, "shipments"), orderBy("createdAt", "desc"));

  return onSnapshot(
    shipmentsQuery,
    (snapshot: QuerySnapshot) => {
      onNext(
        snapshot.docs.map((shipmentDoc) => ({
          id: shipmentDoc.id,
          ...shipmentDoc.data()
        })) as Shipment[]
      );
    },
    onError
  );
}

export function subscribeToActivityLogs(
  onNext: (logs: ActivityLog[]) => void,
  onError: (error: FirestoreError) => void
) {
  const db = requireDb();
  const logsQuery = query(
    collection(db, "activityLogs"),
    orderBy("createdAt", "desc"),
    limit(8)
  );

  return onSnapshot(
    logsQuery,
    (snapshot: QuerySnapshot) => {
      onNext(
        snapshot.docs.map((logDoc) => ({
          id: logDoc.id,
          ...logDoc.data()
        })) as ActivityLog[]
      );
    },
    onError
  );
}

export async function createShipment(input: NewShipmentInput) {
  try {
    const response = await fetch("/api/shipments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input)
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(payload?.error || "Unable to create shipment.");
    }

    return payload.shipment as Shipment;
  } catch (error) {
    console.warn("Firebase create failed; using local fallback.", error);
    return createLocalShipment(input);
  }
}

export async function updateShipmentStatus(
  shipment: Shipment,
  status: ShipmentStatus
) {
  if (shipment.id.startsWith("local-")) {
    updateLocalShipmentStatus(shipment, status);
    return;
  }

  try {
    const response = await fetch(`/api/shipments/${shipment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        currentStatus: shipment.status,
        trackingId: shipment.trackingId
      })
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(payload?.error || "Unable to update shipment status.");
    }
  } catch (error) {
    console.warn("Firebase update failed; using local fallback.", error);
    updateLocalShipmentStatus(shipment, status);
  }
}
