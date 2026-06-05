
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ===== CATEGORIES: code prefix =====
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS code TEXT;
UPDATE public.categories SET code = UPPER(LEFT(REGEXP_REPLACE(slug, '[^a-zA-Z]', '', 'g'), 2)) WHERE code IS NULL;
ALTER TABLE public.categories ALTER COLUMN code SET DEFAULT 'OT';
CREATE UNIQUE INDEX IF NOT EXISTS categories_code_uniq ON public.categories(code);

INSERT INTO public.categories (slug, code, name_my, name_en, icon, sort_order, is_active)
SELECT * FROM (VALUES
  ('tiktok',    'TT', 'TikTok',    'TikTok',    '🎵', 1, true),
  ('facebook',  'FB', 'Facebook',  'Facebook',  '📘', 2, true),
  ('youtube',   'YT', 'YouTube',   'YouTube',   '▶️', 3, true),
  ('instagram', 'IG', 'Instagram', 'Instagram', '📷', 4, true),
  ('telegram',  'TG', 'Telegram',  'Telegram',  '✈️', 5, true),
  ('others',    'OT', 'အခြား',     'Others',    '✨', 6, true)
) AS v(slug, code, name_my, name_en, icon, sort_order, is_active)
WHERE NOT EXISTS (SELECT 1 FROM public.categories);

-- ===== PRODUCTS =====
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS public_id TEXT,
  ADD COLUMN IF NOT EXISTS like_count INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX IF NOT EXISTS products_public_id_uniq ON public.products(public_id) WHERE public_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.category_counters (
  code TEXT PRIMARY KEY,
  last_value INTEGER NOT NULL DEFAULT 0
);
GRANT SELECT ON public.category_counters TO authenticated;
GRANT ALL ON public.category_counters TO service_role;
ALTER TABLE public.category_counters ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS category_counters_read ON public.category_counters;
CREATE POLICY category_counters_read ON public.category_counters FOR SELECT TO authenticated USING (true);

CREATE OR REPLACE FUNCTION public.assign_product_public_id()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cat_code TEXT; next_n INTEGER;
BEGIN
  IF NEW.public_id IS NOT NULL THEN RETURN NEW; END IF;
  SELECT COALESCE(c.code, 'OT') INTO cat_code FROM public.categories c WHERE c.id = NEW.category_id;
  cat_code := COALESCE(cat_code, 'OT');
  INSERT INTO public.category_counters(code, last_value) VALUES (cat_code, 1)
    ON CONFLICT (code) DO UPDATE SET last_value = category_counters.last_value + 1
    RETURNING last_value INTO next_n;
  NEW.public_id := cat_code || '-' || LPAD(next_n::text, 4, '0');
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_assign_product_public_id ON public.products;
CREATE TRIGGER trg_assign_product_public_id BEFORE INSERT ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.assign_product_public_id();

-- ===== PRODUCT_LIKES =====
CREATE TABLE IF NOT EXISTS public.product_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);
GRANT SELECT, INSERT, DELETE ON public.product_likes TO authenticated;
GRANT ALL ON public.product_likes TO service_role;
GRANT SELECT ON public.product_likes TO anon;
ALTER TABLE public.product_likes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS product_likes_read ON public.product_likes;
DROP POLICY IF EXISTS product_likes_insert_own ON public.product_likes;
DROP POLICY IF EXISTS product_likes_delete_own ON public.product_likes;
CREATE POLICY product_likes_read ON public.product_likes FOR SELECT USING (true);
CREATE POLICY product_likes_insert_own ON public.product_likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY product_likes_delete_own ON public.product_likes FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS product_likes_product_idx ON public.product_likes(product_id);

CREATE OR REPLACE FUNCTION public.sync_product_like_count()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE pid UUID;
BEGIN
  pid := COALESCE(NEW.product_id, OLD.product_id);
  UPDATE public.products SET like_count = (SELECT COUNT(*) FROM public.product_likes WHERE product_id = pid) WHERE id = pid;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS trg_sync_like_count_ins ON public.product_likes;
DROP TRIGGER IF EXISTS trg_sync_like_count_del ON public.product_likes;
CREATE TRIGGER trg_sync_like_count_ins AFTER INSERT ON public.product_likes FOR EACH ROW EXECUTE FUNCTION public.sync_product_like_count();
CREATE TRIGGER trg_sync_like_count_del AFTER DELETE ON public.product_likes FOR EACH ROW EXECUTE FUNCTION public.sync_product_like_count();

-- ===== PROFILES: zantro_id =====
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS zantro_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_zantro_id_uniq ON public.profiles(zantro_id) WHERE zantro_id IS NOT NULL;
UPDATE public.profiles SET zantro_id = 'ZNT-' || UPPER(SUBSTRING(MD5(id::text || random()::text), 1, 6)) WHERE zantro_id IS NULL;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, avatar_url, telegram_id, telegram_username, referral_code, zantro_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'name', split_part(COALESCE(NEW.email,''),'@',1)),
    NEW.raw_user_meta_data->>'avatar_url',
    NULLIF(NEW.raw_user_meta_data->>'telegram_id','')::BIGINT,
    NEW.raw_user_meta_data->>'telegram_username',
    upper(substr(md5(NEW.id::text || random()::text), 1, 8)),
    'ZNT-' || UPPER(SUBSTRING(MD5(NEW.id::text || random()::text), 1, 6))
  )
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user') ON CONFLICT DO NOTHING;
  INSERT INTO public.coin_wallets (user_id, balance, lifetime_earned) VALUES (NEW.id, 100, 100) ON CONFLICT DO NOTHING;
  INSERT INTO public.coin_transactions (user_id, amount, kind, description) VALUES (NEW.id, 100, 'signup_bonus', 'Welcome to ZANTRO');
  RETURN NEW;
END; $function$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===== SEARCH indexes =====
CREATE INDEX IF NOT EXISTS products_name_en_trgm ON public.products USING gin (name_en gin_trgm_ops);
CREATE INDEX IF NOT EXISTS products_name_my_trgm ON public.products USING gin (name_my gin_trgm_ops);
