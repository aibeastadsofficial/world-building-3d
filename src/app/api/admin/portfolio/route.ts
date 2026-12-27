import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { createPortfolioItem, readSnapshot } from "@/lib/db/store";
import { portfolioCreateSchema } from "@/lib/validation";
import type { PortfolioCategory } from "@/types/domain";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await readSnapshot();
  return NextResponse.json({ portfolioItems: db.portfolioItems });
}

export async function POST(req: Request) {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const parsed = portfolioCreateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid portfolio data" }, { status: 400 });
    }
    const item = await createPortfolioItem(
      {
        ...parsed.data,
        industry: parsed.data.industry as PortfolioCategory,
      },
      session.email
    );
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create portfolio item" }, { status: 400 });
  }
}
