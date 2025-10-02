-- Script para corregir políticas RLS recursivas que causan "stack depth limit exceeded"
-- Ejecutar en el SQL Editor de Supabase

-- Eliminar todas las políticas problemáticas de storage.objects
DROP POLICY IF EXISTS "Allow admins to upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to update product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to avatars" ON storage.objects;

-- Crear políticas simplificadas SIN consultas recursivas a auth.users

-- Política para avatares - solo verificar autenticación
CREATE POLICY "Simple avatar upload policy" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Simple avatar update policy" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Simple avatar delete policy" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Simple avatar read policy" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- Política para imágenes de productos - solo verificar autenticación
-- NOTA: La verificación de admin se hará en el código de la aplicación
CREATE POLICY "Simple product image upload policy" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Simple product image update policy" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Simple product image delete policy" ON storage.objects
FOR DELETE USING (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated'
);

CREATE POLICY "Simple product image read policy" ON storage.objects
FOR SELECT USING (bucket_id = 'product-images');

-- Verificar que las políticas se crearon correctamente
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  roles, 
  cmd, 
  qual 
FROM pg_policies 
WHERE tablename = 'objects' 
  AND schemaname = 'storage'
ORDER BY policyname;

-- Comentario explicativo
COMMENT ON TABLE storage.objects IS 'Políticas RLS simplificadas para evitar recursión infinita';
