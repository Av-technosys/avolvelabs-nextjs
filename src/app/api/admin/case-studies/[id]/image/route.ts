import { getAdminSession } from "@/lib/auth/session";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { caseStudies } from "@/lib/db/schema";
import { decodeBannerImage } from "@/lib/db/blog-images";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!await getAdminSession()) return Response.json({ error: "Authentication required." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    const { id } = await params;
    const [caseStudy] = await db.select({ image: caseStudies.mainBannerImage }).from(caseStudies).where(eq(caseStudies.id, id)).limit(1);
    const image = caseStudy ? decodeBannerImage(caseStudy.image) : null;
    if (!image) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(image.bytes), { headers: { "Content-Type": image.type, "Content-Length": String(image.bytes.length), "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response(null, { status: 503 });
  }
}
