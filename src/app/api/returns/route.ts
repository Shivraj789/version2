import { NextRequest, NextResponse } from "next/server";
import {
  createReturnRequestAsync,
  listReturnsAsync,
  updateReturnRequestAsync,
} from "@/db/repositories/erpRepo";
import { getAdminSession } from "@/lib/adminAuth";

export async function GET() {
  const returns = await listReturnsAsync();
  return NextResponse.json({ returns });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const created = await createReturnRequestAsync(body);
    return NextResponse.json({ returnRequest: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to submit request" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 401 });
  }
  const body = await req.json();
  const { returnId, ...patch } = body;
  const updated = await updateReturnRequestAsync(returnId, patch);
  if (!updated) {
    return NextResponse.json({ error: "Return ID not found" }, { status: 404 });
  }
  return NextResponse.json({ returnRequest: updated });
}
