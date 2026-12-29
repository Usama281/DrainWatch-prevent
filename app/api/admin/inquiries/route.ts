import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const roles = ["super_admin", "admin", "sales_manager", "operations_manager"];
const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "contacted", "inspection_scheduled", "inspection_completed", "quotation_prepared", "quotation_sent", "approved", "rejected", "converted"]),
  follow_up_at: z.union([z.iso.datetime(), z.literal(""), z.null()]).optional(),
});

export async function PATCH(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).origin !== request.nextUrl.origin) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role,is_active").eq("id", user.id).maybeSingle();
  if (!profile?.is_active || !roles.includes(profile.role)) return NextResponse.json({ error: "Not authorized to manage inquiries." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Check the inquiry fields and try again." }, { status: 400 });
  const followUp = parsed.data.follow_up_at ? new Date(parsed.data.follow_up_at).toISOString() : null;
  const { data, error } = await supabase.from("inquiries").update({ status: parsed.data.status, follow_up_at: followUp }).eq("id", parsed.data.id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "Inquiry update failed." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Inquiry not found or unavailable." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
