-- Script para corregir las políticas de Storage
-- Ejecutar en el SQL Editor de Supabase

-- Primero, eliminar políticas existentes si existen
DROP POLICY IF EXISTS "Users can upload their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Avatars are publicly readable" ON storage.objects;

-- Habilitar RLS en storage.objects si no está habilitado
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Política más permisiva para subir avatares
CREATE POLICY "Allow authenticated users to upload avatars" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

-- Política para actualizar avatares
CREATE POLICY "Allow users to update their own avatars" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

-- Política para eliminar avatares
CREATE POLICY "Allow users to delete their own avatars" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

-- Política para lectura pública de avatares
CREATE POLICY "Allow public read access to avatars" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- Eliminar políticas existentes de product-images si existen
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Product images are publicly readable" ON storage.objects;

-- Política para subir imágenes de productos (solo admins)
CREATE POLICY "Allow admins to upload product images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated' AND
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
      OR auth.users.email = 'admin@crochetelu.com'
    )
  )
);

-- Política para actualizar imágenes de productos
CREATE POLICY "Allow admins to update product images" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated' AND
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
      OR auth.users.email = 'admin@crochetelu.com'
    )
  )
);

-- Política para eliminar imágenes de productos
CREATE POLICY "Allow admins to delete product images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated' AND
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (
      auth.users.raw_app_meta_data->>'role' = 'admin' 
      OR auth.users.raw_user_meta_data->>'role' = 'admin'
      OR auth.users.email = 'bartaburuagustin@gmail.com'
      OR auth.users.email = 'admin@crochetelu.com'
    )
  )
);

-- Política para lectura pública de imágenes de productos
CREATE POLICY "Allow public read access to product images" ON storage.objects
FOR SELECT USING (bucket_id = 'product-images');

-- Verificar que las políticas se crearon correctamente
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage';
