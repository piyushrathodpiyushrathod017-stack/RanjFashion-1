export const runtime = "nodejs";

import { getSession } from "@/lib/session";
import { getDb } from "@/lib/db";
import { settingsInputSchema, validationError } from "@/lib/validation";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const db = getDb();
  const rows = await db.setting.findMany();
  return new Response(JSON.stringify(Object.fromEntries(rows.map((r) => [r.key, r.value]))), {
    headers: { "Content-Type": "application/json" },
  });
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session?.user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const parsed = settingsInputSchema.safeParse(await req.json());
  if (!parsed.success) return validationError(parsed.error);

  const db = getDb();
  await db.$transaction(
    Object.entries(parsed.data).map(([key, value]) =>
      db.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    )
  );

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  });
}
