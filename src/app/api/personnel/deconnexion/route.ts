import { cookies } from "next/headers";
import { COOKIE_PERSONNEL } from "@/lib/serveur/personnel";

export async function POST() {
  (await cookies()).delete(COOKIE_PERSONNEL);
  return Response.json({ personnel: false });
}
