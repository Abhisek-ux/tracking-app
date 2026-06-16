import { formatDistanceToNowStrict, parseISO } from "date-fns";
import type { AppTimestamp } from "@/types/shipment";

export function formatDate(value: string) {
  if (!value) {
    return "Not scheduled";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(parseISO(value));
}

function timestampToDate(value: AppTimestamp) {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "string" || typeof value === "number") {
    return new Date(value);
  }

  if ("toDate" in value && typeof value.toDate === "function") {
    return value.toDate();
  }

  if ("seconds" in value) {
    return new Date(value.seconds * 1000 + Math.floor((value.nanoseconds || 0) / 1000000));
  }

  return null;
}

export function formatTimestamp(value?: AppTimestamp | null) {
  if (!value) {
    return "Just now";
  }

  const date = timestampToDate(value);
  if (!date || Number.isNaN(date.getTime())) {
    return "Just now";
  }

  return `${formatDistanceToNowStrict(date)} ago`;
}

export function makeTrackingId() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `LT-${datePart}-${randomPart}`;
}
