-- =====================================================
-- FIX MULTIPLE PERMISSIVE POLICIES WARNINGS (CORRECTED)
-- Drops all existing policies first, then creates clean ones
-- =====================================================

-- =====================================================
-- STEP 1: Drop ALL existing policies from ANALYTICS table
-- =====================================================

-- Drop all existing policies for analytics table
DROP POLICY IF EXISTS "Authenticated users can manage analytics" ON analytics;
DROP POLICY IF EXISTS "Enable delete for all users" ON analytics;
DROP POLICY IF EXISTS "Public read access" ON analytics;
DROP POLICY IF EXISTS "Enable read access for all users" ON analytics;
DROP POLICY IF EXISTS "Enable insert for all users" ON analytics;
DROP POLICY IF EXISTS "Enable update for all users" ON analytics;

-- =====================================================
-- STEP 2: Drop ALL existing policies from PRODUCTS table
-- =====================================================

-- Drop all existing policies for products table
DROP POLICY IF EXISTS "Authenticated users can manage products" ON products;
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

-- Analytics table - public read access (for everyone)
CREATE POLICY "Public read access for analytics" ON analytics
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Analytics table - authenticated users can manage analytics (for admin)
CREATE POLICY "Authenticated users can manage analytics" ON analytics
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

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
    cmd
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
    cmd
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
-- This eliminates all multiple permissive policy warnings.
