DROP POLICY IF EXISTS "Profiles readable by authenticated" ON public.profiles;
CREATE POLICY "Own or public profiles readable by authenticated" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR is_public_passport = true);