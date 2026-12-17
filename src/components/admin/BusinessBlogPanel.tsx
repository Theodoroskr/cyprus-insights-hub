import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BLOG_TAG } from "../../../supabase/functions/_shared/blogRules";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { articlePath } from "@/lib/articleUrl";

export function BusinessBlogPanel(){
  const qc=useQueryClient();
  const [edit,setEdit]=useState<{id:string;title:string;summary:string;body:string}|null>(null);
  const invalidate=()=>{qc.invalidateQueries({queryKey:["blog-editor"]});qc.invalidateQueries({queryKey:["business-blog"]});qc.invalidateQueries({queryKey:["editorial-articles"]});qc.invalidateQueries({queryKey:["article"]});};
  const q=useQuery({queryKey:["blog-editor"],queryFn:async()=>{
    const [a,s,r]=await Promise.all([
      supabase.from("cna_articles").select("id,title,summary,body_markdown,status,tags,published_at").contains("tags",[BLOG_TAG]).order("created_at",{ascending:false}).limit(30),
      supabase.from("blog_draft_state").select("paused,pause_reason,lease_until").eq("id",true).single(),
      supabase.from("blog_draft_runs").select("week,topic,status,error").order("week",{ascending:false}).limit(8),
    ]);if(a.error||s.error||r.error)throw a.error||s.error||r.error;return{articles:a.data??[],state:s.data,runs:r.data??[]};
  }});
  const action=useMutation({mutationFn:async(action:"run"|"pause"|"resume")=>{
    const {data,error}=await supabase.functions.invoke("generate-blog-draft",{body:{action}});if(error)throw error;if(data?.error)throw new Error(data.error);return data;
  },onSuccess:data=>{invalidate();toast.success(data?.skipped??"Blog drafting updated");},onError:e=>{invalidate();toast.error(e.message);}});
  const save=useMutation({mutationFn:async(publish:boolean)=>{
    if(!edit?.title.trim()||!edit.summary.trim()||!edit.body.trim())throw new Error("Add a headline, summary and article text");
    const {error}=await supabase.from("cna_articles").update({title:edit.title.trim(),seo_title:edit.title.trim().slice(0,65),summary:edit.summary.trim(),body_markdown:edit.body.trim(),...(publish?{status:"published" as const,published_at:new Date().toISOString()}: {})}).eq("id",edit.id).contains("tags",[BLOG_TAG]);if(error)throw error;
  },onSuccess:()=>{invalidate();setEdit(null);toast.success("Article saved");},onError:e=>toast.error(e.message)});
  return <section className="space-y-5"><h2 className="font-serif text-2xl font-bold">Cyprus Business Blog</h2>
    <p className="text-sm text-muted-foreground">One AI-assisted draft each Monday at 07:00 UTC, rotating regulations, market trends and startup guides. Review sources and claims, then publish. Never automatically published.</p>
    {q.isLoading&&<p role="status">Loading blog editorial tools…</p>}{q.isError&&<p role="alert">Blog tools could not load. <Button onClick={()=>q.refetch()}>Try again</Button></p>}
    {q.data&&<><p role="status">{q.data.state?.paused?`Drafting paused: ${q.data.state.pause_reason}`:"Weekly drafting enabled"}</p>
      <div className="flex flex-wrap gap-3"><Button disabled={action.isPending||q.data.state?.paused} onClick={()=>action.mutate("run")}>{action.isPending?"Updating…":"Prepare this week's draft"}</Button><Button variant="outline" disabled={action.isPending} onClick={()=>action.mutate(q.data.state?.paused?"resume":"pause")}>{q.data.state?.paused?"Resume weekly drafts":"Pause weekly drafts"}</Button><Link to="/blog" className="underline self-center">View blog</Link></div>
      <p className="text-xs text-muted-foreground">Generation uses AI credits. Each week is attempted once, including failed attempts. Resume allows future weeks, not a repeat of a failed week.</p>
      <h3 className="font-semibold">Recent blog articles · latest 30</h3>
      {!q.data.articles.length&&<p>No drafts yet. Prepare this week's first draft.</p>}
      {q.data.articles.map(a=><div key={a.id} className="border-b py-3 flex flex-wrap justify-between gap-3"><div><p className="font-serif font-bold">{a.title}</p><p className="text-xs text-muted-foreground">{a.status} · {a.tags?.filter(t=>t!==BLOG_TAG).join(" · ")}</p></div><div className="flex gap-3"><Button variant="outline" onClick={()=>setEdit({id:a.id,title:a.title,summary:a.summary??"",body:a.body_markdown??""})}>Review & edit</Button>{a.status==="published"&&<Link to={articlePath(a.id,a.title)} className="underline self-center">Read</Link>}</div></div>)}
      <h3 className="font-semibold">Recent drafting runs</h3>{q.data.runs.map(r=><p key={r.week} className="text-sm">{r.week} · {r.topic} · {r.status}{r.error&&` — ${r.error}`}</p>)}
    </>}
    <Dialog open={!!edit} onOpenChange={o=>{if(!o&&!save.isPending)setEdit(null);}}><DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>Review blog article</DialogTitle></DialogHeader>{edit&&<div className="space-y-4"><p className="text-sm text-muted-foreground">Check every claim against the source links before publishing. Publication also adds the story to the Cyprus news feed.</p><label className="block text-sm">Headline<Input value={edit.title} onChange={e=>setEdit({...edit,title:e.target.value})}/></label><label className="block text-sm">Summary<Textarea value={edit.summary} onChange={e=>setEdit({...edit,summary:e.target.value})}/></label><label className="block text-sm">Article text & source links (Markdown)<Textarea rows={16} value={edit.body} onChange={e=>setEdit({...edit,body:e.target.value})}/></label><div className="flex gap-3"><Button variant="outline" disabled={save.isPending} onClick={()=>save.mutate(false)}>Save edits</Button><Button disabled={save.isPending} onClick={()=>{if(window.confirm("Have you verified the sources and approved this article for publication?"))save.mutate(true);}}>Approve & publish</Button></div></div>}</DialogContent></Dialog>
  </section>;
}
