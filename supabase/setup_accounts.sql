-- ============================================================
-- DubaiCart — Predefined Account Setup
-- ============================================================
-- Run this AFTER creating the two users in Supabase Dashboard:
--
--   Go to: Authentication → Users → Add user
--
--   User 1 (Seller):
--     Email    : seller@dubaicart.co
--     Password : seller123
--
--   User 2 (Admin):
--     Email    : admin@dubaicart.co
--     Password : admin123
--
-- Then paste and run this entire script in the SQL Editor.
-- ============================================================

-- ── Step 1: Set roles on the profiles ────────────────────
UPDATE public.profiles
SET role = 'seller'
WHERE email = 'seller@dubaicart.co';

UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin@dubaicart.co';

-- ── Step 2: Create the single seller record ───────────────
INSERT INTO public.sellers (
    user_id,
    business_name,
    business_name_ar,
    slug,
    description,
    email,
    phone,
    whatsapp,
    emirate,
    address,
    status,
    approved_at,
    commission_rate,
    is_featured
)
SELECT
    p.id,
    'DubaiCart',
    'دبي كارت',
    'dubaicart',
    'Your Trusted Marketplace in Dubai — premium products delivered across the UAE.',
    'seller@dubaicart.co',
    '+971-800-DUBAI',
    '+971-800-DUBAI',
    'Dubai',
    'Dubai, United Arab Emirates',
    'active',
    NOW(),
    0.00,   -- no commission — single seller keeps 100%
    TRUE
FROM public.profiles p
WHERE p.email = 'seller@dubaicart.co'
ON CONFLICT (user_id) DO NOTHING;

-- ── Verify ───────────────────────────────────────────────
SELECT
    p.email,
    p.role,
    s.business_name,
    s.status
FROM public.profiles p
LEFT JOIN public.sellers s ON s.user_id = p.id
WHERE p.email IN ('seller@dubaicart.co', 'admin@dubaicart.co');
