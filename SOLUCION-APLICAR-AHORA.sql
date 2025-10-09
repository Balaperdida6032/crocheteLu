-- ========================================
-- SCRIPT COMPLETO PARA SOLUCIONAR TODOS LOS PROBLEMAS
-- Ejecutar en SQL Editor de Supabase
-- ========================================

-- ============================================
-- PASO 1: LIMPIAR POLÍTICAS EXISTENTES
-- ============================================

-- Eliminar todas las políticas existentes de storage
DROP POLICY IF EXISTS "Users can upload their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Avatars are publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Product images are publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to update product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow all authenticated users to upload to avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow all authenticated users to update avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow all authenticated users to delete avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow all authenticated users to upload to product-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow all authenticated users to update product-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow all authenticated users to delete product-images" ON storage.objects;

-- ============================================
-- PASO 2: HABILITAR RLS EN STORAGE
-- ============================================

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PASO 3: POLÍTICAS PARA AVATARS
-- ============================================

CREATE POLICY "Allow all authenticated users to upload to avatars" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Allow all authenticated users to update avatars" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Allow all authenticated users to delete avatars" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Allow public read access to avatars" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- ============================================
-- PASO 4: POLÍTICAS PARA PRODUCT-IMAGES
-- ============================================

CREATE POLICY "Allow all authenticated users to upload to product-images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Allow all authenticated users to update product-images" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Allow all authenticated users to delete product-images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Allow public read access to product-images" ON storage.objects
FOR SELECT USING (bucket_id = 'product-images');

-- ============================================
-- PASO 5: POLÍTICAS PARA TABLA PRODUCTS
-- ============================================

-- Eliminar políticas existentes de products si existen
DROP POLICY IF EXISTS "Admin can do everything with products" ON products;
DROP POLICY IF EXISTS "Everyone can view active products" ON products;
DROP POLICY IF EXISTS "Admin can insert products" ON products;
DROP POLICY IF EXISTS "Admin can update products" ON products;
DROP POLICY IF EXISTS "Admin can delete products" ON products;
DROP POLICY IF EXISTS "Public can view products" ON products;

-- Verificar si RLS está habilitado en products
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Política para permitir que admins inserten productos
CREATE POLICY "Admin can insert products" ON products
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
    )
  )
);

-- Política para permitir que admins actualicen productos
CREATE POLICY "Admin can update products" ON products
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
    )
  )
);

-- Política para permitir que admins eliminen productos
CREATE POLICY "Admin can delete products" ON products
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
    )
  )
);

-- Política para permitir lectura pública de productos
CREATE POLICY "Public can view products" ON products
FOR SELECT USING (true);

-- ============================================
-- PASO 6: POLÍTICAS PARA TABLA PRODUCT_IMAGES
-- ============================================

-- Eliminar políticas existentes
DROP POLICY IF EXISTS "Admin can manage product images" ON product_images;
DROP POLICY IF EXISTS "Public can view product images" ON product_images;
DROP POLICY IF EXISTS "Admin can insert product images" ON product_images;
DROP POLICY IF EXISTS "Admin can update product images" ON product_images;
DROP POLICY IF EXISTS "Admin can delete product images" ON product_images;

-- Verificar si RLS está habilitado
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- Política para permitir que admins inserten imágenes
CREATE POLICY "Admin can insert product images" ON product_images
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
    )
  )
);

-- Política para permitir que admins actualicen imágenes
CREATE POLICY "Admin can update product images" ON product_images
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
    )
  )
);

-- Política para permitir que admins eliminen imágenes
CREATE POLICY "Admin can delete product images" ON product_images
FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
    )
  )
);

-- Política para permitir lectura pública de imágenes
CREATE POLICY "Public can view product images" ON product_images
FOR SELECT USING (true);

-- ============================================
-- PASO 7: VERIFICACIÓN FINAL
-- ============================================

-- Verificar políticas de storage creadas
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  cmd 
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage'
ORDER BY policyname;

-- Verificar políticas de products creadas
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  cmd 
FROM pg_policies 
WHERE tablename = 'products' AND schemaname = 'public'
ORDER BY policyname;

-- Verificar políticas de product_images creadas
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  cmd 
FROM pg_policies 
WHERE tablename = 'product_images' AND schemaname = 'public'
ORDER BY policyname;

