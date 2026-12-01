import { NextRequest, NextResponse } from "next/server";
import { updateQueueItem } from "@/lib/workshop-stages";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body?.id ?? "");
    const component = String(body?.component ?? "").trim();
    const description = String(body?.description ?? "").trim();
    const extraCost = Number(body?.extraCost ?? 0);
    const photoName = body?.photoName ? String(body.photoName) : undefined;

    if (!id || !component || !description) {
      return NextResponse.json(
        { ok: false, error: "Unit, komponen, dan kronologi kerusakan wajib diisi." },
        { status: 400 }
      );
    }

    if (Number.isNaN(extraCost) || extraCost < 0) {
      return NextResponse.json(
        { ok: false, error: "Estimasi biaya tambahan tidak boleh negatif." },
        { status: 400 }
      );
    }

    const updated = updateQueueItem(id, (item) => ({
      ...item,
      damageReports: [
        ...item.damageReports,
        {
          id: `DMG-${Date.now()}`,
          component,
          description,
          extraCost,
          photoName,
          createdAt: new Date().toISOString(),
        },
      ],
    }));

    if (!updated) {
      return NextResponse.json({ ok: false, error: "Unit tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, data: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal menyimpan laporan kerusakan" }, { status: 400 });
  }
}