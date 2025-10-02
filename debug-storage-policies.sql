-- Script para debuggear políticas de storage que causan recursión

-- 1. Verificar todas las políticas de storage.objects
SELECT 
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'objects' 
  AND schemaname = 'storage'
ORDER BY policyname;

-- 2. Buscar específicamente políticas que consultan auth.users
SELECT 
  policyname,
  cmd,
  qual
FROM pg_policies 
WHERE tablename = 'objects' 
  AND schemaname = 'storage'
  AND (qual LIKE '%auth.users%' OR with_check LIKE '%auth.users%')
ORDER BY policyname;

-- 3. Verificar si RLS está habilitado
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE schemaname = 'storage' 
  AND tablename = 'objects';

-- 4. Verificar buckets existentes
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets
ORDER BY name;

-- 5. Verificar algunos objetos de ejemplo
SELECT 
  id,
  name,
  bucket_id,
  owner,
  created_at
FROM storage.objects 
WHERE bucket_id IN ('product-images', 'avatars')
ORDER BY created_at DESC
LIMIT 10;

-- 6. Verificar funciones relacionadas con storage
SELECT 
  routine_name,
  routine_type,
  routine_definition
FROM information_schema.routines 
WHERE routine_schema = 'storage'
  AND routine_name LIKE '%policy%'
ORDER BY routine_name;

-- 7. Verificar triggers en storage.objects
SELECT 
  trigger_name,
  event_manipulation,
  action_timing,
  action_statement
FROM information_schema.triggers 
WHERE event_object_schema = 'storage'
  AND event_object_table = 'objects'
ORDER BY trigger_name;
