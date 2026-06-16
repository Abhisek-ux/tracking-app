import { AlertTriangle, CheckCircle2, Clock3, Truck } from "lucide-react";
import type { Shipment } from "@/types/shipment";

const summaryCards = [
  { label: "Pending", icon: Clock3, className: "text-slate-600" },
  { label: "In Transit", icon: Truck, className: "text-sky-700" },
  { label: "Delivered", icon: CheckCircle2, className: "text-emerald-700" },
  { label: "Delayed", icon: AlertTriangle, className: "text-amber-700" }
] as const;

export default function StatusSummary({ shipments }: { shipments: Shipment[] }) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {summaryCards.map(({ label, icon: Icon, className }) => {
        const count = shipments.filter((shipment) => shipment.status === label).length;

        return (
          <article
            key={label}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-panel"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-bold text-ink">{count}</p>
              </div>
              <div className={`rounded-md bg-runway p-3 ${className}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
