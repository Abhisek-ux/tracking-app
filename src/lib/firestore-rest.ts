import type { ActivityLog, Shipment, ShipmentStatus } from "@/types/shipment";

const FIRESTORE_BASE_URL = "https://firestore.googleapis.com/v1";

type FirestoreValue =
  | { stringValue: string }
  | { doubleValue: number }
  | { integerValue: string }
  | { timestampValue: string };

type FirestoreDocument = {
  name: string;
  fields?: Record<string, FirestoreValue>;
  createTime?: string;
  updateTime?: string;
};

function getRestConfig() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  if (!projectId || !apiKey) {
    throw new Error("Firebase REST config is missing.");
  }

  return { projectId, apiKey };
}

function collectionUrl(collectionName: string) {
  const { projectId, apiKey } = getRestConfig();
  return `${FIRESTORE_BASE_URL}/projects/${projectId}/databases/(default)/documents/${collectionName}?key=${apiKey}`;
}

function documentUrl(collectionName: string, documentId: string) {
  const { projectId, apiKey } = getRestConfig();
  return `${FIRESTORE_BASE_URL}/projects/${projectId}/databases/(default)/documents/${collectionName}/${documentId}?key=${apiKey}`;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers
      },
      cache: "no-store"
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        payload?.error?.message ||
        `Firestore REST request failed with status ${response.status}`;
      throw new Error(message);
    }

    return payload as T;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Firestore request timed out. Check network access and Firebase rules.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function stringValue(fields: Record<string, FirestoreValue> | undefined, key: string) {
  const value = fields?.[key];
  return value && "stringValue" in value ? value.stringValue : "";
}

function numberValue(fields: Record<string, FirestoreValue> | undefined, key: string) {
  const value = fields?.[key];
  if (!value) {
    return 0;
  }
  if ("doubleValue" in value) {
    return Number(value.doubleValue);
  }
  if ("integerValue" in value) {
    return Number(value.integerValue);
  }
  return 0;
}

function timestampValue(fields: Record<string, FirestoreValue> | undefined, key: string) {
  const value = fields?.[key];
  if (!value || !("timestampValue" in value)) {
    return undefined;
  }

  return value.timestampValue;
}

function documentId(name: string) {
  return name.split("/").pop() || name;
}

function shipmentFields(shipment: Omit<Shipment, "id" | "createdAt" | "updatedAt">) {
  const now = new Date().toISOString();

  return {
    trackingId: { stringValue: shipment.trackingId },
    senderName: { stringValue: shipment.senderName },
    receiverAddress: { stringValue: shipment.receiverAddress },
    weightKg: { doubleValue: shipment.weightKg },
    estimatedDeliveryDate: { stringValue: shipment.estimatedDeliveryDate },
    status: { stringValue: shipment.status },
    updatedBy: { stringValue: shipment.updatedBy || "Dispatcher A" },
    createdAt: { timestampValue: now },
    updatedAt: { timestampValue: now }
  };
}

function logFields(log: Omit<ActivityLog, "id" | "createdAt">) {
  return {
    shipmentId: { stringValue: log.shipmentId },
    trackingId: { stringValue: log.trackingId },
    message: { stringValue: log.message },
    actor: { stringValue: log.actor },
    createdAt: { timestampValue: new Date().toISOString() }
  };
}

export function fromRestShipment(document: FirestoreDocument): Shipment {
  const fields = document.fields;

  return {
    id: documentId(document.name),
    trackingId: stringValue(fields, "trackingId"),
    senderName: stringValue(fields, "senderName"),
    receiverAddress: stringValue(fields, "receiverAddress"),
    weightKg: numberValue(fields, "weightKg"),
    estimatedDeliveryDate: stringValue(fields, "estimatedDeliveryDate"),
    status: stringValue(fields, "status") as ShipmentStatus,
    updatedBy: stringValue(fields, "updatedBy"),
    createdAt: timestampValue(fields, "createdAt") as Shipment["createdAt"],
    updatedAt: timestampValue(fields, "updatedAt") as Shipment["updatedAt"]
  };
}

export function fromRestActivityLog(document: FirestoreDocument): ActivityLog {
  const fields = document.fields;

  return {
    id: documentId(document.name),
    shipmentId: stringValue(fields, "shipmentId"),
    trackingId: stringValue(fields, "trackingId"),
    message: stringValue(fields, "message"),
    actor: stringValue(fields, "actor"),
    createdAt: timestampValue(fields, "createdAt") as ActivityLog["createdAt"]
  };
}

export async function listShipmentsRest() {
  const payload = await requestJson<{ documents?: FirestoreDocument[] }>(
    `${collectionUrl("shipments")}&orderBy=createdAt%20desc`
  );

  return (payload.documents || []).map(fromRestShipment);
}

export async function listActivityLogsRest() {
  const payload = await requestJson<{ documents?: FirestoreDocument[] }>(
    `${collectionUrl("activityLogs")}&orderBy=createdAt%20desc&pageSize=8`
  );

  return (payload.documents || []).map(fromRestActivityLog);
}

export async function createShipmentRest(shipment: Omit<Shipment, "id">) {
  const shipmentUrl = collectionUrl("shipments");
  const createPayload = await requestJson<FirestoreDocument>(shipmentUrl, {
    method: "POST",
    body: JSON.stringify({ fields: shipmentFields(shipment) })
  });

  const shipmentId = documentId(createPayload.name);
  await requestJson<FirestoreDocument>(collectionUrl("activityLogs"), {
    method: "POST",
    body: JSON.stringify({
      fields: logFields({
        shipmentId,
        trackingId: shipment.trackingId,
        message: `Shipment ${shipment.trackingId} created as Pending`,
        actor: "Dispatcher A"
      })
    })
  });

  return fromRestShipment(createPayload);
}

export async function updateShipmentStatusRest(shipment: Shipment, status: ShipmentStatus) {
  const now = new Date().toISOString();

  await requestJson<FirestoreDocument>(
    `${documentUrl("shipments", shipment.id)}&updateMask.fieldPaths=status&updateMask.fieldPaths=updatedAt&updateMask.fieldPaths=updatedBy`,
    {
      method: "PATCH",
      body: JSON.stringify({
        fields: {
          status: { stringValue: status },
          updatedAt: { timestampValue: now },
          updatedBy: { stringValue: "Dispatcher A" }
        }
      })
    }
  );

  await requestJson<FirestoreDocument>(collectionUrl("activityLogs"), {
    method: "POST",
    body: JSON.stringify({
      fields: logFields({
        shipmentId: shipment.id,
        trackingId: shipment.trackingId,
        message: `Shipment ${shipment.trackingId} updated to ${status}`,
        actor: "Dispatcher A"
      })
    })
  });
}
