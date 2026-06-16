import { AlertTriangle } from "lucide-react";

export default function FirebaseNotice() {
  return (
    <aside className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-bold">Firebase is not configured</h2>
          <p className="mt-1 text-sm">
            Add the values from `.env.local.example` to `.env.local`, then restart the dev server.
            Realtime shipments and activity logs will connect once Firestore credentials are present.
          </p>
        </div>
      </div>
    </aside>
  );
}
