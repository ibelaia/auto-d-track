import { NextRequest, NextResponse } from "next/server";
import { getQueueStore, StageKey } from "@/lib/workshop-stages";

export async function GET(req: NextRequest) {
  const stageParam = req.nextUrl.searchParams.get("stage") as StageKey | null;
  const items = getQueueStore();

  const filtered =
    stageParam && stageParam !== ("ALL" as string)
      ? items.filter((item) => item.stage === stageParam)
      : items;

  return NextResponse.json({
    ok: true,
    total: filtered.length,
    data: filtered,
  });
}