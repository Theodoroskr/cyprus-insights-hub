CREATE TABLE public.topic_follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, topic_key)
);
CREATE INDEX topic_follows_topic_idx ON public.topic_follows (topic_key);
ALTER TABLE public.topic_follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own follows or admin" ON public.topic_follows FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Add own follows" ON public.topic_follows FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Remove own follows" ON public.topic_follows FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()));
GRANT SELECT, INSERT, DELETE ON public.topic_follows TO authenticated;