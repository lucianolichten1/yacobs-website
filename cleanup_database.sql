-- =====================================================
-- SAFE DATABASE CLEANUP SCRIPT
-- Removes cart and order tables while preserving products
-- =====================================================

-- First, let's check what tables exist (for safety)
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE';

-- =====================================================
-- STEP 1: Remove cart-related tables and data
-- =====================================================

-- Drop cart table (if it exists)
DROP TABLE IF EXISTS cart CASCADE;

-- =====================================================
-- STEP 2: Remove order-related tables and data
-- =====================================================

-- Drop order_items table first (due to foreign key constraints)
DROP TABLE IF EXISTS order_items CASCADE;

-- Drop orders table
DROP TABLE IF EXISTS orders CASCADE;

-- =====================================================
-- STEP 3: Clean up any cart/order related RLS policies
-- =====================================================

-- Remove RLS policies for cart table (if they exist)
DROP POLICY IF EXISTS "Enable read access for all users" ON cart;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON cart;
DROP POLICY IF EXISTS "Enable update for users based on session_id" ON cart;
DROP POLICY IF EXISTS "Enable delete for users based on session_id" ON cart;

-- Remove RLS policies for orders table (if they exist)
DROP POLICY IF EXISTS "Enable read access for all users" ON orders;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON orders;
DROP POLICY IF EXISTS "Enable update for users based on session_id" ON orders;
DROP POLICY IF EXISTS "Enable delete for users based on session_id" ON orders;

-- Remove RLS policies for order_items table (if they exist)
DROP POLICY IF EXISTS "Enable read access for all users" ON order_items;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON order_items;
DROP POLICY IF EXISTS "Enable update for users based on session_id" ON order_items;
DROP POLICY IF EXISTS "Enable delete for users based on session_id" ON order_items;

-- =====================================================
-- STEP 4: Verify what tables remain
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
-- Cart and order tables have been safely removed.
