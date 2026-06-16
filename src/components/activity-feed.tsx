"use client";

import { Activity, AlertCircle } from "lucide-react";
import { useActivityLogs } from "@/hooks/use-activity-logs";
import { formatTimestamp } from "@/lib/format";

export default function ActivityFeed() {
  const { logs, isLoading, error } = useActivityLogs();

  return (
    <aside className="rounded-lg border border-slate-200 bg-white shadow-panel">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-4">
        <Activity className="h-5 w-5 text-harbor" aria-hidden="true" />
        <h2 className="text-base font-bold text-ink">Activity log</h2>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="animate-pulse rounded-lg border border-slate-100 p-3">
              <div className="h-4 w-4/5 rounded bg-slate-200" />
              <div className="mt-3 h-3 w-1/2 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-4">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              Logs unavailable
            </div>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      ) : logs.length ? (
        <ol className="divide-y divide-slate-100">
          {logs.map((log) => (
            <li key={log.id} className="px-4 py-4">
              <p className="text-sm font-semibold text-ink">{log.message}</p>
              <div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-500">
                <span>{log.actor}</span>
                <time>{formatTimestamp(log.createdAt)}</time>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="px-4 py-10 text-center">
          <p className="text-sm font-semibold text-ink">No updates yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Shipment creation and status changes will appear here.
          </p>
        </div>
      )}
    </aside>
  );
}
