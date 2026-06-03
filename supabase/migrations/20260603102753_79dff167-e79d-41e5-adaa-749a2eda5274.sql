
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('super_admin', 'admin', 'moderator', 'user');
CREATE TYPE public.order_status AS ENUM ('pending', 'awaiting_payment', 'verifying', 'approved', 'rejected', 'cancelled', 'refunded');
CREATE TYPE public.payment_method AS ENUM ('kbz_pay', 'wave_pay', 'aplus_wallet', 'uab_pay', 'manual');
CREATE TYPE public.verification_mode AS ENUM ('ai_auto', 'ai_review_human', 'hybrid');
CREATE TYPE public.product_status AS ENUM ('draft', 'published', 'archived');

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  username TEXT UNIQUE,
  email TEXT,
  phone TEXT,
  country TEXT,
  avatar_url TEXT,
  telegram_id BIGINT UNIQUE,
  telegram_username TEXT,
  language TEXT NOT NULL DEFAULT 'my',
  theme TEXT NOT NULL DEFAULT 'system',
  loyalty_points INTEGER NOT NULL DEFAULT 0,
  is_vip BOOLEAN NOT NULL DEFAULT false,
  referral_code TEXT UNIQUE,
  referred_by UUID REFERENCES public.profiles(id),
  last_active_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_all_auth" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid());
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

-- ============ USER ROLES ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('super_admin','admin','moderator')) $$;

CREATE POLICY "roles_select_own" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "roles_admin_all" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'super_admin')) WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

-- ============ CATEGORIES ============
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_my TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_my TEXT,
  description_en TEXT,
  icon TEXT,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories_public_read" ON public.categories FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "categories_staff_write" ON public.categories FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============ PRODUCTS ============
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name_my TEXT NOT NULL,
  name_en TEXT NOT NULL,
  short_description_my TEXT,
  short_description_en TEXT,
  description_my TEXT,
  description_en TEXT,
  changelog TEXT,
  faqs JSONB DEFAULT '[]'::jsonb,
  thumbnail_url TEXT,
  gallery JSONB DEFAULT '[]'::jsonb,
  tags TEXT[] DEFAULT '{}',
  product_type TEXT,
  version TEXT,
  file_size_mb NUMERIC,
  price NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_price NUMERIC(12,2),
  currency TEXT NOT NULL DEFAULT 'MMK',
  stock_status TEXT NOT NULL DEFAULT 'in_stock',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_trending BOOLEAN NOT NULL DEFAULT false,
  status product_status NOT NULL DEFAULT 'published',
  download_limit INTEGER DEFAULT 5,
  rating_avg NUMERIC(3,2) NOT NULL DEFAULT 0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  sales_count INTEGER NOT NULL DEFAULT 0,
  views_count INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_products_category ON public.products(category_id);
CREATE INDEX idx_products_featured ON public.products(is_featured) WHERE is_featured;
CREATE INDEX idx_products_status ON public.products(status);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products_public_read" ON public.products FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_staff(auth.uid()));
CREATE POLICY "products_staff_write" ON public.products FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============ PRODUCT FILES (private) ============
CREATE TABLE public.product_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes BIGINT,
  mime_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_files TO authenticated;
GRANT ALL ON public.product_files TO service_role;
ALTER TABLE public.product_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "product_files_staff_all" ON public.product_files FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============ ORDERS ============
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE DEFAULT ('ZAN-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(md5(random()::text), 1, 6))),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  product_snapshot JSONB,
  amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'MMK',
  status order_status NOT NULL DEFAULT 'pending',
  coupon_code TEXT,
  discount_amount NUMERIC(12,2) DEFAULT 0,
  rejection_reason TEXT,
  approved_at TIMESTAMPTZ,
  approved_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user ON public.orders(user_id);
CREATE INDEX idx_orders_status ON public.orders(status);
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders_own_or_staff" ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "orders_insert_own" ON public.orders FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "orders_staff_update" ON public.orders FOR UPDATE TO authenticated USING (public.is_staff(auth.uid()) OR user_id = auth.uid());

-- ============ PAYMENTS ============
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  method payment_method NOT NULL,
  sender_name TEXT,
  sender_phone TEXT,
  transaction_id TEXT,
  amount NUMERIC(12,2) NOT NULL,
  paid_at TIMESTAMPTZ,
  screenshot_url TEXT,
  screenshot_hash TEXT,
  ai_confidence NUMERIC(5,2),
  ai_decision TEXT,
  ai_extracted JSONB,
  fraud_flags JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payments_order ON public.payments(order_id);
CREATE INDEX idx_payments_hash ON public.payments(screenshot_hash);
CREATE INDEX idx_payments_txn ON public.payments(transaction_id);
GRANT SELECT, INSERT ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "payments_own_or_staff" ON public.payments FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "payments_insert_own" ON public.payments FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- ============ DOWNLOADS ============
CREATE TABLE public.downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  product_file_id UUID REFERENCES public.product_files(id),
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.downloads TO authenticated;
GRANT ALL ON public.downloads TO service_role;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "downloads_own_or_staff" ON public.downloads FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "downloads_insert_own" ON public.downloads FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- ============ REVIEWS ============
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  body TEXT,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT false,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT SELECT ON public.reviews TO anon;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews_public_read" ON public.reviews FOR SELECT TO anon, authenticated USING (is_hidden = false OR public.is_staff(auth.uid()));
CREATE POLICY "reviews_own_write" ON public.reviews FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "reviews_own_update" ON public.reviews FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "reviews_own_delete" ON public.reviews FOR DELETE TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));

