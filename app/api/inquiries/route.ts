import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { inquirySchema } from "@/lib/inquiry-validation";

export const runtime = "nodejs";

const windows = new Map<string, { count: number; expiresAt: number }>();
function isRateLimited(key: string) {
  const now = Date.now();
  const current = windows.get(key);
  if (!current || current.expiresAt < now) {
    windows.set(key, { count: 1, expiresAt: now + 10 * 60 * 1000 });
    if (windows.size > 2000) for (const [entry, value] of windows) if (value.expiresAt < now) windows.delete(entry);
    return false;
  }
  current.count += 1;
  return current.count > 8;
}

export async function POST(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(forwardedFor)) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });

  let raw: unknown;
  try { raw = await request.json(); }
  catch { return NextResponse.json({ error: "Please submit a valid inquiry." }, { status: 400 }); }
  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Please check the required fields and try again." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ error: "Unable to process this request." }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return NextResponse.json({ error: "Inquiry submission is not configured yet. Please contact the site administrator." }, { status: 503 });

  const supabase = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.rpc("submit_public_inquiry", {
    p_contact_name: parsed.data.contact_name,
    p_organization_name: parsed.data.organization_name,
    p_designation: parsed.data.designation || "",
    p_email: parsed.data.email,
    p_phone: parsed.data.phone,
    p_property_type: parsed.data.property_type,
    p_property_location: parsed.data.property_location,
    p_service_type: parsed.data.service_type,
    p_contract_type: parsed.data.contract_type || "",
    p_property_size: parsed.data.property_size || "",
    p_maintenance_frequency: parsed.data.maintenance_frequency || "",
    p_problem_description: parsed.data.problem_description,
    p_preferred_inspection_date: parsed.data.preferred_inspection_date || null,
  });

  if (error || typeof data !== "string") {
    console.error("Inquiry insert failed", error?.code);
    return NextResponse.json({ error: "We could not save your inquiry. Please try again or contact the site administrator." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, inquiryNumber: data }, { status: 201 });
}
