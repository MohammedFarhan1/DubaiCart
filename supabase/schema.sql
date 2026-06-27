-- ============================================================
-- DubaiCart — Complete Database Schema
-- Platform : Supabase (PostgreSQL)
-- Run this entire script in the Supabase SQL Editor
-- ============================================================

-- ============================================================
-- 1. EXTENSIONS
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- 2. ENUMS
-- ============================================================

CREATE TYPE user_role         AS ENUM ('customer','seller','admin');
CREATE TYPE seller_status     AS ENUM ('pending','active','suspended','rejected');
CREATE TYPE product_status    AS ENUM ('draft','pending_review','active','inactive','rejected');
CREATE TYPE order_status      AS ENUM ('pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','refunded');
CREATE TYPE payment_status    AS ENUM ('pending','paid','failed','refunded','partially_refunded');
CREATE TYPE payment_method    AS ENUM ('card','cash_on_delivery','bank_transfer','apple_pay','google_pay');
CREATE TYPE notification_type AS ENUM ('order_update','product_approved','product_rejected','review_received','promotion','system','seller_approved','seller_rejected','payout_processed');
CREATE TYPE return_status     AS ENUM ('requested','approved','rejected','picked_up','refunded');
CREATE TYPE address_type      AS ENUM ('home','office','other');
CREATE TYPE variant_type      AS ENUM ('size','color','material','storage','other');
CREATE TYPE payout_status     AS ENUM ('pending','processing','completed','failed');
CREATE TYPE banner_position   AS ENUM ('home_hero','home_middle','category','sidebar');
CREATE TYPE discount_type     AS ENUM ('percentage','fixed');
CREATE TYPE product_condition AS ENUM ('new','used','refurbished');

-- ============================================================
-- 3. TABLES
-- ============================================================

-- ── PROFILES (extends auth.users) ────────────────────────
CREATE TABLE public.profiles (
    id                 UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email              TEXT NOT NULL,
    full_name          TEXT,
    avatar_url         TEXT,
    phone              TEXT,
    role               user_role NOT NULL DEFAULT 'customer',
    is_verified        BOOLEAN DEFAULT FALSE,
    is_active          BOOLEAN DEFAULT TRUE,
    date_of_birth      DATE,
    gender             TEXT CHECK (gender IN ('male','female','other','prefer_not_to_say')),
    preferred_language TEXT DEFAULT 'en',
    preferred_currency TEXT DEFAULT 'AED',
    created_at         TIMESTAMPTZ DEFAULT NOW(),
    updated_at         TIMESTAMPTZ DEFAULT NOW()
);

