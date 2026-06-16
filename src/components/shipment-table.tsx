"use client";

import { AlertCircle, Inbox, MapPin } from "lucide-react";
import { useState } from "react";
import { updateShipmentStatus } from "@/lib/firestore";
import { formatDate, formatTimestamp } from "@/lib/format";
import { shipmentStatuses, type Shipment, type ShipmentStatus } from "@/types/shipment";

type ShipmentTableProps = {
  shipments: Shipment[];
  isLoading: boolean;
  error: string | null;
  hasFilters: boolean;
};

const statusStyles: Record<ShipmentStatus, string> = {
  Pending: "bg-slate-100 text-slate-700",
  "In Transit": "bg-sky-100 text-sky-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Delayed: "bg-amber-100 text-amber-900"
};

export default function ShipmentTable({
  shipments,
  isLoading,
  error,
  hasFilters
}: ShipmentTableProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleStatusChange(shipment: Shipment, status: ShipmentStatus) {
    if (shipment.status === status) {
      return;
    }

    try {
      setUpdatingId(shipment.id);
      setActionError(null);
      await updateShipmentStatus(shipment, status);
    } catch (statusError) {
      setActionError(
        statusError instanceof Error ? statusError.message : "Unable to update shipment."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  if (isLoading) {
    return <ShipmentSkeleton />;
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-800">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
            Firestore connection failed
          </div>
          <p className="mt-2 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!shipments.length) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center px-6 py-12 text-center">
        <Inbox className="h-10 w-10 text-slate-400" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-bold text-ink">
          {hasFilters ? "No matching shipments" : "No active shipments yet"}
        </h2>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          {hasFilters
            ? "Adjust the status filter or tracking ID search to widen the results."
            : "Create a shipment to start tracking realtime delivery updates."}
        </p>
      </div>
    );
  }

  return (
    <div>
      {actionError ? (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      ) : null}

      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">Tracking</th>
              <th scope="col" className="px-4 py-3">Route</th>
              <th scope="col" className="px-4 py-3">Weight</th>
              <th scope="col" className="px-4 py-3">ETA</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {shipments.map((shipment) => (
              <tr key={shipment.id} className="transition hover:bg-slate-50">
                <td className="px-4 py-4 align-top">
                  <p className="font-mono text-sm font-bold text-ink">{shipment.trackingId}</p>
                  <p className="mt-1 text-xs text-slate-500">by {shipment.senderName}</p>
                </td>
                <td className="max-w-xs px-4 py-4 align-top">
                  <div className="flex gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 flex-none text-harbor" aria-hidden="true" />
                    <p className="text-sm text-slate-700">{shipment.receiverAddress}</p>
                  </div>
                </td>
                <td className="px-4 py-4 align-top text-sm text-slate-700">
                  {shipment.weightKg} kg
                </td>
                <td className="px-4 py-4 align-top text-sm text-slate-700">
                  {formatDate(shipment.estimatedDeliveryDate)}
                </td>
                <td className="px-4 py-4 align-top">
                  <label className="sr-only" htmlFor={`status-${shipment.id}`}>
                    Change status for {shipment.trackingId}
                  </label>
                  <select
                    id={`status-${shipment.id}`}
                    value={shipment.status}
                    disabled={updatingId === shipment.id}
                    onChange={(event) =>
                      handleStatusChange(shipment, event.target.value as ShipmentStatus)
                    }
                    className={`h-9 rounded-md border border-transparent px-2 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 ${statusStyles[shipment.status]}`}
                  >
                    {shipmentStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 align-top text-sm text-slate-500">
                  {formatTimestamp(shipment.updatedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 p-3 md:hidden">
        {shipments.map((shipment) => (
          <article key={shipment.id} className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-bold text-ink">{shipment.trackingId}</p>
                <p className="mt-1 text-sm text-slate-500">{shipment.senderName}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[shipment.status]}`}>
                {shipment.status}
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-700">{shipment.receiverAddress}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Weight</p>
                <p className="mt-1 font-semibold text-ink">{shipment.weightKg} kg</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">ETA</p>
                <p className="mt-1 font-semibold text-ink">{formatDate(shipment.estimatedDeliveryDate)}</p>
              </div>
            </div>
            <select
              value={shipment.status}
              disabled={updatingId === shipment.id}
              onChange={(event) =>
                handleStatusChange(shipment, event.target.value as ShipmentStatus)
              }
              className="mt-4 h-10 w-full rounded-md border border-slate-300 px-3 text-sm font-semibold"
            >
              {shipmentStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </article>
        ))}
      </div>
    </div>
  );
}

function ShipmentSkeleton() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="grid animate-pulse gap-4 rounded-lg border border-slate-100 p-4 md:grid-cols-[1fr_1.5fr_0.5fr_0.8fr_0.8fr]"
        >
          <div className="h-4 rounded bg-slate-200" />
          <div className="h-4 rounded bg-slate-200" />
          <div className="h-4 rounded bg-slate-200" />
          <div className="h-4 rounded bg-slate-200" />
          <div className="h-4 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
