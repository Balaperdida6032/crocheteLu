-- Script para deshabilitar temporalmente RLS en storage.objects
-- ADVERTENCIA: Esto deshabilitará la seguridad de storage temporalmente
-- Solo usar como solución temporal para identificar el problema

-- 1. Verificar políticas actuales que causan problemas
SELECT 
  policyname,
  qual,
  cmd
FROM pg_policies 
WHERE tablename = 'objects' 
  AND schemaname = 'storage'
  AND qual LIKE '%auth.users%'
ORDER BY policyname;

-- 2. Deshabilitar RLS temporalmente en storage.objects
-- CUIDADO: Esto permite acceso completo a storage sin restricciones
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- 3. Verificar que RLS está deshabilitado
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE schemaname = 'storage' 
  AND tablename = 'objects';

-- 4. Comentario importante
-- Después de probar que funciona, DEBES volver a habilitar RLS con:
-- ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
-- Y crear políticas simples sin consultas recursivas

-- 5. Script para volver a habilitar RLS (ejecutar después de probar)
/*
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Crear políticas simples sin recursión
CREATE POLICY "Allow all for authenticated users" ON storage.objects
FOR ALL USING (auth.role() = 'authenticated');

-- O políticas más específicas por bucket
CREATE POLICY "Allow product images for authenticated" ON storage.objects
FOR ALL USING (
  bucket_id = 'product-images' AND 
  auth.role() = 'authenticated'
);

CREATE POLICY "Allow avatars for authenticated" ON storage.objects
FOR ALL USING (
  bucket_id = 'avatars' AND 
  auth.role() = 'authenticated'
);
*/