-- ── ADDRESSES ────────────────────────────────────────────
CREATE TABLE public.addresses (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type          address_type DEFAULT 'home',
    full_name     TEXT NOT NULL,
    phone         TEXT NOT NULL,
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    city          TEXT NOT NULL,
    emirate       TEXT NOT NULL,
    country       TEXT NOT NULL DEFAULT 'UAE',
    postal_code   TEXT,
    is_default    BOOLEAN DEFAULT FALSE,
    latitude      DECIMAL(10,8),
    longitude     DECIMAL(11,8),
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── CATEGORIES ────────────────────────────────────────────
CREATE TABLE public.categories (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name             TEXT NOT NULL,
    slug             TEXT NOT NULL UNIQUE,
    description      TEXT,
    image_url        TEXT,
    icon             TEXT,
    parent_id        UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    sort_order       INTEGER DEFAULT 0,
    is_active        BOOLEAN DEFAULT TRUE,
    meta_title       TEXT,
    meta_description TEXT,
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── SELLERS ───────────────────────────────────────────────
CREATE TABLE public.sellers (
    id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id              UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    business_name        TEXT NOT NULL,
    business_name_ar     TEXT,
    slug                 TEXT NOT NULL UNIQUE,
    description          TEXT,
    description_ar       TEXT,
    logo_url             TEXT,
    cover_url            TEXT,
    email                TEXT NOT NULL,
    phone                TEXT NOT NULL,
    whatsapp             TEXT,
    website              TEXT,
    trade_license        TEXT,
    trade_license_expiry DATE,
    vat_number           TEXT,
    bank_account_name    TEXT,
    bank_account_number  TEXT,
    bank_name            TEXT,
    bank_iban            TEXT,
    emirate              TEXT NOT NULL,
    address              TEXT,
    status               seller_status DEFAULT 'pending',
    rejection_reason     TEXT,
    rating               DECIMAL(3,2) DEFAULT 0.00,
    total_reviews        INTEGER DEFAULT 0,
    total_sales          INTEGER DEFAULT 0,
    total_products       INTEGER DEFAULT 0,
    commission_rate      DECIMAL(5,2) DEFAULT 10.00,
    is_featured          BOOLEAN DEFAULT FALSE,
    approved_at          TIMESTAMPTZ,
    approved_by          UUID REFERENCES public.profiles(id),
    created_at           TIMESTAMPTZ DEFAULT NOW(),
    updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ── PRODUCTS ──────────────────────────────────────────────
CREATE TABLE public.products (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id           UUID NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
    category_id         UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    name                TEXT NOT NULL,
    name_ar             TEXT,
    slug                TEXT NOT NULL UNIQUE,
    description         TEXT,
    description_ar      TEXT,
    short_description   TEXT,
    sku                 TEXT UNIQUE,
    barcode             TEXT,
    price               DECIMAL(12,2) NOT NULL,
    compare_at_price    DECIMAL(12,2),
    cost_price          DECIMAL(12,2),
    currency            TEXT DEFAULT 'AED',
    stock_quantity      INTEGER NOT NULL DEFAULT 0,
    low_stock_threshold INTEGER DEFAULT 10,
    track_inventory     BOOLEAN DEFAULT TRUE,
    allow_backorder     BOOLEAN DEFAULT FALSE,
    weight              DECIMAL(10,3),
    weight_unit         TEXT DEFAULT 'kg',
    length              DECIMAL(10,2),
    width               DECIMAL(10,2),
    height              DECIMAL(10,2),
    dimension_unit      TEXT DEFAULT 'cm',
    brand               TEXT,
    condition           product_condition DEFAULT 'new',
    tags                TEXT[],
    status              product_status DEFAULT 'draft',
    rejection_reason    TEXT,
    is_featured         BOOLEAN DEFAULT FALSE,
    is_digital          BOOLEAN DEFAULT FALSE,
    requires_shipping   BOOLEAN DEFAULT TRUE,
    tax_rate            DECIMAL(5,2) DEFAULT 5.00,
    rating              DECIMAL(3,2) DEFAULT 0.00,
    total_reviews       INTEGER DEFAULT 0,
    total_sales         INTEGER DEFAULT 0,
    view_count          INTEGER DEFAULT 0,
    wishlist_count      INTEGER DEFAULT 0,
    meta_title          TEXT,
    meta_description    TEXT,
    approved_at         TIMESTAMPTZ,
    approved_by         UUID REFERENCES public.profiles(id),
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ── PRODUCT IMAGES ────────────────────────────────────────
CREATE TABLE public.product_images (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    url        TEXT NOT NULL,
    alt_text   TEXT,
    sort_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── PRODUCT VARIANTS ──────────────────────────────────────
CREATE TABLE public.product_variants (
    id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id     UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    name           TEXT NOT NULL,
    type           variant_type NOT NULL,
    value          TEXT NOT NULL,
    price_modifier DECIMAL(12,2) DEFAULT 0.00,
    stock_quantity INTEGER DEFAULT 0,
    sku            TEXT,
    image_url      TEXT,
    is_active      BOOLEAN DEFAULT TRUE,
    sort_order     INTEGER DEFAULT 0,
    created_at     TIMESTAMPTZ DEFAULT NOW(),
    updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ── CART ITEMS ────────────────────────────────────────────
CREATE TABLE public.cart_items (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    quantity   INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, product_id, variant_id)
);

-- ── WISHLIST ──────────────────────────────────────────────
CREATE TABLE public.wishlist_items (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, product_id)
);

-- ── COUPONS ───────────────────────────────────────────────
CREATE TABLE public.coupons (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id               UUID REFERENCES public.sellers(id) ON DELETE CASCADE,
    code                    TEXT NOT NULL UNIQUE,
    description             TEXT,
    discount_type           discount_type NOT NULL,
    discount_value          DECIMAL(12,2) NOT NULL,
    minimum_order_amount    DECIMAL(12,2) DEFAULT 0,
    maximum_discount_amount DECIMAL(12,2),
    usage_limit             INTEGER,
    usage_count             INTEGER DEFAULT 0,
    per_user_limit          INTEGER DEFAULT 1,
    is_active               BOOLEAN DEFAULT TRUE,
    starts_at               TIMESTAMPTZ DEFAULT NOW(),
    expires_at              TIMESTAMPTZ,
    created_at              TIMESTAMPTZ DEFAULT NOW(),
    updated_at              TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.coupon_usage (
    id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    coupon_id UUID NOT NULL REFERENCES public.coupons(id) ON DELETE CASCADE,
    user_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    order_id  UUID,   -- FK added after orders table
    used_at   TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (coupon_id, user_id, order_id)
);

-- ── ORDERS ────────────────────────────────────────────────
CREATE TABLE public.orders (
    id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number           TEXT NOT NULL UNIQUE,
    user_id                UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    status                 order_status DEFAULT 'pending',
    payment_status         payment_status DEFAULT 'pending',
    payment_method         payment_method,
    payment_reference      TEXT,
    subtotal               DECIMAL(12,2) NOT NULL,
    tax_amount             DECIMAL(12,2) DEFAULT 0,
    shipping_amount        DECIMAL(12,2) DEFAULT 0,
    discount_amount        DECIMAL(12,2) DEFAULT 0,
    total_amount           DECIMAL(12,2) NOT NULL,
    currency               TEXT DEFAULT 'AED',
    coupon_id              UUID REFERENCES public.coupons(id),
    coupon_code            TEXT,
    -- Shipping address snapshot
    shipping_full_name     TEXT NOT NULL,
    shipping_phone         TEXT NOT NULL,
    shipping_address_line1 TEXT NOT NULL,
    shipping_address_line2 TEXT,
    shipping_city          TEXT NOT NULL,
    shipping_emirate       TEXT NOT NULL,
    shipping_country       TEXT NOT NULL DEFAULT 'UAE',
    shipping_postal_code   TEXT,
    -- Billing address snapshot
    billing_full_name      TEXT,
    billing_address_line1  TEXT,
    billing_city           TEXT,
    billing_emirate        TEXT,
    billing_country        TEXT DEFAULT 'UAE',
    notes                  TEXT,
    estimated_delivery     DATE,
    delivered_at           TIMESTAMPTZ,
    cancelled_at           TIMESTAMPTZ,
    cancellation_reason    TEXT,
    created_at             TIMESTAMPTZ DEFAULT NOW(),
    updated_at             TIMESTAMPTZ DEFAULT NOW()
);

-- Deferred FK: coupon_usage → orders
ALTER TABLE public.coupon_usage
    ADD CONSTRAINT coupon_usage_order_id_fkey
    FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE SET NULL;

-- ── ORDER ITEMS ───────────────────────────────────────────
CREATE TABLE public.order_items (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id          UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id        UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    seller_id         UUID NOT NULL REFERENCES public.sellers(id) ON DELETE RESTRICT,
    variant_id        UUID REFERENCES public.product_variants(id),
    -- Snapshot at purchase time
    product_name      TEXT NOT NULL,
    product_image     TEXT,
    variant_name      TEXT,
    sku               TEXT,
    quantity          INTEGER NOT NULL CHECK (quantity > 0),
    unit_price        DECIMAL(12,2) NOT NULL,
    tax_rate          DECIMAL(5,2) DEFAULT 5.00,
    tax_amount        DECIMAL(12,2) DEFAULT 0,
    discount_amount   DECIMAL(12,2) DEFAULT 0,
    total_price       DECIMAL(12,2) NOT NULL,
    -- Fulfillment
    status            order_status DEFAULT 'pending',
    tracking_number   TEXT,
    tracking_url      TEXT,
    courier           TEXT,
    -- Seller payout
    commission_rate   DECIMAL(5,2),
    commission_amount DECIMAL(12,2),
    seller_payout     DECIMAL(12,2),
    is_paid_to_seller BOOLEAN DEFAULT FALSE,
    paid_to_seller_at TIMESTAMPTZ,
    created_at        TIMESTAMPTZ DEFAULT NOW(),
    updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ── ORDER TRACKING / STATUS HISTORY ──────────────────────
CREATE TABLE public.order_tracking (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id      UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    order_item_id UUID REFERENCES public.order_items(id) ON DELETE CASCADE,
    status        order_status NOT NULL,
    title         TEXT NOT NULL,
    description   TEXT,
    location      TEXT,
    updated_by    UUID REFERENCES public.profiles(id),
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── RETURNS ───────────────────────────────────────────────
CREATE TABLE public.returns (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id      UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
    user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    status        return_status DEFAULT 'requested',
    reason        TEXT NOT NULL,
    description   TEXT,
    refund_amount DECIMAL(12,2),
    refunded_at   TIMESTAMPTZ,
    approved_by   UUID REFERENCES public.profiles(id),
    approved_at   TIMESTAMPTZ,
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.return_items (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    return_id     UUID NOT NULL REFERENCES public.returns(id) ON DELETE CASCADE,
    order_item_id UUID NOT NULL REFERENCES public.order_items(id) ON DELETE RESTRICT,
    quantity      INTEGER NOT NULL CHECK (quantity > 0),
    reason        TEXT,
    condition     TEXT,
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── REVIEWS ───────────────────────────────────────────────
CREATE TABLE public.reviews (
    id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id           UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id              UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    order_item_id        UUID REFERENCES public.order_items(id) ON DELETE SET NULL,
    rating               INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title                TEXT,
    comment              TEXT,
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    is_approved          BOOLEAN DEFAULT TRUE,
    helpful_count        INTEGER DEFAULT 0,
    created_at           TIMESTAMPTZ DEFAULT NOW(),
    updated_at           TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, order_item_id)
);

CREATE TABLE public.review_images (
    id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    review_id UUID NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
    url       TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.review_helpful (
    id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    review_id UUID NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
    user_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (review_id, user_id)
);

-- ── NOTIFICATIONS ─────────────────────────────────────────
CREATE TABLE public.notifications (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type       notification_type NOT NULL,
    title      TEXT NOT NULL,
    message    TEXT NOT NULL,
    data       JSONB,
    action_url TEXT,
    is_read    BOOLEAN DEFAULT FALSE,
    read_at    TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── SELLER ANALYTICS (daily snapshots) ───────────────────
CREATE TABLE public.seller_analytics (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id           UUID NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
    date                DATE NOT NULL,
    total_orders        INTEGER DEFAULT 0,
    total_revenue       DECIMAL(12,2) DEFAULT 0,
    total_items_sold    INTEGER DEFAULT 0,
    total_views         INTEGER DEFAULT 0,
    total_new_customers INTEGER DEFAULT 0,
    conversion_rate     DECIMAL(5,2) DEFAULT 0,
    average_order_value DECIMAL(12,2) DEFAULT 0,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (seller_id, date)
);

-- ── PRODUCT VIEWS ─────────────────────────────────────────
CREATE TABLE public.product_views (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    session_id TEXT,
    ip_address TEXT,
    user_agent TEXT,
    referrer   TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── SELLER PAYOUTS ────────────────────────────────────────
CREATE TABLE public.seller_payouts (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id    UUID NOT NULL REFERENCES public.sellers(id) ON DELETE RESTRICT,
    amount       DECIMAL(12,2) NOT NULL,
    currency     TEXT DEFAULT 'AED',
    status       payout_status DEFAULT 'pending',
    reference    TEXT,
    notes        TEXT,
    period_start DATE,
    period_end   DATE,
    processed_by UUID REFERENCES public.profiles(id),
    processed_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ DEFAULT NOW(),
    updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── BANNERS / PROMOTIONS ──────────────────────────────────
CREATE TABLE public.banners (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title       TEXT NOT NULL,
    subtitle    TEXT,
    image_url   TEXT NOT NULL,
    link_url    TEXT,
    button_text TEXT,
    position    banner_position DEFAULT 'home_hero',
    sort_order  INTEGER DEFAULT 0,
    is_active   BOOLEAN DEFAULT TRUE,
    starts_at   TIMESTAMPTZ,
    expires_at  TIMESTAMPTZ,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── SYSTEM SETTINGS ───────────────────────────────────────
CREATE TABLE public.system_settings (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key         TEXT NOT NULL UNIQUE,
    value       JSONB NOT NULL,
    description TEXT,
    updated_by  UUID REFERENCES public.profiles(id),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. INDEXES
-- ============================================================

CREATE INDEX idx_profiles_role         ON public.profiles(role);
CREATE INDEX idx_profiles_email        ON public.profiles(email);
CREATE INDEX idx_addresses_user_id     ON public.addresses(user_id);
CREATE INDEX idx_categories_slug       ON public.categories(slug);
CREATE INDEX idx_categories_parent     ON public.categories(parent_id);
CREATE INDEX idx_categories_active     ON public.categories(is_active);
CREATE INDEX idx_sellers_user_id       ON public.sellers(user_id);
CREATE INDEX idx_sellers_slug          ON public.sellers(slug);
CREATE INDEX idx_sellers_status        ON public.sellers(status);
CREATE INDEX idx_sellers_featured      ON public.sellers(is_featured);
CREATE INDEX idx_products_seller_id    ON public.products(seller_id);
CREATE INDEX idx_products_category_id  ON public.products(category_id);
CREATE INDEX idx_products_slug         ON public.products(slug);
CREATE INDEX idx_products_status       ON public.products(status);
CREATE INDEX idx_products_price        ON public.products(price);
CREATE INDEX idx_products_rating       ON public.products(rating DESC);
CREATE INDEX idx_products_featured     ON public.products(is_featured);
CREATE INDEX idx_products_created_at   ON public.products(created_at DESC);
CREATE INDEX idx_products_tags         ON public.products USING GIN(tags);
CREATE INDEX idx_products_name_trgm    ON public.products USING GIN(name gin_trgm_ops);
CREATE INDEX idx_product_images_pid    ON public.product_images(product_id);
CREATE INDEX idx_product_variants_pid  ON public.product_variants(product_id);
CREATE INDEX idx_cart_user_id          ON public.cart_items(user_id);
CREATE INDEX idx_wishlist_user_id      ON public.wishlist_items(user_id);
CREATE INDEX idx_wishlist_product_id   ON public.wishlist_items(product_id);
CREATE INDEX idx_coupons_code          ON public.coupons(code);
CREATE INDEX idx_coupon_usage_user     ON public.coupon_usage(user_id);
CREATE INDEX idx_orders_user_id        ON public.orders(user_id);
CREATE INDEX idx_orders_status         ON public.orders(status);
CREATE INDEX idx_orders_created_at     ON public.orders(created_at DESC);
CREATE INDEX idx_orders_number         ON public.orders(order_number);
CREATE INDEX idx_order_items_order_id  ON public.order_items(order_id);
CREATE INDEX idx_order_items_seller_id ON public.order_items(seller_id);
CREATE INDEX idx_order_items_product   ON public.order_items(product_id);
CREATE INDEX idx_tracking_order_id     ON public.order_tracking(order_id);
CREATE INDEX idx_reviews_product_id    ON public.reviews(product_id);
CREATE INDEX idx_reviews_user_id       ON public.reviews(user_id);
CREATE INDEX idx_notifications_user    ON public.notifications(user_id);
CREATE INDEX idx_notifications_read    ON public.notifications(is_read);
CREATE INDEX idx_notifications_created ON public.notifications(created_at DESC);
CREATE INDEX idx_product_views_pid     ON public.product_views(product_id);
CREATE INDEX idx_analytics_seller      ON public.seller_analytics(seller_id);
CREATE INDEX idx_analytics_date        ON public.seller_analytics(date DESC);

-- ============================================================
-- 5. FUNCTIONS & TRIGGERS
-- ============================================================

-- ── updated_at auto-stamp ─────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DO $$
DECLARE t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'profiles','addresses','categories','sellers','products',
        'product_variants','cart_items','coupons','orders','order_items',
        'returns','reviews','seller_payouts','banners'
    ] LOOP
        EXECUTE FORMAT(
            'CREATE TRIGGER trg_%I_updated_at
             BEFORE UPDATE ON public.%I
             FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();', t, t
        );
    END LOOP;
END;
$$;

-- ── Auto-create profile on signup ─────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'customer')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── Auto-generate order number DC-YYYYMMDD-XXXXX ─────────
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
    v_num    TEXT;
    v_exists BOOLEAN;
BEGIN
    LOOP
        v_num := 'DC-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' ||
                 LPAD(FLOOR(RANDOM() * 100000)::TEXT, 5, '0');
        SELECT EXISTS (SELECT 1 FROM public.orders WHERE order_number = v_num)
        INTO v_exists;
        EXIT WHEN NOT v_exists;
    END LOOP;
    RETURN v_num;
END;
$$;

CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
        NEW.order_number := generate_order_number();
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_orders_set_number
    BEFORE INSERT ON public.orders
    FOR EACH ROW EXECUTE FUNCTION set_order_number();

-- ── Recalculate product rating after review change ────────
CREATE OR REPLACE FUNCTION refresh_product_rating()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE v_pid UUID := COALESCE(NEW.product_id, OLD.product_id);
BEGIN
    UPDATE public.products SET
        rating        = COALESCE((
                            SELECT ROUND(AVG(rating)::NUMERIC, 2)
                            FROM   public.reviews
                            WHERE  product_id = v_pid AND is_approved = TRUE
                        ), 0),
        total_reviews = (
                            SELECT COUNT(*)
                            FROM   public.reviews
                            WHERE  product_id = v_pid AND is_approved = TRUE
                        )
    WHERE id = v_pid;
    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_reviews_refresh_rating
    AFTER INSERT OR UPDATE OR DELETE ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION refresh_product_rating();

-- ── Update seller aggregate stats when product changes ────
CREATE OR REPLACE FUNCTION refresh_seller_stats()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    UPDATE public.sellers SET
        rating         = COALESCE((
                             SELECT ROUND(AVG(p.rating)::NUMERIC, 2)
                             FROM   public.products p
                             WHERE  p.seller_id = NEW.seller_id AND p.status = 'active'
                         ), 0),
        total_reviews  = COALESCE((
                             SELECT SUM(p.total_reviews)
                             FROM   public.products p
                             WHERE  p.seller_id = NEW.seller_id
                         ), 0),
        total_products = (
                             SELECT COUNT(*)
                             FROM   public.products p
                             WHERE  p.seller_id = NEW.seller_id AND p.status = 'active'
                         )
    WHERE id = NEW.seller_id;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_products_refresh_seller
    AFTER INSERT OR UPDATE ON public.products
    FOR EACH ROW EXECUTE FUNCTION refresh_seller_stats();

-- ── Decrement stock & increment sales on order confirm ────
CREATE OR REPLACE FUNCTION handle_order_item_confirmed()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.status = 'confirmed' AND (OLD.status IS DISTINCT FROM 'confirmed') THEN
        UPDATE public.products SET
            total_sales    = total_sales + NEW.quantity,
            stock_quantity = CASE
                WHEN track_inventory THEN GREATEST(0, stock_quantity - NEW.quantity)
                ELSE stock_quantity
            END
        WHERE id = NEW.product_id;

        UPDATE public.sellers SET
            total_sales = total_sales + 1
        WHERE id = NEW.seller_id;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_order_items_confirmed
    AFTER UPDATE ON public.order_items
    FOR EACH ROW EXECUTE FUNCTION handle_order_item_confirmed();

-- ── Keep product wishlist_count in sync ───────────────────
CREATE OR REPLACE FUNCTION sync_wishlist_count()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.products SET wishlist_count = wishlist_count + 1 WHERE id = NEW.product_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.products SET wishlist_count = GREATEST(0, wishlist_count - 1) WHERE id = OLD.product_id;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_wishlist_sync_count
    AFTER INSERT OR DELETE ON public.wishlist_items
    FOR EACH ROW EXECUTE FUNCTION sync_wishlist_count();

-- ── Keep review helpful_count in sync ────────────────────
CREATE OR REPLACE FUNCTION sync_helpful_count()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.reviews SET helpful_count = helpful_count + 1 WHERE id = NEW.review_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.reviews SET helpful_count = GREATEST(0, helpful_count - 1) WHERE id = OLD.review_id;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_review_helpful_sync
    AFTER INSERT OR DELETE ON public.review_helpful
    FOR EACH ROW EXECUTE FUNCTION sync_helpful_count();

-- ── Increment product view_count ──────────────────────────
CREATE OR REPLACE FUNCTION increment_product_view()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    UPDATE public.products SET view_count = view_count + 1 WHERE id = NEW.product_id;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_product_view_increment
    AFTER INSERT ON public.product_views
    FOR EACH ROW EXECUTE FUNCTION increment_product_view();

-- ============================================================
-- 6. HELPER FUNCTIONS  (used by RLS policies)
-- ============================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE SQL SECURITY DEFINER STABLE AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_seller()
RETURNS BOOLEAN LANGUAGE SQL SECURITY DEFINER STABLE AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'seller'
    );
$$;

CREATE OR REPLACE FUNCTION public.get_seller_id()
RETURNS UUID LANGUAGE SQL SECURITY DEFINER STABLE AS $$
    SELECT id FROM public.sellers WHERE user_id = auth.uid();
$$;

-- ============================================================
-- 7. ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sellers          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_usage     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_tracking   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.returns          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_images    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_helpful   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_views    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_payouts   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings  ENABLE ROW LEVEL SECURITY;

-- ── PROFILES ──────────────────────────────────────────────
CREATE POLICY "profiles_select_all"   ON public.profiles FOR SELECT USING (TRUE);
CREATE POLICY "profiles_update_own"   ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_admin_all"    ON public.profiles FOR ALL    USING (is_admin());

-- ── ADDRESSES ─────────────────────────────────────────────
CREATE POLICY "addr_own_all"   ON public.addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "addr_admin_all" ON public.addresses FOR ALL USING (is_admin());

-- ── CATEGORIES ────────────────────────────────────────────
CREATE POLICY "cat_select_all"   ON public.categories FOR SELECT USING (TRUE);
CREATE POLICY "cat_admin_manage" ON public.categories FOR ALL    USING (is_admin());

-- ── SELLERS ───────────────────────────────────────────────
CREATE POLICY "sellers_select"     ON public.sellers FOR SELECT
    USING (status = 'active' OR auth.uid() = user_id OR is_admin());
CREATE POLICY "sellers_insert_own" ON public.sellers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "sellers_update_own" ON public.sellers FOR UPDATE USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "sellers_admin_all"  ON public.sellers FOR DELETE USING (is_admin());

-- ── PRODUCTS ──────────────────────────────────────────────
CREATE POLICY "products_select" ON public.products FOR SELECT
    USING (status = 'active' OR seller_id = get_seller_id() OR is_admin());
CREATE POLICY "products_insert" ON public.products FOR INSERT
    WITH CHECK (seller_id = get_seller_id());
CREATE POLICY "products_update" ON public.products FOR UPDATE
    USING (seller_id = get_seller_id() OR is_admin());
CREATE POLICY "products_delete" ON public.products FOR DELETE
    USING (seller_id = get_seller_id() OR is_admin());

-- ── PRODUCT IMAGES ────────────────────────────────────────
CREATE POLICY "pimages_select_all"    ON public.product_images FOR SELECT USING (TRUE);
CREATE POLICY "pimages_seller_manage" ON public.product_images FOR ALL USING (
    EXISTS (SELECT 1 FROM public.products WHERE id = product_id AND seller_id = get_seller_id())
    OR is_admin()
);

-- ── PRODUCT VARIANTS ──────────────────────────────────────
CREATE POLICY "pvariants_select_all"    ON public.product_variants FOR SELECT USING (TRUE);
CREATE POLICY "pvariants_seller_manage" ON public.product_variants FOR ALL USING (
    EXISTS (SELECT 1 FROM public.products WHERE id = product_id AND seller_id = get_seller_id())
    OR is_admin()
);

-- ── CART ──────────────────────────────────────────────────
CREATE POLICY "cart_own_all" ON public.cart_items FOR ALL USING (auth.uid() = user_id);

-- ── WISHLIST ──────────────────────────────────────────────
CREATE POLICY "wish_own_all" ON public.wishlist_items FOR ALL USING (auth.uid() = user_id);

-- ── COUPONS ───────────────────────────────────────────────
CREATE POLICY "coupons_select" ON public.coupons FOR SELECT
    USING (is_active = TRUE OR seller_id = get_seller_id() OR is_admin());
CREATE POLICY "coupons_seller_manage" ON public.coupons FOR ALL
    USING (seller_id = get_seller_id() OR is_admin());

CREATE POLICY "coupon_usage_own"   ON public.coupon_usage FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "coupon_usage_admin" ON public.coupon_usage FOR ALL USING (is_admin());

-- ── ORDERS ────────────────────────────────────────────────
CREATE POLICY "orders_own_select" ON public.orders FOR SELECT USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "orders_own_insert" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "orders_own_update" ON public.orders FOR UPDATE USING (auth.uid() = user_id OR is_admin());

-- ── ORDER ITEMS ───────────────────────────────────────────
CREATE POLICY "oitems_select" ON public.order_items FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
    OR seller_id = get_seller_id()
    OR is_admin()
);
CREATE POLICY "oitems_insert"        ON public.order_items FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "oitems_seller_update" ON public.order_items FOR UPDATE
    USING (seller_id = get_seller_id() OR is_admin());

-- ── ORDER TRACKING ────────────────────────────────────────
CREATE POLICY "tracking_select" ON public.order_tracking FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
    OR is_admin()
);
CREATE POLICY "tracking_insert" ON public.order_tracking FOR INSERT
    WITH CHECK (is_admin() OR is_seller());

-- ── RETURNS ───────────────────────────────────────────────
CREATE POLICY "returns_own_select" ON public.returns FOR SELECT USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "returns_own_insert" ON public.returns FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "returns_admin_all"  ON public.returns FOR ALL USING (is_admin());

CREATE POLICY "return_items_select" ON public.return_items FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.returns WHERE id = return_id AND user_id = auth.uid())
    OR is_admin()
);
CREATE POLICY "return_items_insert" ON public.return_items FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.returns WHERE id = return_id AND user_id = auth.uid())
);

-- ── REVIEWS ───────────────────────────────────────────────
CREATE POLICY "reviews_select" ON public.reviews FOR SELECT
    USING (is_approved = TRUE OR auth.uid() = user_id OR is_admin());
CREATE POLICY "reviews_insert" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reviews_update" ON public.reviews FOR UPDATE USING (auth.uid() = user_id OR is_admin());
CREATE POLICY "reviews_delete" ON public.reviews FOR DELETE USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "rimages_select_all"   ON public.review_images FOR SELECT USING (TRUE);
CREATE POLICY "rimages_owner_manage" ON public.review_images FOR ALL USING (
    EXISTS (SELECT 1 FROM public.reviews WHERE id = review_id AND user_id = auth.uid())
    OR is_admin()
);

CREATE POLICY "helpful_select_all" ON public.review_helpful FOR SELECT USING (TRUE);
CREATE POLICY "helpful_own_all"    ON public.review_helpful FOR ALL  USING (auth.uid() = user_id);

-- ── NOTIFICATIONS ─────────────────────────────────────────
CREATE POLICY "notif_own_select"    ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "notif_own_update"    ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "notif_system_insert" ON public.notifications FOR INSERT WITH CHECK (TRUE);

-- ── SELLER ANALYTICS ──────────────────────────────────────
CREATE POLICY "analytics_seller_select" ON public.seller_analytics FOR SELECT
    USING (seller_id = get_seller_id() OR is_admin());
CREATE POLICY "analytics_admin_all"     ON public.seller_analytics FOR ALL USING (is_admin());

-- ── PRODUCT VIEWS ─────────────────────────────────────────
CREATE POLICY "pviews_insert_all"    ON public.product_views FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "pviews_seller_select" ON public.product_views FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.products WHERE id = product_id AND seller_id = get_seller_id())
    OR is_admin()
);

-- ── SELLER PAYOUTS ────────────────────────────────────────
CREATE POLICY "payouts_seller_select" ON public.seller_payouts FOR SELECT
    USING (seller_id = get_seller_id() OR is_admin());
CREATE POLICY "payouts_admin_all"     ON public.seller_payouts FOR ALL USING (is_admin());

-- ── BANNERS ───────────────────────────────────────────────
CREATE POLICY "banners_select_active" ON public.banners FOR SELECT USING (is_active = TRUE OR is_admin());
CREATE POLICY "banners_admin_all"     ON public.banners FOR ALL    USING (is_admin());

-- ── SYSTEM SETTINGS ───────────────────────────────────────
CREATE POLICY "settings_select_auth" ON public.system_settings FOR SELECT
    USING (auth.role() = 'authenticated');
CREATE POLICY "settings_admin_all"   ON public.system_settings FOR ALL USING (is_admin());

-- ============================================================
-- 8. VIEWS
-- ============================================================

-- Active products with seller + category info
CREATE OR REPLACE VIEW public.v_products_active AS
SELECT
    p.id,
    p.name,
    p.slug,
    p.price,
    p.compare_at_price,
    p.rating,
    p.total_reviews,
    p.total_sales,
    p.stock_quantity,
    p.is_featured,
    p.brand,
    p.condition,
    p.tags,
    p.created_at,
    s.business_name AS seller_name,
    s.slug          AS seller_slug,
    s.logo_url      AS seller_logo,
    c.name          AS category_name,
    c.slug          AS category_slug,
    (
        SELECT pi.url
        FROM   public.product_images pi
        WHERE  pi.product_id = p.id AND pi.is_primary = TRUE
        LIMIT  1
    ) AS primary_image
FROM       public.products   p
INNER JOIN public.sellers    s ON s.id = p.seller_id
INNER JOIN public.categories c ON c.id = p.category_id
WHERE p.status = 'active'
  AND s.status = 'active';

-- Order summary per user
CREATE OR REPLACE VIEW public.v_order_summary AS
SELECT
    o.id,
    o.order_number,
    o.status,
    o.payment_status,
    o.total_amount,
    o.currency,
    o.created_at,
    o.estimated_delivery,
    o.user_id,
    (SELECT COUNT(*) FROM public.order_items oi WHERE oi.order_id = o.id) AS item_count
FROM public.orders o;

-- Seller dashboard KPIs
CREATE OR REPLACE VIEW public.v_seller_dashboard AS
SELECT
    s.id   AS seller_id,
    s.business_name,
    s.status,
    s.rating,
    s.total_products,
    s.total_reviews,
    s.total_sales,
    COALESCE(agg.total_orders,  0) AS total_orders,
    COALESCE(agg.total_revenue, 0) AS total_revenue,
    COALESCE(agg.avg_order_value, 0) AS avg_order_value
FROM public.sellers s
LEFT JOIN (
    SELECT
        oi.seller_id,
        COUNT(DISTINCT oi.order_id) AS total_orders,
        SUM(oi.total_price)         AS total_revenue,
        AVG(oi.total_price)         AS avg_order_value
    FROM   public.order_items oi
    WHERE  oi.status NOT IN ('cancelled','refunded')
    GROUP  BY oi.seller_id
) agg ON agg.seller_id = s.id;

-- ============================================================
-- 9. SUPABASE REALTIME
-- ============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.order_tracking;
ALTER PUBLICATION supabase_realtime ADD TABLE public.order_items;

-- ============================================================
-- 10. SEED DATA
-- ============================================================

-- ── System Settings ────────────────────────────────────────
INSERT INTO public.system_settings (key, value, description) VALUES
('site_name',               '"DubaiCart"',                         'Marketplace brand name'),
('site_tagline',            '"Your Trusted Marketplace in Dubai"', 'Displayed tagline'),
('currency',                '"AED"',                               'Default currency code'),
('vat_rate',                '5',                                   'UAE VAT percentage'),
('default_commission_rate', '10',                                  'Default seller commission %'),
('free_shipping_threshold', '200',                                 'Min order (AED) for free shipping'),
('standard_shipping_rate',  '15',                                  'Standard shipping cost (AED)'),
('express_shipping_rate',   '35',                                  'Express shipping cost (AED)'),
('max_return_days',         '14',                                  'Days allowed for returns'),
('support_email',           '"support@dubaicart.ae"',              'Customer support email'),
('support_phone',           '"+971-800-DUBAI"',                   'Customer support phone'),
('min_seller_payout',       '500',                                 'Minimum payout amount (AED)'),
('maintenance_mode',        'false',                               'Put site in maintenance mode'),
('allow_guest_checkout',    'false',                               'Allow checkout without account'),
('auto_approve_sellers',    'false',                               'Skip manual seller approval');

-- ── Top-level Categories ───────────────────────────────────
INSERT INTO public.categories (id, name, slug, description, icon, sort_order) VALUES
('11111111-0000-0000-0000-000000000001', 'Electronics',       'electronics',     'Smartphones, laptops & gadgets',      'Laptop',       1),
('11111111-0000-0000-0000-000000000002', 'Fashion',           'fashion',         'Clothing, shoes & accessories',       'Shirt',        2),
('11111111-0000-0000-0000-000000000003', 'Home & Living',     'home-living',     'Furniture, decor & kitchen',          'Home',         3),
('11111111-0000-0000-0000-000000000004', 'Beauty & Health',   'beauty-health',   'Skincare, makeup & wellness',         'Sparkles',     4),
('11111111-0000-0000-0000-000000000005', 'Sports & Outdoors', 'sports-outdoors', 'Fitness equipment & outdoor gear',    'Dumbbell',     5),
('11111111-0000-0000-0000-000000000006', 'Books & Education', 'books-education', 'Books, courses & study materials',    'BookOpen',     6),
('11111111-0000-0000-0000-000000000007', 'Toys & Games',      'toys-games',      'Kids toys, board games & hobbies',    'Gamepad2',     7),
('11111111-0000-0000-0000-000000000008', 'Automotive',        'automotive',      'Car accessories, tools & parts',      'Car',          8),
('11111111-0000-0000-0000-000000000009', 'Food & Groceries',  'food-groceries',  'Fresh, packaged & organic products',  'ShoppingCart', 9),
('11111111-0000-0000-0000-000000000010', 'Jewelry & Watches', 'jewelry-watches', 'Fine jewelry & luxury timepieces',    'Gem',          10);

-- ── Electronics sub-categories ────────────────────────────
INSERT INTO public.categories (name, slug, description, parent_id, sort_order) VALUES
('Smartphones',  'smartphones',  'Latest mobile phones',           '11111111-0000-0000-0000-000000000001', 1),
('Laptops',      'laptops',      'Notebooks & ultrabooks',         '11111111-0000-0000-0000-000000000001', 2),
('Tablets',      'tablets',      'iPads & Android tablets',        '11111111-0000-0000-0000-000000000001', 3),
('Audio',        'audio',        'Headphones, speakers & earbuds', '11111111-0000-0000-0000-000000000001', 4),
('Gaming',       'gaming',       'Consoles, games & accessories',  '11111111-0000-0000-0000-000000000001', 5),
('Cameras',      'cameras',      'DSLRs, mirrorless & action cams','11111111-0000-0000-0000-000000000001', 6),
('Smart Home',   'smart-home',   'Smart speakers & IoT devices',   '11111111-0000-0000-0000-000000000001', 7),
('Accessories',  'tech-accessories', 'Chargers, cases & cables',   '11111111-0000-0000-0000-000000000001', 8);

-- ── Fashion sub-categories ────────────────────────────────
INSERT INTO public.categories (name, slug, description, parent_id, sort_order) VALUES
('Men''s Clothing',    'mens-clothing',    'Shirts, trousers & suits',      '11111111-0000-0000-0000-000000000002', 1),
('Women''s Clothing',  'womens-clothing',  'Dresses, abayas & casual wear', '11111111-0000-0000-0000-000000000002', 2),
('Kids Clothing',      'kids-clothing',    'Boys & girls fashion',          '11111111-0000-0000-0000-000000000002', 3),
('Shoes',              'shoes',            'Sneakers, heels & sandals',     '11111111-0000-0000-0000-000000000002', 4),
('Bags & Accessories', 'bags-accessories', 'Handbags, belts & sunglasses',  '11111111-0000-0000-0000-000000000002', 5),
('Traditional Wear',   'traditional-wear', 'Abayas, kanduras & thobes',     '11111111-0000-0000-0000-000000000002', 6);

-- ── Home & Living sub-categories ─────────────────────────
INSERT INTO public.categories (name, slug, description, parent_id, sort_order) VALUES
('Furniture',   'furniture',  'Sofas, beds & wardrobes',        '11111111-0000-0000-0000-000000000003', 1),
('Kitchen',     'kitchen',    'Cookware, appliances & utensils','11111111-0000-0000-0000-000000000003', 2),
('Bedding',     'bedding',    'Sheets, pillows & duvets',       '11111111-0000-0000-0000-000000000003', 3),
('Lighting',    'lighting',   'Lamps, chandeliers & LED',       '11111111-0000-0000-0000-000000000003', 4),
('Home Decor',  'home-decor', 'Rugs, frames & ornaments',       '11111111-0000-0000-0000-000000000003', 5),
('Storage',     'storage',    'Shelving, boxes & organizers',   '11111111-0000-0000-0000-000000000003', 6);

-- ── Beauty & Health sub-categories ───────────────────────
INSERT INTO public.categories (name, slug, description, parent_id, sort_order) VALUES
('Skincare',   'skincare',   'Moisturizers, serums & masks',   '11111111-0000-0000-0000-000000000004', 1),
('Makeup',     'makeup',     'Foundation, lipstick & palettes','11111111-0000-0000-0000-000000000004', 2),
('Haircare',   'haircare',   'Shampoo, conditioner & styling', '11111111-0000-0000-0000-000000000004', 3),
('Perfumes',   'perfumes',   'Luxury & everyday fragrances',   '11111111-0000-0000-0000-000000000004', 4),
('Vitamins',   'vitamins',   'Supplements & wellness',         '11111111-0000-0000-0000-000000000004', 5),
('Personal Care','personal-care','Dental, shaving & hygiene',  '11111111-0000-0000-0000-000000000004', 6);

-- ── Sports sub-categories ─────────────────────────────────
INSERT INTO public.categories (name, slug, description, parent_id, sort_order) VALUES
('Fitness Equipment', 'fitness-equipment', 'Weights, yoga mats & treadmills', '11111111-0000-0000-0000-000000000005', 1),
('Sportswear',        'sportswear',        'Running, gym & outdoor clothing',  '11111111-0000-0000-0000-000000000005', 2),
('Water Sports',      'water-sports',      'Surfing, diving & swimming',       '11111111-0000-0000-0000-000000000005', 3),
('Camping',           'camping',           'Tents, sleeping bags & cooking',   '11111111-0000-0000-0000-000000000005', 4);

-- ── Jewelry sub-categories ────────────────────────────────
INSERT INTO public.categories (name, slug, description, parent_id, sort_order) VALUES
('Gold Jewelry',    'gold-jewelry',    'Rings, necklaces & bracelets',  '11111111-0000-0000-0000-000000000010', 1),
('Diamond Jewelry', 'diamond-jewelry', 'Engagement & wedding rings',    '11111111-0000-0000-0000-000000000010', 2),
('Luxury Watches',  'luxury-watches',  'Rolex, Omega & TAG Heuer',      '11111111-0000-0000-0000-000000000010', 3),
('Fashion Jewelry', 'fashion-jewelry', 'Trendy & affordable pieces',    '11111111-0000-0000-0000-000000000010', 4);

-- ── Banners ───────────────────────────────────────────────
INSERT INTO public.banners (title, subtitle, image_url, link_url, button_text, position, sort_order) VALUES
(
    'Ramadan Special Offers',
    'Save up to 50% on thousands of products across all categories',
    'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1600',
    '/products?sale=true',
    'Shop Now',
    'home_hero',
    1
),
(
    'New Electronics Arrivals',
    'Latest smartphones, laptops & smart home devices — just landed',
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1600',
    '/categories/electronics',
    'Explore',
    'home_hero',
    2
),
(
    'Luxury Fashion in Dubai',
    'Designer abayas, thobes & premium fashion from top UAE sellers',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600',
    '/categories/fashion',
    'View Collection',
    'home_hero',
    3
),
(
    'Free Shipping Over AED 200',
    'Shop more, save more — free delivery across all Emirates',
    'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800',
    '/products',
    'Start Shopping',
    'home_middle',
    1
),
(
    'Sell on DubaiCart',
    'Reach millions of customers across the UAE — list your products today',
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
    '/seller/register',
    'Become a Seller',
    'home_middle',
    2
);

-- ============================================================
-- DONE — DubaiCart schema ready
-- ============================================================
