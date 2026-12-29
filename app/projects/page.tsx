import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ImageOff } from "lucide-react";
import { SectionTitle } from "@/components/section-title";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Projects & our work", description: "View publicly approved DrainWatch Prevent project records." };
type Project = { id: string; title: string; service_category: string; location: string | null; description: string; completed_on: string | null };
export default async function ProjectsPage() {
  let projects: Project[] = [];
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data } = await supabase.from("project_portfolio").select("id,title,service_category,location,description,completed_on").eq("is_published", true).eq("client_approved", true).order("completed_on", { ascending: false }).limit(30);
      projects = (data || []) as Project[];
    } catch {
      projects = [];
    }
  }
  return <>
    <section className="page-hero"><div className="container"><span className="eyebrow">Projects & our work</span><h1>Real work, shared only with approval.</h1><p>We publish project information only after client permission and internal review. No sample or unverified project claims are shown here.</p></div></section>
    <section className="section"><div className="container"><SectionTitle eyebrow="Approved portfolio" title="Documented service, with client consent." description="Public project records may include the approved property name, service category, location, summary and authorized before-and-after images." />{projects.length ? <div className="portfolio-grid">{projects.map((project) => <article className="portfolio-card" key={project.id}><span className="portfolio-service">{project.service_category}</span><h2>{project.title}</h2>{project.location && <p className="portfolio-location">{project.location}</p>}<p>{project.description}</p>{project.completed_on && <small>Completed {new Date(`${project.completed_on}T00:00:00`).toLocaleDateString("en", { month: "long", year: "numeric" })}</small>}</article>)}</div> : <div className="portfolio-empty"><ImageOff size={28} /><h2>No public projects have been approved yet.</h2><p>Portfolio entries will appear here after an authorized administrator publishes an approved record.</p><Link className="btn btn-outline" href="/contact">Ask about our services <ArrowRight size={16} /></Link></div>}</div></section>
    <style>{`.portfolio-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.portfolio-card{min-height:220px;padding:25px;border:1px solid var(--line);background:white}.portfolio-service{color:var(--teal);font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.portfolio-card h2{margin:13px 0 5px;color:var(--navy);font-size:1.2rem}.portfolio-card p{color:var(--muted);font-size:.86rem;line-height:1.7}.portfolio-card .portfolio-location{margin:0;color:#839199;font-size:.75rem}.portfolio-card small{color:#85939a;font-size:.7rem}.portfolio-empty{max-width:720px;min-height:320px;display:flex;align-items:center;justify-content:center;flex-direction:column;margin:0 auto;padding:35px;border:1px dashed #cbd8dc;background:#f8fafa;text-align:center}.portfolio-empty>svg{color:#7d999a}.portfolio-empty h2{margin:18px 0 5px;color:var(--navy);font-size:1.25rem}.portfolio-empty p{max-width:480px;margin:0 0 20px;color:var(--muted);font-size:.88rem}@media(max-width:800px){.portfolio-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:550px){.portfolio-grid{grid-template-columns:1fr}}`}</style>
  </>;
}
