-- Script para configurar eliminación en cascada de imágenes de productos
-- Ejecutar en el SQL Editor de Supabase

-- Verificar la estructura actual de la tabla product_images
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'product_images' 
AND table_schema = 'public';

-- Verificar las foreign keys existentes
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule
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

-- Si existe una foreign key sin CASCADE, eliminarla y recrearla
-- Primero eliminar la constraint existente (ajustar el nombre según lo que aparezca arriba)
-- ALTER TABLE product_images DROP CONSTRAINT IF EXISTS product_images_product_id_fkey;

-- Recrear la foreign key con CASCADE DELETE
ALTER TABLE product_images 
DROP CONSTRAINT IF EXISTS product_images_product_id_fkey,
ADD CONSTRAINT product_images_product_id_fkey 
FOREIGN KEY (product_id) 
REFERENCES products(id) 
ON DELETE CASCADE;

-- Verificar que la constraint se creó correctamente
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule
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
    AND tc.table_name = 'product_images'
    AND kcu.column_name = 'product_id';

-- Comentario para documentar el cambio
COMMENT ON CONSTRAINT product_images_product_id_fkey ON product_images IS 
'Foreign key constraint with CASCADE DELETE - when a product is deleted, all its images are automatically deleted from the database';
