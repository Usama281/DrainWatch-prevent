import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type PublicCompanySettings = {
  tagline: string;
  phone: string;
  email: string;
  whatsapp: string;
  address: string;
  service_areas: string;
  currency: string;
};

const defaults: PublicCompanySettings = {
  tagline: "Professional Drainage & Sanitation Solutions",
  phone: "",
  email: "",
  whatsapp: "",
  address: "",
  service_areas: "",
  currency: "PKR",
};

export async function getPublicCompanySettings(): Promise<PublicCompanySettings> {
  if (!isSupabaseConfigured()) return defaults;
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("get_public_company_settings");
    if (error || !data) return defaults;
    const result = { ...defaults };
    for (const row of data as { setting_key: string; setting_value: unknown }[]) {
      if (row.setting_key in result) {
        const value = typeof row.setting_value === "string" ? row.setting_value : "";
        result[row.setting_key as keyof PublicCompanySettings] = value;
      }
    }
    return result;
  } catch {
    return defaults;
  }
}
