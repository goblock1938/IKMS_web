export function rejectCrossOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  try {
    if (new URL(origin).origin === new URL(request.url).origin) return null;
  } catch {
    return Response.json({ error: "Permintaan tidak valid." }, { status: 403 });
  }
  return Response.json({ error: "Permintaan tidak valid." }, { status: 403 });
}
