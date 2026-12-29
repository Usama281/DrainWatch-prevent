import Link from "next/link";
import { ArrowUpRight, Droplet, Menu, Phone } from "lucide-react";
import { navigation } from "@/lib/constants";

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="DrainWatch Prevent home">
          <span className="brand-mark"><Droplet size={22} strokeWidth={2.5} /></span>
          <span className="brand-copy"><strong>DRAINWATCH</strong><small>PREVENT</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
        </nav>
        <div className="header-actions">
          <Link className="header-login" href="/admin/login">Team login</Link>
          <Link className="btn header-cta" href="/contact">Request inspection <ArrowUpRight size={16} /></Link>
        </div>
        <details className="mobile-menu">
          <summary aria-label="Open navigation menu"><Menu size={23} /></summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
            <Link href="/contact">Request an inspection</Link>
            <Link href="/admin/login">Team login</Link>
          </nav>
        </details>
      </div>
      <div className="trust-strip"><div className="container"><span><Phone size={13} /> Commercial maintenance, professionally managed</span><span>Serving properties through scheduled, accountable teams</span></div></div>
      <style>{`
        .site-header{position:relative;z-index:30;background:#fff;border-bottom:1px solid #edf0f1}.header-inner{height:78px;display:flex;align-items:center;justify-content:space-between;gap:30px}.brand{display:flex;align-items:center;gap:10px;color:var(--navy);flex-shrink:0}.brand-mark{width:42px;height:42px;display:grid;place-items:center;border-radius:3px;background:var(--navy);color:white}.brand-copy{display:flex;flex-direction:column;line-height:1.05;letter-spacing:.09em}.brand-copy strong{font-size:.88rem}.brand-copy small{margin-top:5px;color:var(--teal);font-size:.65rem;font-weight:800;letter-spacing:.24em}.desktop-nav{display:flex;align-items:center;gap:24px}.desktop-nav a,.header-login{position:relative;color:#435563;font-size:.84rem;font-weight:650;transition:color .15s}.desktop-nav a:after{position:absolute;right:0;bottom:-10px;left:0;height:2px;content:"";background:var(--teal);transform:scaleX(0);transition:transform .18s ease}.desktop-nav a:hover:after{transform:scaleX(1)}.desktop-nav a:hover,.header-login:hover{color:var(--teal)}.header-actions{display:flex;align-items:center;gap:19px}.header-cta{min-height:43px;padding:0 15px;border-radius:3px;font-size:.82rem}.mobile-menu{display:none;position:relative}.mobile-menu summary{list-style:none;cursor:pointer;color:var(--navy)}.mobile-menu summary::-webkit-details-marker{display:none}.mobile-menu nav{position:absolute;right:0;top:44px;width:min(280px,calc(100vw - 32px));display:grid;padding:10px;border:1px solid var(--line);border-radius:4px;background:white;box-shadow:0 16px 36px #102a4320}.mobile-menu nav a{padding:12px;border-radius:3px;color:var(--navy);font-size:.9rem}.mobile-menu nav a:hover{background:var(--canvas)}.trust-strip{height:31px;background:#edf4f3;color:#60717c;font-size:.68rem}.trust-strip .container{height:100%;display:flex;align-items:center;justify-content:space-between}.trust-strip span{display:flex;align-items:center;gap:6px}.trust-strip svg{color:var(--teal)}@media(max-width:1000px){.desktop-nav{gap:14px}.desktop-nav a{font-size:.76rem}.header-actions{gap:12px}}@media(max-width:800px){.desktop-nav,.header-login,.header-cta{display:none}.mobile-menu{display:block}.header-inner{height:70px}.trust-strip .container{justify-content:center}.trust-strip span+span{display:none}}
      `}</style>
    </header>
  );
}
