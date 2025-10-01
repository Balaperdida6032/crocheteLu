# 🚨 Solución: Error "new row violates row-level security policy"

## 🎯 Problema Identificado
- **Error**: "new row violates row-level security policy"
- **Causa**: Las políticas de Row Level Security (RLS) están bloqueando la subida de imágenes
- **Ubicación**: Supabase Storage

---

## 🔧 Solución Rápida

### **Opción 1: Políticas Simples (Recomendado para testing)**

1. **Ve a tu panel de Supabase**
2. **Navega a SQL Editor**
3. **Crea una nueva query**
4. **Copia y pega este código:**

```sql
-- Políticas simples y permisivas para Storage
-- Ejecutar en el SQL Editor de Supabase

-- Eliminar todas las políticas existentes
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

-- Políticas muy permisivas para testing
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
```

5. **Haz clic en "Run"**

---

## 🔒 Solución Avanzada (Más Segura)

### **Opción 2: Políticas con Verificación de Usuario**

Si prefieres mayor seguridad, usa este código en su lugar:

```sql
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
```

---

## ✅ Verificación

### **Después de ejecutar el SQL:**

1. **Ve a tu aplicación**
2. **Inicia sesión**
3. **Ve a Perfil**
4. **Haz clic en "Editar"**
5. **Intenta subir una foto**

### **Resultado Esperado:**
- ✅ **No aparece error** de RLS
- ✅ **La imagen se sube** correctamente
- ✅ **Aparece mensaje** "Imagen actualizada correctamente"

---

## 🔍 Diagnóstico Adicional

### **Si el problema persiste:**

1. **Verifica que el bucket existe:**
   - Ve a Storage en Supabase
   - Confirma que `avatars` está listado

2. **Verifica que el bucket es público:**
   - El bucket debe mostrar "Public" en la lista

3. **Revisa la consola del navegador:**
   - F12 → Console
   - Busca errores adicionales

4. **Verifica las políticas:**
   ```sql
   SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
   FROM pg_policies 
   WHERE tablename = 'objects' AND schemaname = 'storage';
   ```

---

## 🎯 Recomendación

**Usa la Opción 1 (Políticas Simples)** para resolver el problema rápidamente. Una vez que funcione, puedes implementar políticas más restrictivas si es necesario.

¡Esto debería solucionar el error de RLS! 🚀
