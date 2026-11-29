import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/** Lesson ids the signed-in user has marked complete. */
export function useAcademyProgress() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const key = ["academy-progress", user?.id];
  const q = useQuery({
    queryKey: key, enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("academy_lesson_progress").select("lesson_id");
      if (error) throw error;
      return new Set((data ?? []).map((r) => r.lesson_id));
    },
  });
  const toggle = useMutation({
    mutationFn: async ({ lessonId, done }: { lessonId: string; done: boolean }) => {
      const { error } = done
        ? await supabase.from("academy_lesson_progress").insert({ lesson_id: lessonId, user_id: user!.id })
        : await supabase.from("academy_lesson_progress").delete().eq("lesson_id", lessonId);
      if (error && error.code !== "23505") throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
  return { done: q.data ?? new Set<string>(), toggle, signedIn: !!user };
}

export function useMyCertificates() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["academy-my-certificates", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("academy_certificates").select("code, programme_id, issued_at").order("issued_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
