"use client";

import { makeTrackingId } from "@/lib/format";
import type {
  ActivityLog,
  NewShipmentInput,
  Shipment,
  ShipmentStatus
} from "@/types/shipment";

const SHIPMENTS_KEY = "logitrack:shipments";
const LOGS_KEY = "logitrack:activityLogs";

function browserStorage() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage;
}

function timestamp() {
  const value = new Date().toISOString();
  return {
    toDate: () => new Date(value)
  } as Shipment["createdAt"];
}

function readJson<T>(key: string, fallback: T): T {
  const storage = browserStorage();
  if (!storage) {
    return fallback;
  }

  try {
    const value = storage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  const storage = browserStorage();
  if (storage) {
    storage.setItem(key, JSON.stringify(value));
  }
}

export function getLocalShipments() {
  return readJson<Shipment[]>(SHIPMENTS_KEY, []).map((shipment) => ({
    ...shipment,
    createdAt: timestamp(),
    updatedAt: timestamp()
  }));
}

export function getLocalActivityLogs() {
  return readJson<ActivityLog[]>(LOGS_KEY, []).map((log) => ({
    ...log,
    createdAt: timestamp()
  }));
}

export function createLocalShipment(input: NewShipmentInput) {
  const trackingId = makeTrackingId();
  const shipment: Shipment = {
    id: `local-${crypto.randomUUID()}`,
    trackingId,
    senderName: input.senderName,
    receiverAddress: input.receiverAddress,
    weightKg: input.weightKg,
    estimatedDeliveryDate: input.estimatedDeliveryDate,
    status: "Pending",
    createdAt: timestamp(),
    updatedAt: timestamp(),
    updatedBy: "Local fallback"
  };

  const shipments = [shipment, ...getLocalShipments()];
  const logs = [
    {
      id: `local-log-${crypto.randomUUID()}`,
      shipmentId: shipment.id,
      trackingId,
      message: `Shipment ${trackingId} created locally while Firebase was unreachable`,
      actor: "Local fallback",
      createdAt: timestamp()
    },
    ...getLocalActivityLogs()
  ];

  writeJson(SHIPMENTS_KEY, shipments);
  writeJson(LOGS_KEY, logs);
  window.dispatchEvent(new Event("logitrack:local-store-change"));

  return shipment;
}

export function updateLocalShipmentStatus(shipment: Shipment, status: ShipmentStatus) {
  const existingShipments = getLocalShipments();
  const nextShipment = {
    ...shipment,
    status,
    updatedAt: timestamp(),
    updatedBy: "Local fallback"
  };
  const hasShipment = existingShipments.some(
    (currentShipment) => currentShipment.id === shipment.id
  );
  const shipments = hasShipment
    ? existingShipments.map((currentShipment) =>
        currentShipment.id === shipment.id ? nextShipment : currentShipment
      )
    : [nextShipment, ...existingShipments];

  const logs = [
    {
      id: `local-log-${crypto.randomUUID()}`,
      shipmentId: shipment.id,
      trackingId: shipment.trackingId,
      message: `Shipment ${shipment.trackingId} updated locally to ${status}`,
      actor: "Local fallback",
      createdAt: timestamp()
    },
    ...getLocalActivityLogs()
  ];

  writeJson(SHIPMENTS_KEY, shipments);
  writeJson(LOGS_KEY, logs);
  window.dispatchEvent(new Event("logitrack:local-store-change"));
}
