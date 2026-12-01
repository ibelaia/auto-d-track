import { NextRequest, NextResponse } from "next/server";
import { getNextStage, StageKey, updateQueueItem } from "@/lib/workshop-stages";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body?.id ?? "");
    const targetStage = body?.nextStage as StageKey | undefined;

    if (!id) {
      return NextResponse.json({ ok: false, error: "ID unit wajib diisi" }, { status: 400 });
    }

    let validationError: string | null = null;

    const updated = updateQueueItem(id, (item) => {
      const expectedNext = getNextStage(item.stage);
      if (!expectedNext) {
        validationError = "Unit sudah berada di tahap terakhir (Siap Diambil).";
        return item;
      }

      if (targetStage && targetStage !== expectedNext) {
        validationError = `Urutan tahap tidak valid. Tahap berikutnya harus: ${expectedNext}`;
        return item;
      }

      return {
        ...item,
        stage: expectedNext,
      };
    });

    if (!updated) {
      return NextResponse.json({ ok: false, error: "Unit tidak ditemukan" }, { status: 404 });
    }

    if (validationError) {
      return NextResponse.json({ ok: false, error: validationError }, { status: 400 });
    }

    return NextResponse.json({ ok: true, data: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Format permintaan tidak valid" }, { status: 400 });
  }
}