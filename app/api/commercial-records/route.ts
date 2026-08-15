import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "../../../db";
import { commercialRecords } from "../../../db/schema";

export async function GET(request: Request) {
  try {
    const ref = new URL(request.url).searchParams.get("ref");
    const db = getDb();
    if (ref) {
      const [record] = await db.select().from(commercialRecords).where(eq(commercialRecords.ref, ref)).limit(1);
      return record ? Response.json({ record: { ...record, payload: JSON.parse(record.payload) } }) : Response.json({ record: null });
    }
    const rows = await db.select().from(commercialRecords).orderBy(desc(commercialRecords.updatedAt));
    return Response.json({ records: rows.map(row => ({ ...row, payload: JSON.parse(row.payload) })) });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to read commercial records" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const input = await request.json() as { ref?: string; buyer?: string; seller?: string; role?: string; payload?: unknown };
    if (!input.ref || !input.buyer || !input.seller || !input.role || !input.payload) return Response.json({ error: "Incomplete commercial record" }, { status: 400 });
    const db = getDb();
    const values = { ref: input.ref, buyer: input.buyer, seller: input.seller, role: input.role, payload: JSON.stringify(input.payload), updatedAt: sql`CURRENT_TIMESTAMP` };
    await db.insert(commercialRecords).values(values).onConflictDoUpdate({ target: commercialRecords.ref, set: { payload: values.payload, updatedAt: values.updatedAt } });
    return Response.json({ saved: true, ref: input.ref });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to save commercial record" }, { status: 500 });
  }
}
