import { NextResponse } from "next/server";
import { listActivityLogsRest } from "@/lib/firestore-rest";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ logs: await listActivityLogsRest() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load activity logs." },
      { status: 500 }
    );
  }
}
