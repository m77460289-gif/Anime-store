-- Prevent authenticated users from changing their own authorization role.
-- The application may still allow ordinary profile fields to be edited.
REVOKE UPDATE ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT UPDATE (full_name, phone) ON TABLE public.profiles TO authenticated;
