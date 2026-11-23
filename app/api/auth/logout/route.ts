import { revokeSession } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/http";

export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  await revokeSession();
  return Response.json({ success: true });
}
