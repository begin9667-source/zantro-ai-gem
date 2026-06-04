
-- 1. Extend profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS telegram_linked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS telegram_first_name TEXT,
  ADD COLUMN IF NOT EXISTS telegram_photo_url TEXT,
  ADD COLUMN IF NOT EXISTS profile_completion_percent SMALLINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_activated BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS referred_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- 2. Coin wallets
CREATE TABLE IF NOT EXISTS public.coin_wallets (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  balance BIGINT NOT NULL DEFAULT 0 CHECK (balance >= 0),
  lifetime_earned BIGINT NOT NULL DEFAULT 0,
  lifetime_spent BIGINT NOT NULL DEFAULT 0,
  daily_streak SMALLINT NOT NULL DEFAULT 0,
  last_daily_claim_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.coin_wallets TO authenticated;
GRANT ALL ON public.coin_wallets TO service_role;
ALTER TABLE public.coin_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own wallet" ON public.coin_wallets FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Staff read all wallets" ON public.coin_wallets FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- 3. Coin transactions (ledger)
CREATE TABLE IF NOT EXISTS public.coin_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('referral','daily_reward','surprise_box','redemption','admin_grant','signup_bonus','activity')),
  reference_id UUID,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS coin_tx_user_idx ON public.coin_transactions(user_id, created_at DESC);
GRANT SELECT ON public.coin_transactions TO authenticated;
GRANT ALL ON public.coin_transactions TO service_role;
ALTER TABLE public.coin_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own tx" ON public.coin_transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Staff read all tx" ON public.coin_transactions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- 4. Referrals
CREATE TABLE IF NOT EXISTS public.referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','activated','rewarded')),
  base_coins_awarded BIGINT NOT NULL DEFAULT 0,
  tier_bonus_awarded BIGINT NOT NULL DEFAULT 0,
  activated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (referred_id)
);
CREATE INDEX IF NOT EXISTS referrals_referrer_idx ON public.referrals(referrer_id);
GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own referrals" ON public.referrals FOR SELECT TO authenticated USING (auth.uid() = referrer_id OR auth.uid() = referred_id);
CREATE POLICY "Staff read all referrals" ON public.referrals FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- 5. Daily reward claims
CREATE TABLE IF NOT EXISTS public.daily_rewards_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day_index SMALLINT NOT NULL CHECK (day_index BETWEEN 1 AND 7),
  coins_awarded BIGINT NOT NULL DEFAULT 0,
  is_surprise_box BOOLEAN NOT NULL DEFAULT false,
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS dr_user_idx ON public.daily_rewards_claims(user_id, claimed_at DESC);
GRANT SELECT ON public.daily_rewards_claims TO authenticated;
GRANT ALL ON public.daily_rewards_claims TO service_role;
ALTER TABLE public.daily_rewards_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own claims" ON public.daily_rewards_claims FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 6. Surprise boxes
CREATE TABLE IF NOT EXISTS public.surprise_boxes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reward_kind TEXT NOT NULL CHECK (reward_kind IN ('coins','product','coupon','free_download','mystery')),
  coins_amount BIGINT,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  coupon_id UUID REFERENCES public.coupons(id) ON DELETE SET NULL,
  meta JSONB,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.surprise_boxes TO authenticated;
GRANT ALL ON public.surprise_boxes TO service_role;
ALTER TABLE public.surprise_boxes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own boxes" ON public.surprise_boxes FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 7. Coin redemptions
CREATE TABLE IF NOT EXISTS public.coin_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  coins_spent BIGINT NOT NULL CHECK (coins_spent > 0),
  redemption_kind TEXT NOT NULL CHECK (redemption_kind IN ('free_product','discount','premium_download','exclusive')),
  discount_percent SMALLINT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','delivered','rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS redem_user_idx ON public.coin_redemptions(user_id, created_at DESC);
GRANT SELECT, INSERT ON public.coin_redemptions TO authenticated;
GRANT ALL ON public.coin_redemptions TO service_role;
ALTER TABLE public.coin_redemptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own redemptions" ON public.coin_redemptions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users create own redemptions" ON public.coin_redemptions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Staff manage redemptions" ON public.coin_redemptions FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- 8. Telegram links
CREATE TABLE IF NOT EXISTS public.telegram_links (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  telegram_id BIGINT UNIQUE,
  telegram_username TEXT,
  telegram_first_name TEXT,
  telegram_photo_url TEXT,
  link_code TEXT,
  link_code_expires_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.telegram_links TO authenticated;
GRANT ALL ON public.telegram_links TO service_role;
ALTER TABLE public.telegram_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own telegram link" ON public.telegram_links FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Staff read telegram links" ON public.telegram_links FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- 9. Admin audit logs
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_table TEXT,
  target_id TEXT,
  diff JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aal_actor_idx ON public.admin_audit_logs(actor_id, created_at DESC);
GRANT SELECT, INSERT ON public.admin_audit_logs TO authenticated;
GRANT ALL ON public.admin_audit_logs TO service_role;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read audit logs" ON public.admin_audit_logs FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Staff write audit logs" ON public.admin_audit_logs FOR INSERT TO authenticated WITH CHECK (public.is_staff(auth.uid()) AND actor_id = auth.uid());

-- 10. Auto-create wallet on new user (extend handle_new_user)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, avatar_url, telegram_id, telegram_username, referral_code)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email,'@',1)),
    NEW.raw_user_meta_data->>'avatar_url',
    NULLIF(NEW.raw_user_meta_data->>'telegram_id','')::BIGINT,
    NEW.raw_user_meta_data->>'telegram_username',
    upper(substr(md5(NEW.id::text || random()::text), 1, 8))
  )
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT DO NOTHING;
  INSERT INTO public.coin_wallets (user_id, balance, lifetime_earned)
    VALUES (NEW.id, 100, 100) ON CONFLICT DO NOTHING;
  INSERT INTO public.coin_transactions (user_id, amount, kind, description)
    VALUES (NEW.id, 100, 'signup_bonus', 'Welcome to ZANTRO');
  RETURN NEW;
