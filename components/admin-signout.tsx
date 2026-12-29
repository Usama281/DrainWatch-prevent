"use client";

import { LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AdminSignOut() {
  async function signOut() {
    await createSupabaseBrowserClient().auth.signOut();
    window.location.href = "/admin/login";
  }
  return <button type="button" className="admin-signout" onClick={signOut}><LogOut size={16}/> Sign out</button>;
}
