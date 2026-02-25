
-- Fix play_history INSERT to require authenticated user
DROP POLICY "Anyone can insert play" ON public.play_history;
CREATE POLICY "Authenticated users can insert play" ON public.play_history FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
