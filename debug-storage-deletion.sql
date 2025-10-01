-- Script para diagnosticar el problema de eliminación de imágenes
-- Ejecutar en el SQL Editor de Supabase

-- 1. Verificar la estructura de la tabla product_images
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'product_images' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. Verificar las foreign keys existentes y sus reglas de eliminación
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule,
    rc.update_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
JOIN information_schema.referential_constraints AS rc
    ON tc.constraint_name = rc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name = 'product_images';

-- 3. Verificar si hay productos con imágenes
SELECT 
    p.id as product_id,
    p.title,
    COUNT(pi.id) as image_count,
    array_agg(pi.path) as image_paths
FROM products p
LEFT JOIN product_images pi ON p.id = pi.product_id
GROUP BY p.id, p.title
HAVING COUNT(pi.id) > 0
ORDER BY image_count DESC
LIMIT 10;

-- 4. Verificar la estructura de la tabla products
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'products' 
AND table_schema = 'public'
ORDER BY ordinal_position;
