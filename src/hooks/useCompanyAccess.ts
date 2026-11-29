import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/** True when the signed-in user has a confirmed company email (checked in the database). */
export function useCompanyAccess() {
  const { user, loading } = useAuth();
  const q = useQuery({
    queryKey: ["company-access", user?.id, user?.email, user?.email_confirmed_at],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_company_access");
      if (error) throw error;
      return !!data;
    },
  });
  return { user, hasAccess: !!user && q.data === true, loading: loading || (!!user && q.isLoading) };
}
