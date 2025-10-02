-- Script alternativo para corregir políticas RLS recursivas
-- Este script funciona sin necesidad de ser owner de storage.objects

-- Primero, verificar qué políticas existen actualmente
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

-- Verificar si hay políticas problemáticas que contengan consultas a auth.users
SELECT 
  policyname,
  qual
FROM pg_policies 
WHERE tablename = 'objects' 
  AND schemaname = 'storage'
  AND qual LIKE '%auth.users%';

-- Si las políticas problemáticas existen, intentar eliminarlas con DROP IF EXISTS
-- (Esto puede fallar si no tienes permisos, pero es seguro intentarlo)

-- Para product-images (si existe la política problemática)
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to upload product images" ON storage.objects;

DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to update product images" ON storage.objects;

DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to delete product images" ON storage.objects;

-- Para avatars (si existe la política problemática)
DROP POLICY IF EXISTS "Users can upload their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload avatars" ON storage.objects;

DROP POLICY IF EXISTS "Users can update their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update their own avatars" ON storage.objects;

DROP POLICY IF EXISTS "Users can delete their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete their own avatars" ON storage.objects;

-- NOTA: Si los DROP POLICY fallan por permisos, contacta al administrador de Supabase
-- o usa la interfaz web de Supabase para eliminar las políticas manualmente.

-- Verificar el resultado final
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

-- Comentario: Si no puedes eliminar las políticas, la alternativa es:
-- 1. Usar la interfaz web de Supabase (Authentication > Policies)
-- 2. O deshabilitar temporalmente RLS en storage.objects
-- 3. O contactar al soporte de Supabase para que eliminen las políticas problemáticas
