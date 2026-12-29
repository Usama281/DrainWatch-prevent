import { NextResponse } from "next/server";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const allowedRoles = ["super_admin", "admin", "sales_manager", "operations_manager"];
function csvCell(value: unknown) {
  let text = String(value ?? "").replace(/[\r\n]+/g, " ");
  if (/^[=+@\-\t]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET() {
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role,is_active").eq("id", user.id).maybeSingle();
  if (!profile?.is_active || !allowedRoles.includes(profile.role)) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  const { data, error } = await supabase.from("inquiries")
    .select("inquiry_number,contact_name,organization_name,designation,email,phone,property_type,property_location,service_type,contract_type,property_size,maintenance_frequency,problem_description,status,source,created_at,follow_up_at")
    .order("created_at", { ascending: false }).limit(10000);
  if (error) return NextResponse.json({ error: "Inquiry export could not be generated." }, { status: 500 });
  const columns = ["inquiry_number", "contact_name", "organization_name", "designation", "email", "phone", "property_type", "property_location", "service_type", "contract_type", "property_size", "maintenance_frequency", "problem_description", "status", "source", "created_at", "follow_up_at"] as const;
  const lines = [columns.join(","), ...(data || []).map((row) => columns.map((key) => csvCell(row[key])).join(","))];
  return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=drainwatch-inquiries.csv",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
