-- =====================================================
-- SAFE DATABASE CLEANUP SCRIPT (Handles Missing Tables)
-- Removes cart and order tables while preserving products
-- =====================================================

-- First, let's check what tables exist (for safety)
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- =====================================================
-- STEP 1: Check if cart table exists before trying to remove it
-- =====================================================

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'cart') THEN
        DROP TABLE cart CASCADE;
        RAISE NOTICE 'Cart table removed successfully';
    ELSE
        RAISE NOTICE 'Cart table does not exist - skipping';
    END IF;
END $$;

-- =====================================================
-- STEP 2: Check if order tables exist before trying to remove them
-- =====================================================

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'order_items') THEN
        DROP TABLE order_items CASCADE;
        RAISE NOTICE 'Order_items table removed successfully';
    ELSE
        RAISE NOTICE 'Order_items table does not exist - skipping';
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'orders') THEN
        DROP TABLE orders CASCADE;
        RAISE NOTICE 'Orders table removed successfully';
    ELSE
        RAISE NOTICE 'Orders table does not exist - skipping';
    END IF;
END $$;

-- =====================================================
-- STEP 3: Clean up RLS policies (only if they exist)
-- =====================================================

-- Cart policies
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_policies WHERE tablename = 'cart') THEN
        DROP POLICY IF EXISTS "Enable read access for all users" ON cart;
        DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON cart;
        DROP POLICY IF EXISTS "Enable update for users based on session_id" ON cart;
        DROP POLICY IF EXISTS "Enable delete for users based on session_id" ON cart;
        RAISE NOTICE 'Cart policies removed';
    ELSE
        RAISE NOTICE 'No cart policies found - skipping';
    END IF;
END $$;

-- Order policies
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_policies WHERE tablename = 'orders') THEN
        DROP POLICY IF EXISTS "Enable read access for all users" ON orders;
        DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON orders;
        DROP POLICY IF EXISTS "Enable update for users based on session_id" ON orders;
        DROP POLICY IF EXISTS "Enable delete for users based on session_id" ON orders;
        RAISE NOTICE 'Order policies removed';
    ELSE
        RAISE NOTICE 'No order policies found - skipping';
    END IF;
END $$;

-- Order items policies
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_policies WHERE tablename = 'order_items') THEN
        DROP POLICY IF EXISTS "Enable read access for all users" ON order_items;
        DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON order_items;
        DROP POLICY IF EXISTS "Enable update for users based on session_id" ON order_items;
        DROP POLICY IF EXISTS "Enable delete for users based on session_id" ON order_items;
        RAISE NOTICE 'Order items policies removed';
    ELSE
        RAISE NOTICE 'No order items policies found - skipping';
    END IF;
END $$;

-- =====================================================
-- STEP 4: Show final table structure
-- =====================================================

-- Check remaining tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- =====================================================
-- STEP 5: Verify products table is intact
-- =====================================================

-- Count products to ensure they're still there
SELECT COUNT(*) as total_products FROM products;

-- Show a few sample products to verify data integrity
SELECT id, name, sku, category, image_url 
FROM products 
LIMIT 5;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

-- If you see this message, the cleanup was successful!
-- Your products table and all product photos are preserved.
-- Any existing cart/order tables have been safely removed.
