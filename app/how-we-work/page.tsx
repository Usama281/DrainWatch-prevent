import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, FileCheck2, SearchCheck, ShieldCheck, UserRoundCheck } from "lucide-react";
import { SectionTitle } from "@/components/section-title";
export const metadata: Metadata={title:"How we work",description:"Learn how DrainWatch Prevent manages inquiries, inspections, service teams, quality checks and reporting."};
const steps=[
 {title:"Inquiry",text:"You share the property, service need and any timing or access considerations.",icon:ClipboardList},
 {title:"Site visit",text:"Where needed, we arrange a site visit to understand conditions and clarify requirements.",icon:SearchCheck},
 {title:"Inspection",text:"The scope, access and relevant site observations are reviewed before we recommend work.",icon:ShieldCheck},
 {title:"Quotation",text:"We prepare a written proposal with scope, price, terms, validity and exclusions.",icon:FileCheck2},
 {title:"Client approval",text:"The client reviews and approves the quotation or requests adjustments before commitment.",icon:UserRoundCheck},
 {title:"Contract & scheduling",text:"For recurring work, agreed terms and visits are documented and scheduled.",icon:ClipboardList},
 {title:"Team assignment",text:"An appropriate service team and supervisor are assigned to the agreed scope.",icon:UserRoundCheck},
 {title:"Work execution",text:"The team completes the planned service and records observations or obstacles.",icon:ShieldCheck},
 {title:"Quality verification",text:"A supervisor reviews the work against the checklist and scope; rework is tracked if needed.",icon:SearchCheck},
 {title:"Report & invoice",text:"The client receives the service record and applicable invoice for approved work.",icon:FileCheck2},
];
export default function HowWeWorkPage(){return <>
 <section className="page-hero"><div className="container"><span className="eyebrow">How we work</span><h1>One accountable process, from inquiry to close-out.</h1><p>Clear stages help clients understand what happens next and help our teams deliver the agreed work in an organized way.</p></div></section>
 <section className="section"><div className="container"><SectionTitle eyebrow="Our service workflow" title="Transparent steps. Clear handovers." description="We scale the process to suit the service: an urgent call-out and a long-term maintenance contract may require different planning, but the same focus on clarity and records."/><div className="timeline">{steps.map(({title,text,icon:Icon},i)=><article className="timeline-step" key={title}><div className="timeline-marker"><span>{String(i+1).padStart(2,"0")}</span><Icon size={20}/></div><div className="timeline-copy"><h2>{title}</h2><p>{text}</p></div></article>)}</div></div></section>
 <section className="workflow-bottom"><div className="container"><div><span className="eyebrow">Ready to begin?</span><h2>Start with a clear picture of your site.</h2><p>Send us your requirements and we’ll review the next appropriate step.</p></div><Link className="btn" href="/contact">Request an inspection <ArrowRight size={17}/></Link></div></section>
 <style>{`.timeline{position:relative;display:grid;grid-template-columns:1fr 1fr;column-gap:80px;max-width:950px;margin:50px auto 0}.timeline:before{position:absolute;top:22px;bottom:25px;left:37px;width:1px;background:#c9ddda;content:""}.timeline-step{position:relative;display:grid;grid-template-columns:76px 1fr;gap:12px;padding:0 0 28px}.timeline-marker{z-index:1;width:48px;height:48px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:3px;border:1px solid #c1ddda;background:#fff;color:var(--teal)}.timeline-marker span{font-size:.55rem;font-weight:800}.timeline-marker svg{width:17px;height:17px}.timeline-copy h2{margin:4px 0 5px;color:var(--navy);font-size:1rem}.timeline-copy p{margin:0;color:var(--muted);font-size:.83rem;line-height:1.65}.workflow-bottom{padding:55px 0;background:#eaf4f2}.workflow-bottom .container{display:flex;align-items:center;justify-content:space-between;gap:30px}.workflow-bottom h2{margin:11px 0 7px;color:var(--navy);font-size:2rem;letter-spacing:-.04em}.workflow-bottom p{margin:0;color:var(--muted)}@media(max-width:750px){.timeline{grid-template-columns:1fr;max-width:600px;gap:0}.timeline:before{left:23px}.timeline-step{grid-template-columns:60px 1fr}.timeline-marker{width:48px}.workflow-bottom .container{align-items:flex-start;flex-direction:column}}`}</style>
</>}
