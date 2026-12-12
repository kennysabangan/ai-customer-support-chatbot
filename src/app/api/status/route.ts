import { connection } from "next/server";
import { getMode } from "@/lib/ai-config";

export async function GET() {
  // Read env vars at request time, not build time.
  await connection();
  return Response.json(getMode(), { headers: { "Cache-Control": "no-store" } });
}
