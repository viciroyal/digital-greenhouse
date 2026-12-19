CREATE TABLE public.current_garden_plans (
  owner_id text PRIMARY KEY,
  plan_data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.current_garden_plans TO service_role;
REVOKE ALL ON public.current_garden_plans FROM anon, authenticated;
ALTER TABLE public.current_garden_plans ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.current_garden_plans IS 'Private current-plan snapshots. Access only through the authenticated garden-bed-settings handler, scoped to the verified identity.';