-- ============ FAVORITES ============
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);
GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;
GRANT ALL ON public.favorites TO service_role;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "favorites_own_all" ON public.favorites FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ============ NOTIFICATIONS ============
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title_my TEXT,
  title_en TEXT,
  body_my TEXT,
  body_en TEXT,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notifications_own_read" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid() OR user_id IS NULL);
CREATE POLICY "notifications_own_update" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- ============ ANNOUNCEMENTS ============
CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_my TEXT NOT NULL,
  title_en TEXT NOT NULL,
  body_my TEXT,
  body_en TEXT,
  banner_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.announcements TO anon, authenticated;
GRANT ALL ON public.announcements TO service_role;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "announce_public" ON public.announcements FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY "announce_staff_write" ON public.announcements FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============ COUPONS ============
CREATE TABLE public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL DEFAULT 'percent',
  discount_value NUMERIC(12,2) NOT NULL,
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.coupons TO authenticated;
GRANT ALL ON public.coupons TO service_role;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "coupons_auth_read" ON public.coupons FOR SELECT TO authenticated USING (is_active);
CREATE POLICY "coupons_staff_write" ON public.coupons FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============ SETTINGS ============
CREATE TABLE public.settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.settings TO anon, authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings_public_read" ON public.settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "settings_staff_write" ON public.settings FOR ALL TO authenticated USING (public.has_role(auth.uid(),'super_admin')) WITH CHECK (public.has_role(auth.uid(),'super_admin'));

INSERT INTO public.settings (key, value) VALUES
  ('verification_mode', '"ai_auto"'::jsonb),
  ('ai_auto_approve_threshold', '85'::jsonb),
  ('ai_auto_reject_threshold', '40'::jsonb),
  ('payment_accounts', '{"kbz_pay":{"name":"Zantro","number":"09-XXXXXXXXX"},"wave_pay":{"name":"Zantro","number":"09-XXXXXXXXX"},"aplus_wallet":{"name":"Zantro","number":"09-XXXXXXXXX"},"uab_pay":{"name":"Zantro","number":"09-XXXXXXXXX"}}'::jsonb);

-- ============ AI VERIFICATION LOGS ============
CREATE TABLE public.ai_verification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID REFERENCES public.payments(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  model TEXT,
  prompt TEXT,
  raw_response JSONB,
  extracted JSONB,
  confidence NUMERIC(5,2),
  decision TEXT,
  duration_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_verification_logs TO authenticated;
GRANT ALL ON public.ai_verification_logs TO service_role;
ALTER TABLE public.ai_verification_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_logs_staff" ON public.ai_verification_logs FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- ============ ACTIVITY LOGS ============
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  metadata JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.activity_logs TO authenticated;
GRANT ALL ON public.activity_logs TO service_role;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activity_own_or_staff" ON public.activity_logs FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "activity_insert_own" ON public.activity_logs FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() OR user_id IS NULL);

-- ============ TRIGGERS ============
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER products_touch BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER orders_touch BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Recompute product ratings on review changes
CREATE OR REPLACE FUNCTION public.recompute_product_rating()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE pid UUID;
BEGIN
  pid := COALESCE(NEW.product_id, OLD.product_id);
  UPDATE public.products SET
    rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM public.reviews WHERE product_id = pid AND is_hidden = false), 0),
    rating_count = (SELECT COUNT(*) FROM public.reviews WHERE product_id = pid AND is_hidden = false)
  WHERE id = pid;
  RETURN NULL;
