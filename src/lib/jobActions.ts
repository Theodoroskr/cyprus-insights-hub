import { supabase } from "@/integrations/supabase/client";
/** Sends the emails a status change has queued. The dashboard already shows the status, so a failure here stays silent. */
export const flushJobEmails = () => { supabase.functions.invoke("job-notify", { body: {} }).catch(() => {}); };
