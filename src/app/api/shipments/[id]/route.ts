import { NextResponse } from "next/server";
import { updateShipmentStatusRest } from "@/lib/firestore-rest";
import { shipmentStatuses, type Shipment } from "@/types/shipment";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const status = String(body.status || "");

    if (!shipmentStatuses.includes(status as (typeof shipmentStatuses)[number])) {
      return NextResponse.json({ error: "Invalid shipment status." }, { status: 400 });
    }

    await updateShipmentStatusRest(
      {
        id,
        trackingId: String(body.trackingId || ""),
        senderName: "",
        receiverAddress: "",
        weightKg: 0,
        estimatedDeliveryDate: "",
        status: String(body.currentStatus || "Pending") as Shipment["status"]
      },
      status as Shipment["status"]
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update shipment." },
      { status: 500 }
    );
  }
}
