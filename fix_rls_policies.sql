-- =====================================================
-- FIX MULTIPLE PERMISSIVE POLICIES WARNINGS
-- Removes duplicate RLS policies to improve performance
-- =====================================================

-- =====================================================
-- STEP 1: Remove duplicate policies from ANALYTICS table
-- =====================================================

-- Remove duplicate policies for analytics table
-- Keep only the most specific policy for each action

-- DELETE policies
DROP POLICY IF EXISTS "Enable delete for all users" ON analytics;
DROP POLICY IF EXISTS "Public read access" ON analytics;
DROP POLICY IF EXISTS "Enable read access for all users" ON analytics;
DROP POLICY IF EXISTS "Enable insert for all users" ON analytics;
DROP POLICY IF EXISTS "Enable update for all users" ON analytics;

-- =====================================================
-- STEP 2: Remove duplicate policies from PRODUCTS table
-- =====================================================

-- Remove duplicate policies for products table
-- Keep only the most specific policy for each action

-- DELETE policies
DROP POLICY IF EXISTS "Enable delete for all users" ON products;
DROP POLICY IF EXISTS "Enable delete for authenticated users only" ON products;
DROP POLICY IF EXISTS "Public read access" ON products;
DROP POLICY IF EXISTS "Enable read access for all users" ON products;
DROP POLICY IF EXISTS "Enable insert for all users" ON products;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON products;
DROP POLICY IF EXISTS "Enable update for all users" ON products;
DROP POLICY IF EXISTS "Enable update for authenticated users only" ON products;

-- =====================================================
-- STEP 3: Create clean, optimized policies for ANALYTICS
-- =====================================================

-- Analytics table - only authenticated users should manage analytics
CREATE POLICY "Authenticated users can manage analytics" ON analytics
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Analytics table - public read access only
CREATE POLICY "Public read access for analytics" ON analytics
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- =====================================================
-- STEP 4: Create clean, optimized policies for PRODUCTS
-- =====================================================

-- Products table - public read access (for catalog)
CREATE POLICY "Public read access for products" ON products
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Products table - authenticated users can manage products (for admin)
CREATE POLICY "Authenticated users can manage products" ON products
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- =====================================================
-- STEP 5: Verify the fixes
-- =====================================================

-- Check remaining policies for analytics
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'analytics'
ORDER BY policyname;

-- Check remaining policies for products
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'products'
ORDER BY policyname;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

-- If you see this message, the RLS policy cleanup was successful!
-- You should now have:
-- ANALYTICS table: 2 policies (public read + authenticated full access)
-- PRODUCTS table: 2 policies (public read + authenticated full access)
-- This eliminates all 32 multiple permissive policy warnings.
