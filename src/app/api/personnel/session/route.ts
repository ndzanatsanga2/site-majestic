import { estPersonnel, personnelConfigure } from "@/lib/serveur/personnel";

export async function GET() {
  return Response.json(
    { personnel: await estPersonnel(), configure: personnelConfigure() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
