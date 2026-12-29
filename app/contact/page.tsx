import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { InquiryForm } from "@/components/inquiry-form";
import { getPublicCompanySettings } from "@/lib/company-settings";
export const metadata: Metadata = { title: "Contact & request an inspection", description: "Contact DrainWatch Prevent about drainage, sanitation, or maintenance services." };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string; property?: string }> }) {
  const params = await searchParams;
  const initialType = params.service?.slice(0, 100);
  const initialProperty = params.property?.slice(0, 80);
  const settings = await getPublicCompanySettings();
  return <>
    <section className="page-hero"><div className="container"><span className="eyebrow">Contact us</span><h1>Let’s discuss what your property needs.</h1><p>Send your requirements and a member of our team can review the request. Inspection dates and service availability are confirmed after review.</p></div></section>
    <section className="section"><div className="container contact-layout"><aside className="contact-aside"><span className="eyebrow">Get in touch</span><h2>Start with a conversation about the site.</h2><p>Share your location, property type and service requirement. Contact details and operating areas are maintained by an authorized company administrator.</p>
      {settings.phone ? <a className="contact-placeholder" href={`tel:${settings.phone}`}><Phone size={20}/><div><strong>Phone</strong><span>{settings.phone}</span></div></a> : <div className="contact-placeholder"><Phone size={20}/><div><strong>Phone & WhatsApp</strong><span>Company contact number not configured</span></div></div>}
      {settings.whatsapp && <a className="contact-placeholder" href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer"><Phone size={20}/><div><strong>WhatsApp</strong><span>Message DrainWatch Prevent</span></div></a>}
      {settings.email ? <a className="contact-placeholder" href={`mailto:${settings.email}`}><Mail size={20}/><div><strong>Email</strong><span>{settings.email}</span></div></a> : <div className="contact-placeholder"><Mail size={20}/><div><strong>Email</strong><span>Company email address not configured</span></div></div>}
      {settings.address ? <a className="contact-placeholder" href={`https://maps.google.com/?q=${encodeURIComponent(settings.address)}`} target="_blank" rel="noreferrer"><MapPin size={20}/><div><strong>Business location</strong><span>{settings.address}</span>{settings.service_areas && <span>Service areas: {settings.service_areas}</span>}</div></a> : <div className="contact-placeholder"><MapPin size={20}/><div><strong>Business location</strong><span>Address and service areas not configured</span></div></div>}
      <div className="contact-assurance"><strong>What happens next?</strong><p>Your inquiry is recorded in the business system once connected. The team reviews the scope and follows up to discuss a site assessment or quotation.</p></div>
    </aside><InquiryForm initialType={initialType} initialProperty={initialProperty}/></div></section>
    <style>{`.contact-layout{display:grid;grid-template-columns:.72fr 1.28fr;gap:42px;align-items:start}.contact-aside{padding:23px 0}.contact-aside h2{max-width:420px;margin:13px 0;color:var(--navy);font-size:2.3rem;letter-spacing:-.05em;line-height:1.13}.contact-aside>p{max-width:420px;color:var(--muted);font-size:.9rem;line-height:1.7}.contact-placeholder{display:flex;align-items:flex-start;gap:14px;margin-top:23px}.contact-placeholder svg{flex-shrink:0;color:var(--teal)}.contact-placeholder div{display:flex;flex-direction:column;gap:3px}.contact-placeholder strong{color:var(--navy);font-size:.87rem}.contact-placeholder span{color:var(--muted);font-size:.81rem}.contact-assurance{margin-top:37px;padding:20px;background:#edf5f3}.contact-assurance strong{color:var(--navy);font-size:.84rem}.contact-assurance p{margin:7px 0 0;color:#566873;font-size:.81rem;line-height:1.65}@media(max-width:850px){.contact-layout{grid-template-columns:1fr}.contact-aside{padding:0}}`}</style>
  </>;
}
