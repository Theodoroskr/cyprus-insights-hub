import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { describe, expect, it, vi, beforeEach } from "vitest";
const { calls, answer } = vi.hoisted(()=>({calls:[] as unknown[][],answer:{data:[],count:0,error:null as null|{message:string}}}));
vi.mock("@/integrations/supabase/client",()=>({supabase:{from:(table:string)=>{calls.push(["from",table]);const chain:Record<string,unknown>={};for(const method of ["select","eq","contains","lte","is","order","range"])chain[method]=(...args:unknown[])=>{calls.push([method,...args]);return chain;};chain.then=(resolve:(a:unknown)=>unknown)=>Promise.resolve(answer).then(resolve);return chain;}}}));
vi.mock("@/components/TopNavigation",()=>({TopNavigation:()=>null}));
vi.mock("@/components/Footer",()=>({Footer:()=>null}));
vi.mock("@/components/SearchResults",()=>({SearchResults:()=>null}));
import BusinessBlogPage from "@/pages/BusinessBlogPage";
function open(path:string){const client=new QueryClient({defaultOptions:{queries:{retry:false}}});return render(<HelmetProvider><QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}><BusinessBlogPage/></MemoryRouter></QueryClientProvider></HelmetProvider>);}
beforeEach(()=>{calls.length=0;answer.error=null;});
describe("public blog data rules",()=>{
 it("only requests published Cyprus blog articles and excludes future/unreviewable records",async()=>{
  open("/blog?topic=startup-guides");await screen.findByText(/Our first guides are being prepared/);
  expect(calls).toContainEqual(["eq","status","published"]);
  expect(calls).toContainEqual(["contains","edition",["cy"]]);
  expect(calls).toContainEqual(["contains","tags",["Cyprus business blog"]]);
  expect(calls).toContainEqual(["contains","tags",["Startup guides"]]);
  expect(calls).toContainEqual(["is","quality_flag",null]);
  expect(calls.some(c=>c[0]==="lte"&&c[1]==="published_at")).toBe(true);
 });
 it("shows failed requests rather than pretending the blog is empty",async()=>{
  answer.error={message:"Unavailable"};open("/blog");expect(await screen.findByRole("alert")).toHaveTextContent("Articles could not load");
 });
});