END; $$;
CREATE TRIGGER reviews_rating_recompute AFTER INSERT OR UPDATE OR DELETE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.recompute_product_rating();

-- ============ STORAGE POLICIES ============
-- products bucket: public read (signed URLs work too), staff write
CREATE POLICY "products_bucket_read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'products');
CREATE POLICY "products_bucket_write" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'products' AND public.is_staff(auth.uid()));
CREATE POLICY "products_bucket_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'products' AND public.is_staff(auth.uid()));
CREATE POLICY "products_bucket_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'products' AND public.is_staff(auth.uid()));

-- avatars bucket: user folder
CREATE POLICY "avatars_read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'avatars');
CREATE POLICY "avatars_write_own" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "avatars_update_own" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- screenshots bucket: user uploads to own folder, staff reads all
CREATE POLICY "screenshots_insert_own" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'screenshots' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "screenshots_read_own_or_staff" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'screenshots' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_staff(auth.uid())));

-- files bucket: staff only direct; users get signed urls via server fn
CREATE POLICY "files_staff_all" ON storage.objects FOR ALL TO authenticated USING (bucket_id = 'files' AND public.is_staff(auth.uid())) WITH CHECK (bucket_id = 'files' AND public.is_staff(auth.uid()));

-- ============ SEED ============
INSERT INTO public.categories (slug, name_my, name_en, description_my, description_en, icon, sort_order) VALUES
  ('prompt-packs', 'Prompt Pack များ', 'Prompt Packs', 'AI Prompt အကောင်းဆုံးများ', 'Curated AI prompt collections', '✨', 1),
  ('notion-templates', 'Notion Template များ', 'Notion Templates', 'Productivity Notion templates', 'Notion productivity templates', '📋', 2),
  ('canva-templates', 'Canva Template များ', 'Canva Templates', 'Design ready Canva templates', 'Ready-to-edit Canva designs', '🎨', 3),
  ('ebooks', 'E-Book များ', 'E-Books', 'ဒစ်ဂျစ်တယ်စာအုပ်များ', 'Digital books and guides', '📚', 4),
  ('courses', 'သင်တန်းများ', 'Courses', 'Online learning courses', 'Online video courses', '🎓', 5),
  ('software', 'Software နှင့် Tools', 'Software & Tools', 'Digital software downloads', 'Software and digital tools', '💻', 6);

INSERT INTO public.products (slug, category_id, name_my, name_en, short_description_my, short_description_en, description_my, description_en, price, discount_price, is_featured, is_trending, tags, product_type)
SELECT
  'starter-prompt-pack', c.id,
  'အစပြုသူများအတွက် Prompt Pack',
  'Starter AI Prompt Pack',
  '၁၀၀+ စမ်းသပ်ပြီး prompts များ',
  '100+ tested prompts to kickstart AI',
  'ChatGPT, Claude, Gemini အတွက် curated prompts များဖြင့် သင်၏ AI workflow ကို မြှင့်တင်လိုက်ပါ။',
  'A curated collection of 100+ tested prompts for ChatGPT, Claude, and Gemini.',
  15000, 9900, true, true, ARRAY['ai','prompts','beginner'], 'pdf'
FROM public.categories c WHERE c.slug='prompt-packs';

INSERT INTO public.products (slug, category_id, name_my, name_en, short_description_my, short_description_en, price, is_featured, tags, product_type)
SELECT 'notion-creator-os', c.id, 'Notion Creator OS', 'Notion Creator OS', 'Creator များအတွက် all-in-one Notion system', 'All-in-one Notion system for creators', 29000, true, ARRAY['notion','productivity'], 'notion' FROM public.categories c WHERE c.slug='notion-templates';

INSERT INTO public.products (slug, category_id, name_my, name_en, short_description_my, short_description_en, price, discount_price, is_trending, tags, product_type)
SELECT 'instagram-canva-kit', c.id, 'Instagram Canva Kit', 'Instagram Canva Kit', '၅၀ ခု post template များ', '50 stunning post templates', 19000, 12000, true, ARRAY['canva','instagram'], 'canva' FROM public.categories c WHERE c.slug='canva-templates';

INSERT INTO public.products (slug, category_id, name_my, name_en, short_description_my, short_description_en, price, tags, product_type)
SELECT 'mm-startup-guide', c.id, 'မြန်မာ Startup လမ်းညွှန်', 'Myanmar Startup Guide', 'Local market အတွက် playbook', 'A playbook for the local market', 8500, ARRAY['ebook','startup'], 'pdf' FROM public.categories c WHERE c.slug='ebooks';