END; $function$;

-- 11. Atomic credit function (SECURITY DEFINER so RLS doesn't block)
CREATE OR REPLACE FUNCTION public.credit_coins(_user_id UUID, _amount BIGINT, _kind TEXT, _description TEXT DEFAULT NULL, _reference UUID DEFAULT NULL)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE new_balance BIGINT;
BEGIN
  INSERT INTO public.coin_wallets (user_id, balance, lifetime_earned)
    VALUES (_user_id, GREATEST(_amount, 0), GREATEST(_amount, 0))
    ON CONFLICT (user_id) DO UPDATE
      SET balance = coin_wallets.balance + _amount,
          lifetime_earned = coin_wallets.lifetime_earned + GREATEST(_amount, 0),
          lifetime_spent = coin_wallets.lifetime_spent + GREATEST(-_amount, 0),
          updated_at = now()
    RETURNING balance INTO new_balance;
  INSERT INTO public.coin_transactions (user_id, amount, kind, description, reference_id)
    VALUES (_user_id, _amount, _kind, _description, _reference);
  RETURN new_balance;
END $$;

-- 12. Daily reward claim (atomic, server-driven)
CREATE OR REPLACE FUNCTION public.claim_daily_reward()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid UUID := auth.uid();
  w RECORD;
  next_day SMALLINT;
  reward BIGINT;
  is_box BOOLEAN := false;
  last_date DATE;
  today DATE := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;
  INSERT INTO public.coin_wallets (user_id) VALUES (uid) ON CONFLICT DO NOTHING;
  SELECT * INTO w FROM public.coin_wallets WHERE user_id = uid FOR UPDATE;
  last_date := (w.last_daily_claim_at AT TIME ZONE 'UTC')::date;
  IF last_date = today THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_claimed_today');
  END IF;
  IF last_date IS NULL OR last_date < today - 1 THEN
    next_day := 1;
  ELSE
    next_day := (w.daily_streak % 7) + 1;
  END IF;
  -- Day 1..6 = coins, Day 7 = surprise box (also coins as fallback)
  reward := CASE next_day
    WHEN 1 THEN 10 WHEN 2 THEN 15 WHEN 3 THEN 20
    WHEN 4 THEN 25 WHEN 5 THEN 30 WHEN 6 THEN 40
    WHEN 7 THEN 100 ELSE 10 END;
  is_box := (next_day = 7);
  UPDATE public.coin_wallets
    SET balance = balance + reward,
        lifetime_earned = lifetime_earned + reward,
        daily_streak = next_day,
        last_daily_claim_at = now(),
        updated_at = now()
    WHERE user_id = uid;
  INSERT INTO public.coin_transactions (user_id, amount, kind, description)
    VALUES (uid, reward, CASE WHEN is_box THEN 'surprise_box' ELSE 'daily_reward' END,
            'Day ' || next_day || ' reward');
  INSERT INTO public.daily_rewards_claims (user_id, day_index, coins_awarded, is_surprise_box)
    VALUES (uid, next_day, reward, is_box);
  RETURN jsonb_build_object('ok', true, 'day', next_day, 'coins', reward, 'surprise_box', is_box);
END $$;

-- 13. Referral leaderboard view
CREATE OR REPLACE VIEW public.referral_leaderboard AS
SELECT
  r.referrer_id AS user_id,
  COUNT(*)::INT AS referral_count,
  COALESCE(SUM(r.base_coins_awarded + r.tier_bonus_awarded), 0)::BIGINT AS coins_earned,
  p.display_name,
  p.avatar_url
FROM public.referrals r
LEFT JOIN public.profiles p ON p.id = r.referrer_id
WHERE r.status IN ('activated','rewarded')
GROUP BY r.referrer_id, p.display_name, p.avatar_url
ORDER BY referral_count DESC, coins_earned DESC;
GRANT SELECT ON public.referral_leaderboard TO authenticated, anon;

-- 14. Profile completion auto-calc trigger
CREATE OR REPLACE FUNCTION public.calc_profile_completion()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE pct SMALLINT := 0;
BEGIN
  IF NEW.avatar_url IS NOT NULL AND NEW.avatar_url <> '' THEN pct := pct + 15; END IF;
  IF NEW.display_name IS NOT NULL AND NEW.display_name <> '' THEN pct := pct + 15; END IF;
  IF NEW.email IS NOT NULL AND NEW.email <> '' THEN pct := pct + 15; END IF;
  IF NEW.phone IS NOT NULL AND NEW.phone_verified THEN pct := pct + 20; END IF;
  IF NEW.telegram_id IS NOT NULL THEN pct := pct + 15; END IF;
  IF NEW.telegram_username IS NOT NULL THEN pct := pct + 10; END IF;
  IF NEW.telegram_linked_at IS NOT NULL THEN pct := pct + 10; END IF;
  NEW.profile_completion_percent := LEAST(pct, 100);
  NEW.is_activated := (NEW.profile_completion_percent >= 100);
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS profiles_calc_completion ON public.profiles;
CREATE TRIGGER profiles_calc_completion
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.calc_profile_completion();

-- 15. updated_at touch triggers
DROP TRIGGER IF EXISTS coin_wallets_touch ON public.coin_wallets;
CREATE TRIGGER coin_wallets_touch BEFORE UPDATE ON public.coin_wallets FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS telegram_links_touch ON public.telegram_links;
CREATE TRIGGER telegram_links_touch BEFORE UPDATE ON public.telegram_links FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
