"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
 useEffect(()=>{console.error("DrainWatch page error",error.digest);},[error.digest]);
 return <div className="error-state"><TriangleAlert size={28}/><span className="eyebrow">Something went wrong</span><h1>We couldn’t load this page.</h1><p>Please try again. If this continues, contact the site administrator.</p><button className="btn" onClick={()=>reset()}><RefreshCw size={16}/> Try again</button><style>{`.error-state{min-height:55vh;display:flex;align-items:center;justify-content:center;flex-direction:column;padding:28px;text-align:center}.error-state>svg{margin-bottom:15px;color:var(--teal)}.error-state h1{margin:12px 0;color:var(--navy);font-size:2rem;letter-spacing:-.04em}.error-state p{max-width:420px;margin:0 0 20px;color:var(--muted);font-size:.9rem}`}</style></div>
}
