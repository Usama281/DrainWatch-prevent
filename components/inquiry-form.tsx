"use client";

import { type FormEvent, useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";

const serviceOptions = ["Drainage cleaning & maintenance", "Manhole & sewerage maintenance", "Commercial sanitation", "Preventive maintenance", "Grease-trap cleaning", "Other / not sure"];
const propertyOptions = ["Shopping mall", "Housing society", "Commercial building", "Office", "Educational institution", "Industrial facility", "Other"];
const contractOptions = ["One-time project", "Monthly maintenance", "Quarterly maintenance", "Annual maintenance contract", "Emergency work", "Not sure"];

export function InquiryForm({ compact = false, initialType, initialContract, initialProperty }: { compact?: boolean; initialType?: string; initialContract?: string; initialProperty?: string }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not save your request. Please try again.");
      form.reset();
      setMessage({ kind: "success", text: `Thank you. Your inquiry ${result.inquiryNumber} has been recorded. Our team will review it.` });
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "A network error occurred. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return <form className={`inquiry-form${compact ? " compact-form" : ""}`} onSubmit={submit}>
    {!compact && <div className="form-intro"><span className="eyebrow">Tell us what you need</span><h2>Request a site inspection</h2><p>Share a few details and our team can review your requirements. No fixed prices are shown before a site scope is understood.</p></div>}
    <div className="form-grid">
      <div className="field"><label htmlFor="contact_name">Contact person *</label><input className="form-control" id="contact_name" name="contact_name" maxLength={100} autoComplete="name" required placeholder="Your full name" /></div>
      <div className="field"><label htmlFor="organization_name">Organization *</label><input className="form-control" id="organization_name" name="organization_name" maxLength={160} autoComplete="organization" required placeholder="Company or property name" /></div>
      <div className="field"><label htmlFor="designation">Position / designation</label><input className="form-control" id="designation" name="designation" maxLength={100} placeholder="e.g. Facility Manager" /></div>
      <div className="field"><label htmlFor="email">Work email *</label><input className="form-control" id="email" name="email" type="email" maxLength={254} autoComplete="email" required placeholder="name@organization.com" /></div>
      <div className="field"><label htmlFor="phone">Phone number *</label><input className="form-control" id="phone" name="phone" type="tel" maxLength={30} autoComplete="tel" required placeholder="Include country code" /></div>
      <div className="field"><label htmlFor="property_type">Property type *</label><select className="form-control" id="property_type" name="property_type" required defaultValue={initialProperty || ""}><option value="" disabled>Select property type</option>{initialProperty && !propertyOptions.includes(initialProperty) && <option value={initialProperty}>{initialProperty}</option>}{propertyOptions.map((option) => <option key={option}>{option}</option>)}</select></div>
      <div className="field"><label htmlFor="property_location">Property location *</label><input className="form-control" id="property_location" name="property_location" maxLength={200} required placeholder="Area, city" /></div>
      <div className="field"><label htmlFor="service_type">Service required *</label><select className="form-control" id="service_type" name="service_type" required defaultValue={initialType || ""}><option value="" disabled>Select a service</option>{initialType && !serviceOptions.includes(initialType) && <option value={initialType}>{initialType}</option>}{serviceOptions.map((option) => <option key={option}>{option}</option>)}</select></div>
      <div className="field"><label htmlFor="contract_type">Preferred arrangement</label><select className="form-control" id="contract_type" name="contract_type" defaultValue={initialContract || ""}><option value="">Choose if known</option>{contractOptions.map((option) => <option key={option}>{option}</option>)}</select></div>
      <div className="field"><label htmlFor="property_size">Approx. property size</label><input className="form-control" id="property_size" name="property_size" maxLength={80} placeholder="Optional" /></div>
      <div className="field"><label htmlFor="maintenance_frequency">Maintenance frequency</label><input className="form-control" id="maintenance_frequency" name="maintenance_frequency" maxLength={80} placeholder="e.g. Monthly, if known" /></div>
      <div className="field"><label htmlFor="preferred_inspection_date">Preferred inspection date</label><input className="form-control" id="preferred_inspection_date" name="preferred_inspection_date" type="date" /></div>
      <div className="field field-wide"><label htmlFor="problem_description">How can we help? *</label><textarea className="form-control" id="problem_description" name="problem_description" minLength={10} maxLength={3000} required placeholder="Describe the site, the issue, and any access or timing requirements." /></div>
      <div className="honeypot" aria-hidden="true"><label htmlFor="website">Leave this field blank</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
    </div>
    {message && <div className={`form-message ${message.kind}`} role="status">{message.kind === "success" ? <CheckCircle2 size={19} /> : null}{message.text}</div>}
    <div className="form-submit"><p>Submitting this form allows DrainWatch Prevent to contact you about this request.</p><button className="btn" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={17} /> Submitting…</> : <>Submit inquiry <ArrowRight size={17} /></>}</button></div>
    <style>{`.inquiry-form{padding:32px;border:1px solid var(--line);background:white}.form-intro{margin-bottom:26px}.form-intro h2{margin:10px 0 8px;color:var(--navy);font-size:1.7rem;letter-spacing:-.04em}.form-intro p{margin:0;color:var(--muted);font-size:.9rem}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px 16px}.field-wide{grid-column:1/-1}.honeypot{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}.form-submit{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:22px}.form-submit p{max-width:350px;margin:0;color:var(--muted);font-size:.75rem}.form-submit .btn{min-width:180px}.form-message{display:flex;align-items:flex-start;gap:9px;margin-top:18px;padding:13px 15px;font-size:.87rem}.form-message.success{background:#eaf7f3;color:#11655e}.form-message.error{background:#fff1ef;color:#a33229}.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.compact-form{padding:25px}.compact-form .form-grid{gap:14px}.compact-form .form-submit{align-items:flex-start;flex-direction:column}.compact-form .form-submit p{max-width:none}@media(max-width:600px){.inquiry-form{padding:22px}.form-grid{grid-template-columns:1fr}.field-wide{grid-column:auto}.form-submit{align-items:stretch;flex-direction:column}.form-submit .btn{width:100%}}`}</style>
  </form>;
}
