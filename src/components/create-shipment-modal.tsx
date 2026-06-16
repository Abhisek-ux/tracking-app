"use client";

import { PackagePlus, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { createShipment } from "@/lib/firestore";

type CreateShipmentModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const initialForm = {
  senderName: "",
  receiverAddress: "",
  weightKg: "",
  estimatedDeliveryDate: ""
};

export default function CreateShipmentModal({
  isOpen,
  onClose
}: CreateShipmentModalProps) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) {
    return null;
  }

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validate() {
    if (!form.senderName.trim()) {
      return "Sender name is required.";
    }
    if (!form.receiverAddress.trim()) {
      return "Receiver address is required.";
    }
    if (!form.weightKg || Number(form.weightKg) <= 0) {
      return "Weight must be greater than zero.";
    }
    if (!form.estimatedDeliveryDate) {
      return "Estimated delivery date is required.";
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await createShipment({
        senderName: form.senderName.trim(),
        receiverAddress: form.receiverAddress.trim(),
        weightKg: Number(form.weightKg),
        estimatedDeliveryDate: form.estimatedDeliveryDate
      });
      setForm(initialForm);
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Unable to create shipment."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 px-4 py-6 sm:items-center">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-panel">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-harbor text-white">
              <PackagePlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">Create shipment</h2>
              <p className="text-sm text-slate-500">Add a delivery to the realtime board.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-ink"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Sender Name</span>
            <input
              value={form.senderName}
              onChange={(event) => updateField("senderName", event.target.value)}
              className="mt-1 h-11 w-full rounded-md border border-slate-300 px-3 text-sm"
              placeholder="Acme Fulfillment"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Receiver Address</span>
            <textarea
              value={form.receiverAddress}
              onChange={(event) => updateField("receiverAddress", event.target.value)}
              className="mt-1 min-h-24 w-full resize-none rounded-md border border-slate-300 px-3 py-2 text-sm"
              placeholder="Warehouse, street, city"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Weight (kg)</span>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={form.weightKg}
                onChange={(event) => updateField("weightKg", event.target.value)}
                className="mt-1 h-11 w-full rounded-md border border-slate-300 px-3 text-sm"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Estimated Delivery Date</span>
              <input
                type="date"
                value={form.estimatedDeliveryDate}
                onChange={(event) => updateField("estimatedDeliveryDate", event.target.value)}
                className="mt-1 h-11 w-full rounded-md border border-slate-300 px-3 text-sm"
              />
            </label>
          </div>

          {error ? (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-md border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 rounded-md bg-harbor px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Creating..." : "Create shipment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
