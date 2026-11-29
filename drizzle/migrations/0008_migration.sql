CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
begin
  insert into public.profiles(id, email) values (new.id, new.email);
  return new;
end $$;

REVOKE EXECUTE ON FUNCTION public.reaction_counts(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reaction_counts(text) TO authenticated, service_role;