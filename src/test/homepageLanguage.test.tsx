import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { EditorsNote } from "@/components/broadsheet/EditorsNote";
import { MostRead } from "@/components/broadsheet/BroadsheetExtras";
import { SectionHeadlines } from "@/components/home/SectionHeadlines";
import { localizeStory } from "@/lib/localizeStory";
import { articlePath } from "@/lib/articleUrl";

const { rpc, from } = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, from } }));
const id = "aabbccdd-1234-1234-1234-aabbccddeeff";
const story = { id, title: "Cyprus bank profits rise", title_el: "Αυξάνονται τα κέρδη της τράπεζας", vertical: "fintech", published_at: null };
function mount(node: React.ReactNode, lang: string) {
  return render(<MemoryRouter initialEntries={[`/?lang=${lang}`]}><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{node}</QueryClientProvider></MemoryRouter>);
}
beforeEach(() => {
  cleanup(); localStorage.clear(); vi.clearAllMocks();
  rpc.mockResolvedValue({ data: [{ article_id: id, title: story.title }], error: null });
  const chain = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), in: vi.fn().mockResolvedValue({ data: [story], error: null }) };
  from.mockReturnValue(chain);
});
describe("homepage translated story lists", () => {
  it("Most Read uses Greek text but preserves the English article address and Greek reading language", async () => {
    mount(<MostRead exclude={new Set()} />, "el");
    const link = await screen.findByRole("link", { name: story.title_el });
    expect(link).toHaveAttribute("href", articlePath(id, story.title) + "?lang=el");
    expect(rpc).toHaveBeenCalledWith("get_most_read_articles", { _limit: 15 });
  });
  it("Most Read keeps English text and address when English is selected", async () => {
    mount(<MostRead exclude={new Set()} />, "en");
    expect(await screen.findByRole("link", { name: story.title })).toHaveAttribute("href", articlePath(id, story.title));
  });
  it("Most Read falls back to the original headline when no Greek translation exists", async () => {
    from().in.mockResolvedValue({ data: [{ ...story, title_el: null }], error: null });
    mount(<MostRead exclude={new Set()} />, "el");
    expect(await screen.findByRole("link", { name: story.title })).toHaveAttribute("href", articlePath(id, story.title));
  });
  it("lower-section links retain the original slug while opening the Greek story", () => {
    mount(<SectionHeadlines stories={[localizeStory(story, "el")]} />, "el");
    expect(screen.getByRole("link", { name: new RegExp(story.title_el) })).toHaveAttribute("href", articlePath(id, story.title) + "?lang=el");
  });
});

it("the English editorial note retains the selected section and newsroom anchor", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(["editorial-note", "cy"], { title: "Today", body: "Note", note_date: "2026-12-20", story_ids: [] });
  render(<MemoryRouter initialEntries={["/?lang=el&section=b"]}><QueryClientProvider client={client}><EditorsNote edition="cy" /></QueryClientProvider></MemoryRouter>);
  expect(await screen.findByRole("link", { name: "Διαβάστε το στα αγγλικά →" })).toHaveAttribute("href", "/?lang=en&section=b#newsroom");
});
