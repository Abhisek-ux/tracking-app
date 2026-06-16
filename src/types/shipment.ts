import type { Timestamp } from "firebase/firestore";

export type AppTimestamp =
  | Timestamp
  | string
  | number
  | Date
  | { seconds: number; nanoseconds?: number };

export const shipmentStatuses = [
  "Pending",
  "In Transit",
  "Delivered",
  "Delayed"
] as const;

export type ShipmentStatus = (typeof shipmentStatuses)[number];

export type Shipment = {
  id: string;
  trackingId: string;
  senderName: string;
  receiverAddress: string;
  weightKg: number;
  estimatedDeliveryDate: string;
  status: ShipmentStatus;
  createdAt?: AppTimestamp;
  updatedAt?: AppTimestamp;
  updatedBy?: string;
};

export type NewShipmentInput = {
  senderName: string;
  receiverAddress: string;
  weightKg: number;
  estimatedDeliveryDate: string;
};

export type ActivityLog = {
  id: string;
  shipmentId: string;
  trackingId: string;
  message: string;
  createdAt?: AppTimestamp;
  actor: string;
};
