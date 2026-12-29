import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const settingsSchema = z.object({
  tagline: z.string().trim().min(3).max(120),
  phone: z.string().trim().max(40),
  email: z.union([z.email().max(254), z.literal("")]),
  whatsapp: z.string().trim().max(40),
  address: z.string().trim().max(240),
  service_areas: z.string().trim().max(300),
  currency: z.string().trim().regex(/^[A-Z]{3}$/),
});

export async function PATCH(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).origin !== request.nextUrl.origin) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 });
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role,is_active").eq("id", user.id).maybeSingle();
  if (!profile?.is_active || !["super_admin", "admin"].includes(profile.role)) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid settings." }, { status: 400 }); }
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Check the settings fields and try again." }, { status: 400 });
  const rows = Object.entries(parsed.data).map(([setting_key, setting_value]) => ({ setting_key, setting_value, updated_by: user.id }));
  const { error } = await supabase.from("company_settings").upsert(rows, { onConflict: "setting_key" });
  if (error) return NextResponse.json({ error: "Company settings could not be saved." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
