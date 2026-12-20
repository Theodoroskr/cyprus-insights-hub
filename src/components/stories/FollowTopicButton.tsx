import { useUiText } from "@/lib/siteLang";
import { useState } from "react";
import { Plus, Check } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { LoginModal } from "@/components/auth/LoginModal";

/** One-tap follow; signed-out readers are asked to sign in first. */
export function FollowTopicButton({ topicKey, label }: { topicKey: string; label: string }) {
  const t = useUiText();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [login, setLogin] = useState(false);
  const { data: follows = [] } = useQuery({
    queryKey: ["topic-follows", user?.id],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => (await supabase.from("topic_follows").select("topic_key").eq("user_id", user!.id)).data?.map((r) => r.topic_key) ?? [],
  });
  const on = follows.includes(topicKey);
  const toggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return setLogin(true);
    if (on) await supabase.from("topic_follows").delete().match({ user_id: user.id, topic_key: topicKey });
    else await supabase.from("topic_follows").insert({ user_id: user.id, topic_key: topicKey });
    qc.invalidateQueries({ queryKey: ["topic-follows", user.id] });
  };
  return (
    <>
      <button type="button" onClick={toggle} aria-pressed={on}
        className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${on ? "border-secondary bg-secondary/15 text-secondary" : "border-border text-muted-foreground hover:border-secondary hover:text-secondary"}`}>
        {on ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}{t(on ? "Following" : "Follow")} {t(label)}
      </button>
      {login && <span onClick={(e) => e.stopPropagation()}><LoginModal isOpen onClose={() => setLogin(false)} /></span>}
    </>
  );
}
