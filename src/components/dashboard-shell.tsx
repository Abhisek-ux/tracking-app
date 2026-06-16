"use client";

import { BarChart3, LogOut, PackagePlus, Search, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import ActivityFeed from "@/components/activity-feed";
import AuthPanel from "@/components/auth-panel";
import CreateShipmentModal from "@/components/create-shipment-modal";
import FirebaseNotice from "@/components/firebase-notice";
import ShipmentTable from "@/components/shipment-table";
import StatusSummary from "@/components/status-summary";
import { useAuth } from "@/hooks/use-auth";
import { useShipments } from "@/hooks/use-shipments";
import { isFirebaseConfigured } from "@/lib/firebase";
import { shipmentStatuses, type ShipmentStatus } from "@/types/shipment";

type StatusFilter = ShipmentStatus | "All";

export default function DashboardShell() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const auth = useAuth();
  const canReadDashboard = !auth.authEnabled || Boolean(auth.user);
  const { shipments, filteredShipments, isLoading, error } = useShipments(
    statusFilter,
    searchTerm,
    canReadDashboard
  );

  const needsLogin = auth.authEnabled && !auth.user;
  const activeCount = useMemo(
    () => shipments.filter((shipment) => shipment.status !== "Delivered").length,
    [shipments]
  );

  if (auth.isAuthLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-harbor border-t-transparent" />
      </main>
    );
  }

  if (needsLogin) {
    return (
      <AuthPanel
        authError={auth.authError}
        onSignIn={auth.signIn}
        onSignUp={auth.signUp}
        onResetPassword={auth.resetPassword}
      />
    );
  }

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <header className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white/90 p-5 shadow-panel sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-harbor">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Real-time operations
            </div>
            <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">LogiTrack</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Create, assign, filter, and update delivery shipments as Firestore changes arrive.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-slate-200 bg-runway px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                Active shipments
              </div>
              <p className="mt-1 text-2xl font-bold text-ink">{activeCount}</p>
            </div>

            {auth.authEnabled ? (
              <button
                type="button"
                onClick={auth.signOut}
                className="inline-flex h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-harbor px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              <PackagePlus className="h-4 w-4" aria-hidden="true" />
              New shipment
            </button>
          </div>
        </header>

        {!isFirebaseConfigured ? <FirebaseNotice /> : null}

        <StatusSummary shipments={shipments} />

        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="rounded-lg border border-slate-200 bg-white shadow-panel">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-2">
                {["All", ...shipmentStatuses].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status as StatusFilter)}
                    className={`h-9 rounded-md px-3 text-sm font-semibold transition ${
                      statusFilter === status
                        ? "bg-ink text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-harbor hover:text-harbor"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <label className="relative w-full md:w-72">
                <span className="sr-only">Search tracking ID</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search tracking ID"
                  className="h-10 w-full rounded-md border border-slate-300 bg-white pl-10 pr-3 text-sm text-ink transition placeholder:text-slate-400 hover:border-slate-400"
                />
              </label>
            </div>

            <ShipmentTable
              shipments={filteredShipments}
              isLoading={isLoading}
              error={error}
              hasFilters={statusFilter !== "All" || Boolean(searchTerm.trim())}
            />
          </div>

          <ActivityFeed />
        </section>
      </div>

      <CreateShipmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </main>
  );
}
