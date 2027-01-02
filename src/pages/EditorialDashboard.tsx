import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Shield, TrendingUp, Building2, Globe, Cpu,
  CheckCircle, Archive, FileEdit, Eye, Clock,
  Search, Filter, RefreshCw, ChevronLeft, ChevronRight,
  AlertTriangle, Users, Image, ShieldCheck, Rss,
  ExternalLink, Loader2, Send,
  GraduationCap, Megaphone, Star, Flag, Plus, Pencil,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { HIGHLIGHT_HOURS, highlightUntil, isHighlighted } from "@/lib/highlight";
import { formatDistanceToNow } from "date-fns";
import { SubscribersPanel } from "@/components/admin/SubscribersPanel";
import { NewsletterPanel } from "@/components/admin/NewsletterPanel";
import { BodyImageButton } from "@/components/admin/BodyImageButton";
import { BannersPanel } from "@/components/admin/BannersPanel";
import { BusinessBlogPanel } from "@/components/admin/BusinessBlogPanel";
import { DirectoryArticlesPanel } from "@/components/admin/DirectoryArticlesPanel";
import { ResourcesPanel } from "@/components/admin/ResourcesPanel";
import { ContentHealthPanel } from "@/components/admin/ContentHealthPanel";
import { ReviewQueuePanel } from "@/components/admin/ReviewQueuePanel";
import { AcademyPanel } from "@/components/admin/AcademyPanel";
import { OpenDataSourcesPanel } from "@/components/admin/OpenDataSourcesPanel";
import { IntegrityPanel } from "@/components/admin/IntegrityPanel";
import { MastercardAdminPanel } from "@/components/admin/MastercardAdminPanel";
import { FacebookAutopostPanel } from "@/components/admin/FacebookAutopostPanel";
import { LinkedInAutopostPanel } from "@/components/admin/LinkedInAutopostPanel";
import { DataPostsCard } from "@/components/admin/DataPostsCard";
import { CompliancePostsCard } from "@/components/admin/CompliancePostsCard";
import { AnnouncementsPanel } from "@/components/admin/AnnouncementsPanel";
import { CompliancePanel } from "@/components/admin/CompliancePanel";
import { CountryRiskPillarsPanel } from "@/components/admin/CountryRiskPillarsPanel";
import { TourismPanel } from "@/components/admin/TourismPanel";
import { FundingPanel } from "@/components/admin/FundingPanel";
import { VenuesPanel } from "@/components/admin/VenuesPanel";
import { JobsPanel } from "@/components/admin/JobsPanel";
import { MarketplacePanel } from "@/components/admin/MarketplacePanel";
import { NewStoryDialog } from "@/components/admin/NewStoryDialog";
import { SourceFormDialog } from "@/components/admin/SourceFormDialog";
import { videoEmbed, videoProblem } from "@/lib/videoEmbed";
import { Checkbox } from "@/components/ui/checkbox";
import type { Database } from "@/integrations/supabase/types";

type Article = Database["public"]["Tables"]["cna_articles"]["Row"];
type ContentSource = Database["public"]["Tables"]["content_sources"]["Row"];
type ArticleStatus = Database["public"]["Enums"]["article_status"];
type ArticleVertical = Database["public"]["Enums"]["article_vertical"];

const VERTICAL_CONFIG: Record<ArticleVertical, { label: string; icon: typeof Shield; color: string }> = {
  compliance: { label: "Compliance", icon: Shield, color: "bg-blue-100 text-blue-800 border-blue-200" },
  fintech: { label: "FinTech", icon: TrendingUp, color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  sme: { label: "SME", icon: Building2, color: "bg-amber-100 text-amber-800 border-amber-200" },
  general: { label: "General", icon: Globe, color: "bg-muted text-muted-foreground border-border" },
  regtech: { label: "RegTech", icon: Cpu, color: "bg-purple-100 text-purple-800 border-purple-200" },
  tourism: { label: "Tourism", icon: Globe, color: "bg-tourism/15 text-tourism border-tourism/20" },
  energy: { label: "Energy", icon: Globe, color: "bg-energy/15 text-energy border-energy/20" },
};

const STATUS_CONFIG: Record<ArticleStatus, { label: string; icon: typeof Clock; color: string }> = {
  draft: { label: "Draft", icon: Clock, color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  published: { label: "Published", icon: CheckCircle, color: "bg-green-100 text-green-800 border-green-200" },
  archived: { label: "Archived", icon: Archive, color: "bg-muted text-muted-foreground border-border" },
};

const PAGE_SIZE = 12;

/** Tall enough to show the whole story text (up to 40 lines, then it scrolls). */
const bodyRows = (t?: string | null) => {
  const lines = (t ?? "").split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 110)), 0);
  return Math.min(40, Math.max(12, lines + 1));
};

const REG_SOURCES = ["cysec", "cbc", "icpac", "bar", "cifa"] as const;

