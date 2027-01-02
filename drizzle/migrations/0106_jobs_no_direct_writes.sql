REVOKE ALL ON public.job_postings, public.job_contacts, public.job_credits, public.job_status_history, public.job_events, public.job_notices, public.job_employers, public.job_employer_users FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.job_postings, public.job_contacts, public.job_credits, public.job_status_history, public.job_notices FROM authenticated;
REVOKE ALL ON public.job_events FROM authenticated;
REVOKE DELETE, TRUNCATE ON public.job_employers, public.job_editions, public.job_categories, public.job_locations, public.job_products FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.job_editions, public.job_categories, public.job_locations, public.job_products, public.job_article_blocks FROM anon;
REVOKE INSERT ON public.job_editions, public.job_products FROM authenticated;