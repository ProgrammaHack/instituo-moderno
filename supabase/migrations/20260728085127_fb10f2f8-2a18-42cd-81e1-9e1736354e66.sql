REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public;

ALTER FUNCTION public.has_role(uuid, public.app_role) SECURITY INVOKER;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;

GRANT SELECT ON public.user_roles TO authenticated;

DROP POLICY IF EXISTS "Public can view active bandi" ON public.bandi;
CREATE POLICY "Public can view active bandi" ON public.bandi FOR SELECT TO public USING (active = true);

DROP POLICY IF EXISTS "Public can read active departments" ON public.docenti_dipartimenti;
CREATE POLICY "Public can read active departments" ON public.docenti_dipartimenti FOR SELECT TO public USING (active = true);

CREATE POLICY "Admins can read all departments" ON public.docenti_dipartimenti FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));