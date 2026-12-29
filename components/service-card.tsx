import Link from "next/link";
import { ArrowUpRight, CalendarDays, Droplet, Network, Sparkles } from "lucide-react";

const icons = { droplet: Droplet, network: Network, sparkles: Sparkles, calendar: CalendarDays };
export function ServiceCard({ title, description, icon, href = "/services" }: { title: string; description: string; icon: keyof typeof icons; href?: string }) {
  const Icon = icons[icon];
  return <article className="service-card">
    <div className="service-icon"><Icon size={22} strokeWidth={1.8} /></div>
    <h3>{title}</h3>
    <p>{description}</p>
    <Link href={href}>Explore service <ArrowUpRight size={15} /></Link>
    <style>{`.service-card{min-height:240px;padding:26px 24px;border:1px solid var(--line);background:white;transition:box-shadow .2s,border-color .2s,transform .2s}.service-card:hover{transform:translateY(-3px);border-color:#b9d8d5;box-shadow:0 14px 34px #102a430d}.service-icon{width:46px;height:46px;display:grid;place-items:center;background:#e9f5f3;color:var(--teal)}.service-card h3{margin:23px 0 8px;color:var(--navy);font-size:1.08rem;letter-spacing:-.02em}.service-card p{min-height:68px;margin:0 0 18px;color:var(--muted);font-size:.88rem;line-height:1.65}.service-card a{display:inline-flex;align-items:center;gap:7px;color:var(--teal);font-size:.82rem;font-weight:750}`}</style>
  </article>;
}
