"use client";
import { useEffect,useMemo,useState } from "react";
import { BarChart3,CheckCircle2,Clock3,ExternalLink,FolderKanban,RefreshCw,Search } from "lucide-react";
import { Bar,BarChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis,YAxis } from "recharts";
type Project={id:string;name:string;group:string;total:number;completed:number;active:number;planned:number;cancelled:number;blocked:number;owner:string;tags:string[];updated:string;url:string};
type Payload={organization:string;generatedAt:string;projects:Project[]};
const colors={completed:"#0f9f86",active:"#2563eb",planned:"#f59e0b",cancelled:"#94a3b8",blocked:"#dc2626"};
export default function Home(){
 import PeriodFilter, { PeriodState } from "./components/PeriodFilter";
import { resolvePeriod } from "@/lib/period";

const [period, setPeriod] = useState<PeriodState>({
  dateField: "System.ChangedDate",
  preset: "all",
  month: new Date().toISOString().slice(0, 7),
  from: "",
  to: "",
});

// where you currently build the fetch URL:
const range = resolvePeriod(period.preset, period);
const qs = new URLSearchParams();
if (range) {
  qs.set("dateField", period.dateField);
  qs.set("from", range.from);
  qs.set("to", range.to);
}
const res = await fetch(`/api/your-endpoint?${qs.toString()}`);

// re-fetch whenever period changes:
useEffect(() => { load(); }, [period]);
 const [data,setData]=useState<Payload|null>(null),[error,setError]=useState(""),[loading,setLoading]=useState(true),[query,setQuery]=useState(""),[group,setGroup]=useState("All groups"),[owner,setOwner]=useState("All owners"),[tag,setTag]=useState("All tags");
 async function load(){setLoading(true);setError("");try{const r=await fetch("/api/analytics",{cache:"no-store"});const j=await r.json();if(!r.ok)throw new Error(j.error||"Load failed");setData(j)}catch(e){setError(e instanceof Error?e.message:"Load failed")}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 const projects=data?.projects||[]; const groups=[...new Set(projects.map(x=>x.group))].sort(), owners=[...new Set(projects.map(x=>x.owner))].sort(), tags=[...new Set(projects.flatMap(x=>x.tags))].sort();
 const filtered=useMemo(()=>projects.filter(p=>(!query||`${p.name} ${p.owner} ${p.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()))&&(group==="All groups"||p.group===group)&&(owner==="All owners"||p.owner===owner)&&(tag==="All tags"||p.tags.includes(tag))),[projects,query,group,owner,tag]);
 const total=filtered.reduce((a,p)=>a+p.total,0),completed=filtered.reduce((a,p)=>a+p.completed,0),active=filtered.reduce((a,p)=>a+p.active,0),planned=filtered.reduce((a,p)=>a+p.planned,0),completion=total?Math.round(completed/total*1000)/10:0;
 const chart=groups.map(g=>{const x=filtered.filter(p=>p.group===g);return {group:g,completed:x.reduce((a,p)=>a+p.completed,0),active:x.reduce((a,p)=>a+p.active,0),planned:x.reduce((a,p)=>a+p.planned,0)}});
 return <main className="min-h-screen bg-slate-50"><header className="bg-slate-950 text-white"><div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-4"><div><h1 className="text-xl font-semibold">MESCO DevOps Analytics</h1><p className="text-xs text-slate-400">{data?.organization||"MescoMBDTeam"} • live Azure DevOps data</p></div><button onClick={load} disabled={loading} className="flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 font-medium text-slate-950"><RefreshCw className={`h-4 w-4 ${loading?"animate-spin":""}`}/>Refresh</button></div></header>
 <div className="mx-auto max-w-[1500px] p-6">{error&&<div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}
 <div className="mb-5 grid gap-3 md:grid-cols-5"><div className="relative md:col-span-2"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400"/><input className="w-full rounded-xl border p-2.5 pl-9" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search project, owner or tag"/></div><select className="rounded-xl border px-3" value={group} onChange={e=>setGroup(e.target.value)}><option>All groups</option>{groups.map(x=><option key={x}>{x}</option>)}</select><select className="rounded-xl border px-3" value={owner} onChange={e=>setOwner(e.target.value)}><option>All owners</option>{owners.map(x=><option key={x}>{x}</option>)}</select><select className="rounded-xl border px-3" value={tag} onChange={e=>setTag(e.target.value)}><option>All tags</option>{tags.map(x=><option key={x}>{x}</option>)}</select></div>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{[["Projects",filtered.length,FolderKanban],["Work items",total,BarChart3],["Completed",completed,CheckCircle2],["Active",active,Clock3],["Completion",`${completion}%`,BarChart3]].map(([l,v,I]:any)=><div key={l} className="rounded-2xl border bg-white p-5 shadow-sm"><div className="flex justify-between"><div><p className="text-sm text-slate-500">{l}</p><p className="mt-1 text-3xl font-semibold">{typeof v==='number'?v.toLocaleString():v}</p></div><I className="h-6 w-6 text-cyan-600"/></div></div>)}</div>
 <div className="mt-6 rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-semibold">Work-item status by group</h2><div className="h-80"><ResponsiveContainer><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="group" angle={-15} textAnchor="end" height={70}/><YAxis/><Tooltip/><Bar dataKey="completed" stackId="a" fill={colors.completed}/><Bar dataKey="active" stackId="a" fill={colors.active}/><Bar dataKey="planned" stackId="a" fill={colors.planned}/></BarChart></ResponsiveContainer></div></div>
 <div className="mt-6 overflow-x-auto rounded-2xl border bg-white shadow-sm"><table className="w-full min-w-[1000px] text-left text-sm"><thead className="bg-slate-100 text-xs uppercase text-slate-500"><tr><th className="p-4">Project</th><th>Group</th><th>Owner / task manager</th><th>Tags</th><th>Total</th><th>Completed</th><th>Active</th><th>Planned</th><th>Updated</th><th></th></tr></thead><tbody>{filtered.map(p=><tr key={p.id} className="border-t"><td className="p-4 font-medium">{p.name}</td><td>{p.group}</td><td>{p.owner}</td><td><div className="flex max-w-xs flex-wrap gap-1">{p.tags.slice(0,4).map(t=><span key={t} className="rounded bg-slate-100 px-2 py-1 text-xs">{t}</span>)}</div></td><td>{p.total}</td><td>{p.completed}</td><td>{p.active}</td><td>{p.planned}</td><td>{p.updated==="No work items"?p.updated:new Date(p.updated).toLocaleDateString()}</td><td><a href={p.url} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4"/></a></td></tr>)}</tbody></table></div>
 <p className="mt-4 text-xs text-slate-500">{loading?"Loading live Azure DevOps data...":`Last refreshed ${data?new Date(data.generatedAt).toLocaleString():"-"}`}</p></div></main>;
}
