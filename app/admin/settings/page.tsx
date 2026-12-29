import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Settings2 } from "lucide-react";
import { CompanySettingsForm } from "@/components/company-settings-form";
import { getPublicCompanySettings } from "@/lib/company-settings";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
export const metadata:Metadata={title:"Company settings"};
export default async function SettingsPage(){
 if(!isSupabaseConfigured())return <main className="settings-page"><p>Configure Supabase before changing company settings.</p></main>;
 const supabase=await createSupabaseServerClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/admin/login");
 const {data:profile}=await supabase.from("profiles").select("role,is_active").eq("id",user.id).maybeSingle();
 if(!profile?.is_active||!["super_admin","admin"].includes(profile.role))redirect("/admin");
 const initial=await getPublicCompanySettings();
 return <main className="settings-page"><Link href="/admin"><ArrowLeft size={15}/> Back to overview</Link><div className="settings-title"><Settings2 size={24}/><div><h1>Company settings</h1><p>Manage public contact details and service-area information.</p></div></div><div className="settings-warning"><strong>Use verified information only.</strong><span>Company registration, tax, bank, certification and insurance details are not published or claimed here.</span></div><CompanySettingsForm initial={initial}/><style>{`.settings-page{max-width:1050px;min-height:60vh;margin:0 auto;padding:38px clamp(16px,4vw,48px)}.settings-page>a{display:inline-flex;align-items:center;gap:5px;color:#71828b;font-size:.75rem}.settings-title{display:flex;align-items:center;gap:12px;margin:23px 0}.settings-title>svg{color:var(--teal)}.settings-title h1{margin:0;color:var(--navy);font-size:1.8rem;letter-spacing:-.04em}.settings-title p{margin:4px 0 0;color:var(--muted);font-size:.82rem}.settings-warning{display:flex;flex-direction:column;gap:4px;margin-bottom:15px;padding:14px;background:#fff7e8;color:#795718;font-size:.78rem}.settings-page{}`}</style></main>;
}
