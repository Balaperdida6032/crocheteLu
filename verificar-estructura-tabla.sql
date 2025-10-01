-- Script para verificar la estructura real de la tabla product_images
-- Ejecutar en el SQL Editor de Supabase

-- 1. Verificar todas las columnas de la tabla product_images
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'product_images' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. Verificar todas las columnas de la tabla products
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'products' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 3. Verificar productos con imágenes (sin usar la columna path)
SELECT 
    p.id as product_id,
    p.title,
    COUNT(pi.id) as image_count,
    array_agg(pi.url) as image_urls
FROM products p
LEFT JOIN product_images pi ON p.id = pi.product_id
GROUP BY p.id, p.title
HAVING COUNT(pi.id) > 0
ORDER BY image_count DESC
LIMIT 5;

-- 4. Verificar algunos registros de ejemplo de product_images
SELECT 
    id,
    product_id,
    url,
    is_cover,
    sort_order,
    created_at
FROM product_images 
LIMIT 10;

-- 5. Verificar si existe alguna columna que contenga paths
SELECT 
    column_name,
    data_type
FROM information_schema.columns 
WHERE table_name = 'product_images' 
AND table_schema = 'public'
AND (column_name LIKE '%path%' OR column_name LIKE '%file%' OR column_name LIKE '%storage%');
