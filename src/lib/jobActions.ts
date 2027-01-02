import { supabase } from "@/integrations/supabase/client";
/** Sends the emails a status change has queued. The dashboard already shows the status, so a failure here stays silent. */
export const flushJobEmails = () => { supabase.functions.invoke("job-notify", { body: {} }).catch(() => {}); };

// Repeating an invitation is safe: the employer/email pair is the access record's unique key.
export const giveEmployerAccess = (employerId: string, email: string) =>
  supabase.from("job_employer_users").upsert(
    { employer_id: employerId, email },
    { onConflict: "employer_id,email", ignoreDuplicates: true },
  );

// Emails a newly invited person that they can post for this employer; the server picks the recipient from the access list.
export const sendJobInvite = async (employerId: string, email: string): Promise<boolean> => {
  const { data, error } = await supabase.functions.invoke("job-invite", { body: { employerId, email } });
  return !error && data?.sent === true;
};