function RegulatoryPanel() {
  const [syncing, setSyncing] = useState<string | null>(null);

  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ["regulatory-stats"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("regulated_entities")
        .select("source, status, matched_company_id");
      if (error) throw error;
      const bySource: Record<string, { total: number; matched: number; active: number }> = {};
      for (const row of data || []) {
        if (!bySource[row.source]) bySource[row.source] = { total: 0, matched: 0, active: 0 };
        bySource[row.source].total++;
        if (row.matched_company_id) bySource[row.source].matched++;
        if (row.status === "active") bySource[row.source].active++;
      }
      return bySource;
    },
  });

  const { data: recentEntities } = useQuery({
    queryKey: ["regulatory-recent"],
    queryFn: async () => {
      const { data } = await supabase
        .from("regulated_entities")
        .select("id, source, entity_name, license_type, status, matched_company_id, updated_at")
        .order("updated_at", { ascending: false })
        .limit(20);
      return data || [];
    },
  });

  const triggerScrape = async (source: string) => {
    setSyncing(source);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-regulators", {
        body: { source },
      });
      if (error) throw error;
      toast.success(`Sync complete: ${JSON.stringify(data?.results || {})}`);
      refetch();
    } catch (err) {
      toast.error(`Sync failed: ${(err as Error).message}`);
    } finally {
      setSyncing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-serif font-bold text-foreground mb-1">Regulated Entity Registry</h2>
        <p className="text-sm text-muted-foreground">Scraped from CySEC, CBC, ICPAC, Bar Association, and CIFA public registers</p>
      </div>

      {/* Source Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {REG_SOURCES.map((src) => {
          const s = stats?.[src];
          return (
            <div key={src} className="bento-card text-center">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-1">{src.toUpperCase()}</p>
              <p className="text-2xl font-bold text-foreground">{s?.total || 0}</p>
              <p className="text-[10px] text-muted-foreground">
                {s?.matched || 0} matched · {s?.active || 0} active
              </p>
            </div>
          );
        })}
      </div>

      {/* Sync Buttons */}
      <div className="flex flex-wrap gap-2">
        {[...REG_SOURCES, "all" as const].map((source) => (
          <Button
            key={source}
            size="sm"
            variant="outline"
            onClick={() => triggerScrape(source)}
            disabled={syncing !== null}
            className="gap-1.5"
          >
            {syncing === source && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
            Sync {source === "all" ? "All Sources" : source.toUpperCase()}
          </Button>
        ))}
      </div>

      {/* Recent Entities */}
      <div>
        <h3 className="font-semibold text-foreground mb-3">Recent Entities</h3>
        <div className="space-y-2">
          {(recentEntities || []).map((e: any) => (
            <div key={e.id} className="flex items-center gap-3 p-3 border border-border rounded-lg bg-card">
              <Badge variant="outline" className="text-[10px] uppercase">{e.source}</Badge>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground text-sm truncate">{e.entity_name}</p>
                <p className="text-[10px] text-muted-foreground">{e.license_type}</p>
              </div>
              <Badge variant="outline" className={`text-[10px] ${e.status === "active" ? "border-emerald-300 text-emerald-700" : "border-amber-300 text-amber-700"}`}>
                {e.status}
              </Badge>
              {e.matched_company_id && (
                <Badge variant="secondary" className="text-[10px]">Matched</Badge>
              )}
            </div>
          ))}
          {(!recentEntities || recentEntities.length === 0) && !isLoading && (
            <p className="text-sm text-muted-foreground text-center py-8">No regulated entities yet. Run a sync to populate.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function SourcesPanel() {
  const queryClient = useQueryClient();
  const [scrapingSlug, setScrapingSlug] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ContentSource | null>(null);
  const [filter, setFilter] = useState("");

  const { data: sources, isLoading } = useQuery({
    queryKey: ["content-sources"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_sources")
        .select("*")
        .order("category", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const triggerScrape = async (slug: string) => {
    setScrapingSlug(slug);
    try {
      const { data, error } = await supabase.functions.invoke("scrape-sources", { body: { slug } });
      if (error) throw error;
      if (data?.total_found === undefined) toast.info(data?.message || "Nothing to collect from this source yet.");
      else toast.success(`Found ${data.total_found} articles, ingested ${data.total_ingested} new.`);
      queryClient.invalidateQueries({ queryKey: ["content-sources"] });
    } catch (e: any) {
      toast.error(e.message || "Scrape failed");
    } finally {
      setScrapingSlug(null);
    }
  };

  const triggerAll = async () => {
    setScrapingSlug("__all__");
    try {
      const { data, error } = await supabase.functions.invoke("scrape-sources", { body: {} });
      if (error) throw error;
      toast.success(`${data.sources_scraped} sources scraped. ${data.total_found} found, ${data.total_ingested} ingested.`);
      queryClient.invalidateQueries({ queryKey: ["content-sources"] });
    } catch (e: any) {
      toast.error(e.message || "Scrape failed");
    } finally {
      setScrapingSlug(null);
    }
  };

  const openNew = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (s: ContentSource) => { setEditing(s); setFormOpen(true); };

  // Greece sources first by edition, then Cyprus/EU/Global, then anything else.
  const groupOf = (s: ContentSource) =>
    s.country === "GR" ? "greece" : s.country === "INT" ? "international" : ["cyprus", "eu", "global"].includes(s.category) ? s.category : "other";
  const groups = [
    { key: "cyprus", title: "🏛 Cyprus — Regulators, Government & Companies" },
    { key: "eu", title: "🇪🇺 EU — Strategic Layer" },
    { key: "global", title: "🌍 Global Institutional" },
    { key: "international", title: "🌐 International edition" },
    { key: "greece", title: "🇬🇷 Greece edition" },
    { key: "other", title: "Other Cyprus sources" },
  ];

  const q = filter.trim().toLowerCase();
  const shown = (sources || []).filter((s) => !q || `${s.name} ${s.url}${s.scrape_path} ${s.category}`.toLowerCase().includes(q));
  const neverScraped = sources?.filter((s) => s.active && s.access_status === "active" && !s.last_scraped_at).length || 0;
  const awaiting = sources?.filter((s) => s.access_status !== "active").length || 0;
  const stale = sources?.filter((s) => {
    if (!s.active || !s.last_scraped_at) return false;
    return Date.now() - new Date(s.last_scraped_at).getTime() > s.scrape_interval_hours * 60 * 60 * 1000 * 2;
  }).length || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-serif font-bold text-foreground mb-1">Content Sources</h2>
          <p className="text-sm text-muted-foreground">
            {sources?.length || 0} sources · {neverScraped > 0 && <span className="text-amber-600">{neverScraped} never scraped · </span>}
            {awaiting > 0 && <span>{awaiting} awaiting permission · </span>}
            {stale > 0 && <span className="text-amber-600">{stale} overdue</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find a source…" className="h-8 w-48" aria-label="Find a source" />
          <Button size="sm" variant="outline" onClick={openNew} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" /> Add source
          </Button>
          <Button size="sm" onClick={triggerAll} disabled={!!scrapingSlug} className="gap-1.5">
            {scrapingSlug === "__all__" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Scrape All
          </Button>
        </div>
      </div>

      <SourceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        source={editing}
        allSources={sources || []}
        onSaved={(slug, collect) => { if (collect) toast.info("Use the refresh button on its row to collect now.", { duration: 6000 }); }}
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Loading sources…</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">No sources match.</p>
      ) : (
        groups.map(({ key, title }) => {
          const group = shown.filter((s) => groupOf(s) === key);
          if (group.length === 0) return null;
          return (
            <div key={key}>
              <h3 className="font-semibold text-foreground mb-3 text-sm">{title} <span className="text-muted-foreground font-normal">({group.length})</span></h3>
              <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
                {group.map((source) => {
                  const collectable = source.active && source.access_status === "active";
                  const isOverdue = collectable && source.last_scraped_at &&
                    Date.now() - new Date(source.last_scraped_at).getTime() > source.scrape_interval_hours * 60 * 60 * 1000 * 2;
                  return (
                    <div key={source.id} className={`flex items-center gap-3 px-4 py-3 bg-card ${!collectable ? "opacity-60" : ""}`}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm text-foreground truncate">{source.name}</span>
                          <Badge variant="outline" className="text-[10px] uppercase tracking-wider shrink-0">{source.target_vertical}</Badge>
                          {source.auto_publish && <Badge variant="outline" className="text-[10px] shrink-0">Auto-publish</Badge>}
                          {!source.active && <Badge variant="secondary" className="text-[10px]">Paused</Badge>}
                          {source.access_status !== "active" && <Badge variant="secondary" className="text-[10px]">Awaiting permission</Badge>}
                        </div>
                        <a href={`${source.url}${source.scrape_path}`} target="_blank" rel="noopener noreferrer"
                          className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 mt-0.5 truncate">
                          <ExternalLink className="h-2.5 w-2.5 shrink-0" />{source.url}{source.scrape_path}
                        </a>
                        {source.last_error && collectable && (
                          <p className="text-[11px] text-destructive mt-0.5 truncate" title={source.last_error}>Last problem: {source.last_error}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        {source.last_scraped_at ? (
                          <span className={`text-[11px] flex items-center gap-1 ${isOverdue ? "text-amber-600" : "text-muted-foreground"}`}>
                            {isOverdue ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle className="h-3 w-3 text-green-600" />}
                            {formatDistanceToNow(new Date(source.last_scraped_at), { addSuffix: true })}
                          </span>
                        ) : (
                          <span className="text-[11px] text-amber-600 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" /> Never scraped
                          </span>
                        )}
                      </div>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 shrink-0" aria-label={`Edit ${source.name}`}
                        onClick={() => openEdit(source)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 shrink-0" aria-label={`Collect ${source.name} now`}
                        disabled={!!scrapingSlug || !collectable}
                        onClick={() => triggerScrape(source.slug)}>
                        {scrapingSlug === source.slug ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

const EditorialDashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [activePanel, setActivePanel] = useState<"blog" | "articles" | "subscribers" | "newsletter" | "banners" | "regulatory" | "sources" | "directory" | "resources" | "health" | "review" | "realestate" | "mastercard" | "facebook" | "linkedin" | "academy" | "announcements" | "compliance" | "tourism" | "funding" | "venues" | "marketplace" | "jobs">(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    return tab === "blog" ? "blog" : tab === "newsletter" ? "newsletter" : tab === "sources" ? "sources" : tab === "open-data" ? "realestate" : tab === "mastercard" ? "mastercard" : tab === "facebook" ? "facebook" : tab === "linkedin" ? "linkedin" : tab === "academy" ? "academy" : tab === "announcements" ? "announcements" : tab === "compliance" ? "compliance" : tab === "tourism" ? "tourism" : tab === "funding" ? "funding" : tab === "venues" ? "venues" : tab === "marketplace" ? "marketplace" : tab === "jobs" ? "jobs" : "articles";
  });
  const [statusFilter, setStatusFilter] = useState<ArticleStatus | "all">("all");
  const [verticalFilter, setVerticalFilter] = useState<ArticleVertical | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  // Greece-related label: stories to present on BusinessHub.gr later
  const [greeceOnly, setGreeceOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [editForm, setEditForm] = useState<Partial<Article>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [newStoryOpen, setNewStoryOpen] = useState(false);
  const [newStoryPreset, setNewStoryPreset] = useState<{ edition: "cy" | "gr"; kind: "story" | "press_release" }>({ edition: "cy", kind: "story" });

  // Check admin role
  const { data: isAdmin, isLoading: roleLoading } = useQuery({
    queryKey: ["admin-check", user?.id],
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      return !!data;
    },
    enabled: !!user,
  });

  // Fetch articles (admins see all statuses via RLS)
  const { data: articlesData, isLoading } = useQuery({
    queryKey: ["editorial-articles", statusFilter, verticalFilter, searchQuery, greeceOnly, page],
    queryFn: async () => {
      let query = supabase
        .from("cna_articles")
        .select("*", { count: "exact" })
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

      if (statusFilter !== "all") query = query.eq("status", statusFilter);
      if (verticalFilter !== "all") query = query.eq("vertical", verticalFilter);
      if (searchQuery.trim()) query = query.ilike("title", `%${searchQuery}%`);
      if (greeceOnly) query = query.eq("greece_related", true);

      const { data, count, error } = await query;
      if (error) throw error;
      return { articles: data ?? [], total: count ?? 0 };
    },
    enabled: isAdmin === true,
  });

  const articles = articlesData?.articles ?? [];
  const totalPages = Math.ceil((articlesData?.total ?? 0) / PAGE_SIZE);

  // Status mutation
  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ArticleStatus }) => {
      const updates: { status: ArticleStatus; published_at?: string } = { status };
      if (status === "published") updates.published_at = new Date().toISOString();
      const { error } = await supabase.from("cna_articles").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["editorial-articles"] });
      toast.success(`Article has been ${status} successfully.`);
    },
    onError: (err) => toast.error((err as Error).message),
  });

  // Held by the quality check: readers see the story only after an editor releases it
  const releaseMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("cna_articles").update({ quality_flag: null }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["editorial-articles"] });
      toast.success("Story released to readers.");
    },
    onError: (err) => toast.error((err as Error).message),
  });

  // Highlight: keep a published story at the top of the homepage for a few hours
  const highlightMutation = useMutation({
    mutationFn: async ({ id, hours }: { id: string; hours: number | null }) => {
      const featured_until = hours ? highlightUntil(hours) : null;
      const { error } = await supabase.from("cna_articles").update({ featured_until }).eq("id", id);
      if (error) throw error;
      return hours;
    },
    onSuccess: (hours) => {
      queryClient.invalidateQueries({ queryKey: ["editorial-articles"] });
      queryClient.invalidateQueries({ queryKey: ["blended-homepage-news"] });
      toast.success(hours ? `Story highlighted at the top of the homepage for ${hours} hour${hours > 1 ? "s" : ""}.` : "Highlight removed.");
    },
    onError: (err) => toast.error((err as Error).message),
  });

  // Greece-related label on/off (editors correct the automatic label)
  const greeceMutation = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: boolean }) => {
      const { error } = await supabase.from("cna_articles").update({ greece_related: value }).eq("id", id);
      if (error) throw error;
      return value;
    },
    onSuccess: (value) => {
      queryClient.invalidateQueries({ queryKey: ["editorial-articles"] });
      toast.success(value ? "Labelled Greece-related — kept for BusinessHub.gr." : "Greece-related label removed.");
    },
    onError: (err) => toast.error((err as Error).message),
  });

  // Edit mutation
  const editMutation = useMutation({
    mutationFn: async (updates: Partial<Article> & { id: string }) => {
      const { id, reading_minutes: _rm, clipping_search_text: _cs, clipping_headline_text: _ch, ...rest } = updates as typeof updates & { reading_minutes?: number }; // generated columns, never written
      const { error } = await supabase.from("cna_articles").update(rest).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["editorial-articles"] });
      setEditingArticle(null);
      toast.success("Article updated successfully.");
    },
    onError: (err) => toast.error((err as Error).message),
  });

  // Bulk status mutation
  const bulkStatusMutation = useMutation({
    mutationFn: async ({ ids, status }: { ids: string[]; status: ArticleStatus }) => {
      const updates: { status: ArticleStatus; published_at?: string } = { status };
      if (status === "published") updates.published_at = new Date().toISOString();
      const { error } = await supabase.from("cna_articles").update(updates).in("id", ids);
      if (error) throw error;
    },
    onSuccess: (_, { ids, status }) => {
      queryClient.invalidateQueries({ queryKey: ["editorial-articles"] });
      setSelectedIds(new Set());
      toast.success(`${ids.length} article(s) ${status} successfully.`);
    },
    onError: (err) => toast.error((err as Error).message),
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === articles.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(articles.map((a) => a.id)));
    }
  };

  const openEditor = (article: Article) => {
    setEditingArticle(article);
    setEditForm({
      title: article.title,
      summary: article.summary,
      vertical: article.vertical,
      image_url: article.image_url,
      video_url: article.video_url,
      what_happened: article.what_happened,
      why_it_matters: article.why_it_matters,
      what_to_do: article.what_to_do,
      tags: article.tags,
      body_markdown: article.body_markdown,
      body_el: article.body_el,
    });
  };

  const saveEdit = () => {
    if (!editingArticle) return;
    editMutation.mutate({ id: editingArticle.id, ...editForm });
  };

  // Guard: loading / not admin
  if (roleLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <TopNavigation onSearch={() => {}} />
        <div className="max-w-2xl mx-auto py-24 px-4 text-center">
          <AlertTriangle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">You must be an admin to access the editorial dashboard.</p>
        </div>
        <Footer />
      </div>
    );
  }

  const statusCounts = {
    draft: articles.filter((a) => a.status === "draft").length,
    published: articles.filter((a) => a.status === "published").length,
    archived: articles.filter((a) => a.status === "archived").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <TopNavigation onSearch={() => {}} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Editorial Dashboard</h1>
            <p className="text-muted-foreground mt-1">Review, edit, and publish CNA intelligence articles</p>
            <a href="/whoiswho" className="text-xs text-secondary hover:underline">Who's Who (private build) →</a>
          </div>
          <div className="flex flex-wrap gap-1 border border-border rounded-lg p-1">
            <Button
              size="sm"
              variant={activePanel === "articles" ? "default" : "ghost"}
              onClick={() => setActivePanel("articles")}
              className="gap-1.5"
            >
              <FileEdit className="h-3.5 w-3.5" /> Articles
            </Button>
            <Button
              size="sm"
              variant={activePanel === "subscribers" ? "default" : "ghost"}
              onClick={() => setActivePanel("subscribers")}
              className="gap-1.5"
            >
              <Users className="h-3.5 w-3.5" /> Subscribers
            </Button>
            <Button
              size="sm"
              variant={activePanel === "newsletter" ? "default" : "ghost"}
              onClick={() => setActivePanel("newsletter")}
              className="gap-1.5"
            >
              <Send className="h-3.5 w-3.5" /> Newsletter
            </Button>
            <Button
              size="sm"
              variant={activePanel === "banners" ? "default" : "ghost"}
              onClick={() => setActivePanel("banners")}
              className="gap-1.5"
            >
              <Image className="h-3.5 w-3.5" /> Banners
            </Button>
            <Button
              size="sm"
              variant={activePanel === "regulatory" ? "default" : "ghost"}
              onClick={() => setActivePanel("regulatory")}
              className="gap-1.5"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Regulatory
            </Button>
            <Button
              size="sm"
              variant={activePanel === "sources" ? "default" : "ghost"}
              onClick={() => setActivePanel("sources")}
              className="gap-1.5"
            >
              <Rss className="h-3.5 w-3.5" /> Sources
            </Button>
            <Button
              size="sm"
              variant={activePanel === "directory" ? "default" : "ghost"}
              onClick={() => setActivePanel("directory")}
              className="gap-1.5"
            >
              <FileEdit className="h-3.5 w-3.5" /> Directory
            </Button>
            <Button
              size="sm"
              variant={activePanel === "resources" ? "default" : "ghost"}
              onClick={() => setActivePanel("resources")}
              className="gap-1.5"
            >
              <FileEdit className="h-3.5 w-3.5" /> Resources
            </Button>
            <Button
              size="sm"
              variant={activePanel === "health" ? "default" : "ghost"}
              onClick={() => setActivePanel("health")}
              className="gap-1.5"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> Health
            </Button>
            <Button
              size="sm"
              variant={activePanel === "review" ? "default" : "ghost"}
              onClick={() => setActivePanel("review")}
              className="gap-1.5"
            >
              <CheckCircle className="h-3.5 w-3.5" /> Review
            </Button>
            <Button
              size="sm"
              variant={activePanel === "realestate" ? "default" : "ghost"}
              onClick={() => setActivePanel("realestate")}
              className="gap-1.5"
            >
              <Building2 className="h-3.5 w-3.5" /> Open Data
            </Button>
            <Button
              size="sm"
              variant={activePanel === "mastercard" ? "default" : "ghost"}
              onClick={() => setActivePanel("mastercard")}
              className="gap-1.5"
            >
              <Users className="h-3.5 w-3.5" /> Mastercard &amp; Leads
            </Button>
            <Button
              size="sm"
              variant={activePanel === "facebook" ? "default" : "ghost"}
              onClick={() => setActivePanel("facebook")}
              className="gap-1.5"
            >
              <Send className="h-3.5 w-3.5" /> Facebook
            </Button>
            <Button
              size="sm"
              variant={activePanel === "linkedin" ? "default" : "ghost"}
              onClick={() => setActivePanel("linkedin")}
              className="gap-1.5"
            >
              <Send className="h-3.5 w-3.5" /> LinkedIn
            </Button>
            <Button
              size="sm"
              variant={activePanel === "academy" ? "default" : "ghost"}
              onClick={() => setActivePanel("academy")}
              className="gap-1.5"
            >
              <GraduationCap className="h-3.5 w-3.5" /> Academy
            </Button>
            <Button
              size="sm"
              variant={activePanel === "announcements" ? "default" : "ghost"}
              onClick={() => setActivePanel("announcements")}
              className="gap-1.5"
            >
              <Megaphone className="h-3.5 w-3.5" /> Announcements
            </Button>
            <Button
              size="sm"
              variant={activePanel === "compliance" ? "default" : "ghost"}
              onClick={() => setActivePanel("compliance")}
              className="gap-1.5"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> ComplianceHub
            </Button>
            <Button size="sm" variant={activePanel === "tourism" ? "default" : "ghost"} onClick={() => setActivePanel("tourism")} className="gap-1.5">
              TourismHub
            </Button>
            <Button size="sm" variant={activePanel === "funding" ? "default" : "ghost"} onClick={() => setActivePanel("funding")} className="gap-1.5">
              Funding
            </Button>
            <Button size="sm" variant={activePanel === "venues" ? "default" : "ghost"} onClick={() => setActivePanel("venues")} className="gap-1.5">
              Venues
            </Button>
            <Button size="sm" variant={activePanel === "blog" ? "default" : "ghost"} onClick={() => setActivePanel("blog")}>Business Blog</Button>
            <Button size="sm" variant={activePanel === "marketplace" ? "default" : "ghost"} onClick={() => setActivePanel("marketplace")} className="gap-1.5">
              Marketplace
            </Button>
            <Button size="sm" variant={activePanel === "jobs" ? "default" : "ghost"} onClick={() => setActivePanel("jobs")}>Jobs</Button>
          </div>
        </div>

        {activePanel === "blog" ? (
          <BusinessBlogPanel />
        ) : activePanel === "subscribers" ? (
          <SubscribersPanel />
        ) : activePanel === "newsletter" ? (
          <NewsletterPanel />
        ) : activePanel === "banners" ? (
          <BannersPanel />
        ) : activePanel === "regulatory" ? (
          <RegulatoryPanel />
        ) : activePanel === "sources" ? (
          <SourcesPanel />
        ) : activePanel === "directory" ? (
          <DirectoryArticlesPanel />
        ) : activePanel === "resources" ? (
          <ResourcesPanel />
        ) : activePanel === "health" ? (
          <ContentHealthPanel />
        ) : activePanel === "review" ? (
          <ReviewQueuePanel />
        ) : activePanel === "realestate" ? (
          <><OpenDataSourcesPanel /><IntegrityPanel /></>
        ) : activePanel === "mastercard" ? (
          <MastercardAdminPanel />
        ) : activePanel === "academy" ? (
          <AcademyPanel />
        ) : activePanel === "announcements" ? (
          <AnnouncementsPanel />
        ) : activePanel === "compliance" ? (
          <><CompliancePanel /><CountryRiskPillarsPanel /></>
        ) : activePanel === "tourism" ? (
          <TourismPanel />
        ) : activePanel === "funding" ? (
          <FundingPanel />
        ) : activePanel === "venues" ? (
          <VenuesPanel />
        ) : activePanel === "marketplace" ? (
          <MarketplacePanel />
        ) : activePanel === "jobs" ? (
          <JobsPanel />
        ) : activePanel === "facebook" ? (
          <>
            <FacebookAutopostPanel />
            <DataPostsCard />
            <CompliancePostsCard />
          </>
        ) : activePanel === "linkedin" ? (
          <LinkedInAutopostPanel />
        ) : (
        <>

        <div className="flex flex-wrap justify-end gap-2 mb-4">
          <Button variant="outline" onClick={() => { setNewStoryPreset({ edition: "gr", kind: "press_release" }); setNewStoryOpen(true); }} className="gap-1.5">
            <FileEdit className="h-4 w-4" /> Greek press release
          </Button>
          <Button onClick={() => { setNewStoryPreset({ edition: "cy", kind: "story" }); setNewStoryOpen(true); }} className="gap-1.5"><FileEdit className="h-4 w-4" /> New story / press release</Button>
        </div>
        <NewStoryDialog key={newStoryPreset.edition} open={newStoryOpen} onOpenChange={setNewStoryOpen} preset={newStoryPreset} />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {(["draft", "published", "archived"] as ArticleStatus[]).map((s) => {
            const cfg = STATUS_CONFIG[s];
            const Icon = cfg.icon;
            return (
              <button
                key={s}
                onClick={() => { setStatusFilter(statusFilter === s ? "all" : s); setPage(0); }}
                className={`bento-card flex items-center gap-3 cursor-pointer ${statusFilter === s ? "ring-2 ring-secondary" : ""}`}
              >
                <div className={`p-2 rounded-lg ${cfg.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-2xl font-bold text-foreground">{statusCounts[s]}</p>
                  <p className="text-xs text-muted-foreground">{cfg.label}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search articles…"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
              className="pl-9"
            />
          </div>
          <Select value={verticalFilter} onValueChange={(v) => { setVerticalFilter(v as any); setPage(0); }}>
            <SelectTrigger className="w-[160px]">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Vertical" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Verticals</SelectItem>
              <SelectItem value="compliance">Compliance</SelectItem>
              <SelectItem value="fintech">FinTech</SelectItem>
              <SelectItem value="sme">SME</SelectItem>
              <SelectItem value="general">General</SelectItem>
              <SelectItem value="regtech">RegTech</SelectItem>
              <SelectItem value="tourism">Tourism</SelectItem>
              <SelectItem value="energy">Energy</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant={greeceOnly ? "default" : "outline"}
            aria-pressed={greeceOnly}
            onClick={() => { setGreeceOnly((v) => !v); setPage(0); }}
          >
            <Flag className="w-4 h-4 mr-2" /> Greece-related
          </Button>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-3 mb-4 p-3 rounded-lg border border-secondary/30 bg-secondary/5">
            <span className="text-sm font-medium text-foreground">{selectedIds.size} selected</span>
            <div className="flex-1" />
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-primary-foreground"
              onClick={() => bulkStatusMutation.mutate({ ids: [...selectedIds], status: "published" })}
              disabled={bulkStatusMutation.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-1" /> Publish All
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => bulkStatusMutation.mutate({ ids: [...selectedIds], status: "archived" })}
              disabled={bulkStatusMutation.isPending}
            >
              <Archive className="w-4 h-4 mr-1" /> Archive All
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => bulkStatusMutation.mutate({ ids: [...selectedIds], status: "draft" })}
              disabled={bulkStatusMutation.isPending}
            >
              <Eye className="w-4 h-4 mr-1" /> Restore All
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())}>
              Clear
            </Button>
          </div>
        )}

        {/* Articles List */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg">No articles found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Select All */}
            <div className="flex items-center gap-3 px-2">
              <Checkbox
                checked={articles.length > 0 && selectedIds.size === articles.length}
                onCheckedChange={toggleSelectAll}
              />
              <span className="text-xs text-muted-foreground font-medium">Select all</span>
            </div>
            {articles.map((article) => {
              const vCfg = VERTICAL_CONFIG[article.vertical];
              const sCfg = STATUS_CONFIG[article.status];
              const VIcon = vCfg.icon;
              const isSelected = selectedIds.has(article.id);
              return (
                <div key={article.id} className={`bento-card flex flex-col sm:flex-row sm:items-center gap-4 ${isSelected ? "ring-2 ring-secondary/50" : ""}`}>
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleSelect(article.id)}
                    className="shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className={`text-[10px] ${vCfg.color}`}>
                        <VIcon className="w-3 h-3 mr-1" />
                        {vCfg.label}
                      </Badge>
                      <Badge variant="outline" className={`text-[10px] ${sCfg.color}`}>
                        {sCfg.label}
                      </Badge>
                      {article.quality_flag && (
                        <Badge variant="destructive" className="text-[10px]">
                          Held, hidden from readers: {article.quality_flag}
                        </Badge>
                      )}
                      {article.greece_related && (
                        <Badge variant="outline" className="text-[10px] gap-1 border-primary/30 text-primary" title="To present on BusinessHub.gr">
                          <Flag className="w-3 h-3" /> Greece
                        </Badge>
                      )}
                      {article.status === "published" && isHighlighted(article) && (
                        <Badge className="text-[10px] gap-1">
                          <Star className="w-3 h-3" /> Highlighted until {new Date(article.featured_until!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-semibold text-foreground truncate">{article.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                      {article.summary || article.what_happened || "No summary"}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Created {new Date(article.created_at).toLocaleDateString()}
                      {article.published_at && ` · Published ${new Date(article.published_at).toLocaleDateString()}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button size="sm" variant="outline" onClick={() => openEditor(article)}>
                      <FileEdit className="w-4 h-4 mr-1" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant={article.greece_related ? "default" : "outline"}
                      aria-pressed={article.greece_related}
                      title={article.greece_related ? "Remove the Greece-related label" : "Label as Greece-related (for BusinessHub.gr)"}
                      onClick={() => greeceMutation.mutate({ id: article.id, value: !article.greece_related })}
                      disabled={greeceMutation.isPending}
                    >
                      <Flag className="w-4 h-4 mr-1" /> {article.greece_related ? "Greece ✓" : "Greece"}
                    </Button>
                    {article.status === "draft" && (
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-primary-foreground"
                        onClick={() => statusMutation.mutate({ id: article.id, status: "published" })}
                        disabled={statusMutation.isPending}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" /> Publish
                      </Button>
                    )}
                    {article.status === "published" && article.quality_flag && (
                      <Button size="sm" onClick={() => releaseMutation.mutate(article.id)} disabled={releaseMutation.isPending}>
                        <CheckCircle className="w-4 h-4 mr-1" /> Release
                      </Button>
                    )}
                    {article.status === "published" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant={isHighlighted(article) ? "default" : "outline"} disabled={highlightMutation.isPending}>
                            <Star className="w-4 h-4 mr-1" /> Highlight
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {HIGHLIGHT_HOURS.map((h) => (
                            <DropdownMenuItem key={h} onClick={() => highlightMutation.mutate({ id: article.id, hours: h })}>
                              Top of homepage for {h} hour{h > 1 ? "s" : ""}
                            </DropdownMenuItem>
                          ))}
                          {isHighlighted(article) && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => highlightMutation.mutate({ id: article.id, hours: null })}>
                                Stop highlighting
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                    {article.status === "published" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => statusMutation.mutate({ id: article.id, status: "archived" })}
                        disabled={statusMutation.isPending}
                      >
                        <Archive className="w-4 h-4 mr-1" /> Archive
                      </Button>
                    )}
                    {article.status === "archived" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => statusMutation.mutate({ id: article.id, status: "draft" })}
                        disabled={statusMutation.isPending}
                      >
                        <Eye className="w-4 h-4 mr-1" /> Restore
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-6">
            <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page + 1} of {totalPages}
            </span>
            <Button size="sm" variant="outline" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
        </>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingArticle} onOpenChange={(o) => !o && setEditingArticle(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Article</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="section-label">Title</label>
              <Input
                value={editForm.title ?? ""}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
            </div>
            <div>
              <label className="section-label">Vertical</label>
              <Select
                value={editForm.vertical ?? "general"}
                onValueChange={(v) => setEditForm({ ...editForm, vertical: v as ArticleVertical })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="fintech">FinTech</SelectItem>
                  <SelectItem value="sme">SME</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="regtech">RegTech</SelectItem>
                  <SelectItem value="tourism">Tourism</SelectItem>
                  <SelectItem value="energy">Energy</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="section-label">Image URL</label>
              <Input
                placeholder="https://images.unsplash.com/..."
                value={editForm.image_url ?? ""}
                onChange={(e) => setEditForm({ ...editForm, image_url: e.target.value })}
              />
              {editForm.image_url && (
                <img src={editForm.image_url} alt="Preview" className="mt-2 h-32 w-full object-cover rounded-lg border border-border" />
              )}
            </div>
            <div>
              <label className="section-label">Video link (YouTube)</label>
              <Input
                placeholder="https://www.youtube.com/watch?v=…"
                value={editForm.video_url ?? ""}
                onChange={(e) => setEditForm({ ...editForm, video_url: e.target.value })}
              />
              {editForm.video_url && !videoEmbed(editForm.video_url) && (
                <p className="text-xs text-destructive mt-1">{videoProblem(editForm.video_url)}</p>
              )}
              {videoEmbed(editForm.video_url) && (
                <img src={videoEmbed(editForm.video_url)!.thumbUrl} alt="Video preview" className="mt-2 h-32 w-full object-cover rounded-lg border border-border" />
              )}
            </div>
            <div>
              <label className="section-label">Summary</label>
              <Textarea
                rows={2}
                value={editForm.summary ?? ""}
                onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
              />
            </div>
            <div>
              <label className="section-label">Story text (Markdown) · {(editForm.body_markdown ?? "").length.toLocaleString()} characters</label>
              <Textarea id="ed-body" rows={bodyRows(editForm.body_markdown)} className="resize-y font-mono text-xs leading-relaxed" value={editForm.body_markdown ?? ""} onChange={(e) => setEditForm({ ...editForm, body_markdown: e.target.value })} />
              <BodyImageButton targetId="ed-body" value={editForm.body_markdown ?? ""} onChange={(v) => setEditForm((p) => ({ ...p, body_markdown: v }))} />
            </div>
            {(editingArticle?.edition ?? []).includes("gr") && (
              <div>
                <label className="section-label">Κείμενο (Greek, Markdown)</label>
                <Textarea id="ed-body-el" rows={bodyRows(editForm.body_el)} className="resize-y font-mono text-xs leading-relaxed" value={editForm.body_el ?? ""} onChange={(e) => setEditForm({ ...editForm, body_el: e.target.value })} />
                <BodyImageButton targetId="ed-body-el" label="Insert picture · Εικόνα στο κείμενο" value={editForm.body_el ?? ""} onChange={(v) => setEditForm((p) => ({ ...p, body_el: v }))} />
              </div>
            )}
            <div>
              <label className="section-label">What Happened</label>
              <Textarea
                rows={3}
                value={editForm.what_happened ?? ""}
                onChange={(e) => setEditForm({ ...editForm, what_happened: e.target.value })}
              />
            </div>
            <div>
              <label className="section-label">Why It Matters</label>
              <Textarea
                rows={3}
                value={editForm.why_it_matters ?? ""}
                onChange={(e) => setEditForm({ ...editForm, why_it_matters: e.target.value })}
              />
            </div>
            <div>
              <label className="section-label">What To Do</label>
              <Textarea
                rows={3}
                value={editForm.what_to_do ?? ""}
                onChange={(e) => setEditForm({ ...editForm, what_to_do: e.target.value })}
              />
            </div>
            <div>
              <label className="section-label">Tags (comma-separated)</label>
              <Input
                value={(editForm.tags ?? []).join(", ")}
                onChange={(e) => setEditForm({ ...editForm, tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditingArticle(null)}>Cancel</Button>
              <Button onClick={saveEdit} disabled={editMutation.isPending}>
                {editMutation.isPending ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default EditorialDashboard;
