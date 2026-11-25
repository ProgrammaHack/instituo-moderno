REVOKE EXECUTE ON FUNCTION public.bump_cms_version() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.bump_cms_version() FROM anon;
REVOKE EXECUTE ON FUNCTION public.bump_cms_version() FROM authenticated;