import { NextResponse } from "next/server";
import { makeTrackingId } from "@/lib/format";
import { createShipmentRest, listShipmentsRest } from "@/lib/firestore-rest";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ shipments: await listShipmentsRest() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load shipments." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const shipment = await createShipmentRest({
      trackingId: makeTrackingId(),
      senderName: String(body.senderName || "").trim(),
      receiverAddress: String(body.receiverAddress || "").trim(),
      weightKg: Number(body.weightKg),
      estimatedDeliveryDate: String(body.estimatedDeliveryDate || ""),
      status: "Pending",
      updatedBy: "Dispatcher A"
    });

    return NextResponse.json({ shipment });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create shipment." },
      { status: 500 }
    );
  }
}
