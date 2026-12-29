import Link from "next/link";
import { ArrowUpRight, Droplet } from "lucide-react";
import { getPublicCompanySettings } from "@/lib/company-settings";

export async function Footer() {
  const settings = await getPublicCompanySettings();
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-col">
          <Link className="brand footer-brand" href="/">
            <span className="brand-mark"><Droplet size={22} strokeWidth={2.5} /></span>
            <span className="brand-copy"><strong>DRAINWATCH</strong><small>PREVENT</small></span>
          </Link>
          <p>Professional drainage and sanitation solutions, delivered through organized teams and clear maintenance processes.</p>
          <Link className="footer-cta" href="/contact">Discuss a site assessment <ArrowUpRight size={16} /></Link>
        </div>
        <div><h3>Explore</h3><Link href="/about">About us</Link><Link href="/services">Our services</Link><Link href="/industries">Industries</Link><Link href="/how-we-work">How we work</Link><Link href="/projects">Projects & our work</Link><Link href="/privacy">Privacy notice</Link></div>
        <div><h3>Services</h3><Link href="/services#drainage">Drainage maintenance</Link><Link href="/services#sewerage">Manhole & sewerage</Link><Link href="/services#sanitation">Commercial sanitation</Link><Link href="/contracts">Maintenance contracts</Link></div>
        <div><h3>Contact</h3>{settings.phone ? <a href={`tel:${settings.phone}`}>{settings.phone}</a> : <p>Company phone not configured.</p>}{settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}{settings.service_areas && <p>Service areas: {settings.service_areas}</p>}<Link href="/contact">Send an inquiry <ArrowUpRight size={14} /></Link><Link href="/admin/login">Staff portal</Link></div>
      </div>
      <div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} DrainWatch Prevent. All rights reserved.</span><span>Business details and service areas are subject to configuration.</span></div></div>
      <style>{`.site-footer{background:var(--navy-deep);color:#d5e0e7}.footer-main{display:grid;grid-template-columns:1.7fr 1fr 1.25fr 1.1fr;gap:48px;padding:64px 0 54px}.footer-brand{color:#fff}.footer-brand-col>p,.site-footer p{max-width:300px;color:#aebec8;font-size:.85rem;line-height:1.7}.footer-main h3{margin:0 0 17px;color:#fff;font-size:.83rem;letter-spacing:.04em}.footer-main>div:not(:first-child){display:flex;flex-direction:column;align-items:flex-start;gap:11px}.footer-main a:not(.brand){color:#b6c5cf;font-size:.83rem}.footer-main a:not(.brand):hover{color:#fff}.footer-cta{display:inline-flex;align-items:center;gap:8px;color:#61d2c8!important;font-weight:700}.footer-bottom{border-top:1px solid #ffffff1c}.footer-bottom .container{min-height:60px;display:flex;align-items:center;justify-content:space-between;gap:18px;color:#91a4b0;font-size:.72rem}@media(max-width:800px){.footer-main{grid-template-columns:1fr 1fr;gap:36px 24px;padding:48px 0}.footer-bottom .container{padding:16px 0;align-items:flex-start;flex-direction:column}}@media(max-width:500px){.footer-main{grid-template-columns:1fr}.footer-brand-col>p{max-width:none}}`}</style>
    </footer>
  );
}
