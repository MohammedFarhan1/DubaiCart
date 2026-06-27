-- ============================================================
-- DubaiCart — Fix: handle_new_user trigger
-- Run this in the Supabase SQL Editor
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_role      user_role := 'customer';
    v_role_text TEXT;
BEGIN
    -- Safely resolve role from metadata (only trust known values)
    IF NEW.raw_user_meta_data IS NOT NULL THEN
        v_role_text := NEW.raw_user_meta_data->>'role';
        IF v_role_text IN ('customer','seller','admin') THEN
            v_role := v_role_text::user_role;
        END IF;
    END IF;

    INSERT INTO public.profiles (
        id,
        email,
        full_name,
        avatar_url,
        role,
        is_active,
        preferred_language,
        preferred_currency
    )
    VALUES (
        NEW.id,
        COALESCE(NEW.email, ''),
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
        v_role,
        TRUE,
        'en',
        'AED'
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    -- Never block user creation if the profile insert fails
    RAISE WARNING 'handle_new_user failed for %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;
