"use client";

import { useMemo, useState } from "react";
import { Search, Save, LoaderCircle, Filter } from "lucide-react";

export type ManagedInquiry={id:string;inquiry_number:string;contact_name:string;organization_name:string;email:string;phone:string;property_type:string;property_location:string;service_type:string;status:string;created_at:string;follow_up_at:string|null};
const stages=[
 ["new","New"],["contacted","Contacted"],["inspection_scheduled","Inspection scheduled"],["inspection_completed","Inspection completed"],["quotation_prepared","Quotation prepared"],["quotation_sent","Quotation sent"],["approved","Approved"],["rejected","Rejected"],["converted","Converted"],
] as const;
export function InquiryManagement({inquiries}:{inquiries:ManagedInquiry[]}){
 const [query,setQuery]=useState("");const [stage,setStage]=useState("all");const [busy,setBusy]=useState<string|null>(null);const [errors,setErrors]=useState<Record<string,string>>({});const [saved,setSaved]=useState<Record<string,boolean>>({});
 const filtered=useMemo(()=>inquiries.filter((item)=>{
  const matchStage=stage==="all"||item.status===stage;
  const term=query.trim().toLowerCase();
  const matchText=!term||[item.inquiry_number,item.contact_name,item.organization_name,item.email,item.phone,item.service_type,item.property_location].some((value)=>value?.toLowerCase().includes(term));
  return matchStage&&matchText;
 }),[inquiries,query,stage]);
 async function update(form:HTMLFormElement,id:string){
  setBusy(id);setErrors((current)=>({...current,[id]:""}));setSaved((current)=>({...current,[id]:false}));
  const data=new FormData(form);const followLocal=String(data.get("follow_up_at")||"");
  try{
   const response=await fetch("/api/admin/inquiries",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,status:data.get("status"),follow_up_at:followLocal?new Date(followLocal).toISOString():null})});
   const result=await response.json();if(!response.ok)throw new Error(result.error||"Update failed.");
   setSaved((current)=>({...current,[id]:true}));window.location.reload();
  }catch(error){setErrors((current)=>({...current,[id]:error instanceof Error?error.message:"Unable to update."}));}
  finally{setBusy(null);}
 }
 return <>
  <div className="inquiry-filters"><label className="inquiry-search"><Search size={17}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search reference, company, contact or service" aria-label="Search inquiries"/></label><label className="stage-filter"><Filter size={16}/><select value={stage} onChange={(event)=>setStage(event.target.value)} aria-label="Filter by status"><option value="all">All stages</option>{stages.map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label><span>{filtered.length} of {inquiries.length} inquiries</span></div>
  <div className="inquiries-table-wrap"><table className="inquiries-table"><thead><tr><th>Inquiry / received</th><th>Contact & organization</th><th>Property / service</th><th>Pipeline stage</th><th>Follow-up reminder</th><th>Update</th></tr></thead><tbody>{filtered.map((item)=><tr key={item.id}><td><strong className="inquiry-ref">{item.inquiry_number}</strong><small>{new Date(item.created_at).toLocaleDateString("en")}</small></td><td><strong>{item.contact_name}</strong><small>{item.organization_name}</small><a href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a><a href={`tel:${encodeURIComponent(item.phone)}`}>{item.phone}</a></td><td><strong>{item.service_type}</strong><small>{item.property_type} · {item.property_location}</small></td><td colSpan={3}><form className="inquiry-update" onSubmit={(event)=>{event.preventDefault();void update(event.currentTarget,item.id);}}><select name="status" defaultValue={item.status} aria-label={`Pipeline stage for ${item.inquiry_number}`}>{stages.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><input aria-label={`Follow-up date for ${item.inquiry_number}`} type="datetime-local" name="follow_up_at" defaultValue={item.follow_up_at?new Date(item.follow_up_at).toISOString().slice(0,16):""}/><button className="save-inquiry" type="submit" disabled={busy===item.id}>{busy===item.id?<LoaderCircle className="spin" size={15}/>:<Save size={15}/>}<span>Save</span></button>{errors[item.id]&&<small className="update-error">{errors[item.id]}</small>}{saved[item.id]&&<small className="update-saved">Saved</small>}</form></td></tr>)}</tbody></table>{filtered.length===0&&<div className="inquiry-empty">No inquiries match these filters.</div>}</div>
  <style>{`.inquiry-filters{display:flex;align-items:center;gap:12px;margin:0 0 16px}.inquiry-filters>span{margin-left:auto;color:#829098;font-size:.72rem}.inquiry-search,.stage-filter{min-height:40px;display:flex;align-items:center;gap:8px;padding:0 11px;border:1px solid #dfe6e7;background:white;color:#829198}.inquiry-search{flex:1;max-width:470px}.inquiry-search input,.stage-filter select{width:100%;border:0;outline:0;background:transparent;color:#435761;font-size:.77rem}.stage-filter select{min-width:130px}.inquiries-table-wrap{overflow-x:auto;border:1px solid #e2e8e8;background:white}.inquiries-table{min-width:1060px}.inquiries-table td>strong,.inquiries-table td>small,.inquiries-table td>a{display:block}.inquiries-table td>strong{color:#344d5a;font-size:.75rem}.inquiries-table td>small,.inquiries-table td>a{margin-top:4px;color:#788890;font-size:.67rem}.inquiries-table td>a:hover{color:var(--teal)}.inquiry-ref{color:var(--teal)!important}.inquiry-update{position:relative;display:grid;grid-template-columns:175px 185px 70px;gap:7px;align-items:center}.inquiry-update select,.inquiry-update input{height:34px;min-width:0;padding:0 7px;border:1px solid #dfe5e5;background:white;color:#425761;font-size:.67rem}.save-inquiry{height:34px;display:flex;align-items:center;justify-content:center;gap:5px;border:0;background:var(--navy);color:white;cursor:pointer;font-size:.67rem}.save-inquiry:disabled{opacity:.65}.update-error,.update-saved{grid-column:1/-1}.update-error{color:#a33229}.update-saved{color:#17756c}.inquiry-empty{padding:45px;color:#788890;text-align:center;font-size:.85rem}.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(max-width:700px){.inquiry-filters{align-items:stretch;flex-direction:column}.inquiry-search{max-width:none;min-height:44px}.stage-filter{min-height:42px}.inquiry-filters>span{margin:0}}`}</style>
 </>;
}
