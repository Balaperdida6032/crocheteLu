# 📁 Guía para Crear Buckets en Supabase Storage

## 🎯 Objetivo
Crear los buckets necesarios para que funcione la subida de fotos de perfil y imágenes de productos.

## 📋 Buckets Necesarios
1. **`avatars`** - Para fotos de perfil de usuarios
2. **`product-images`** - Para imágenes de productos

---

## 🚀 Paso a Paso

### **Paso 1: Acceder a Supabase Storage**

1. **Abre tu navegador** y ve a [supabase.com](https://supabase.com)
2. **Inicia sesión** con tu cuenta
3. **Selecciona tu proyecto** "crochetelu" (o como se llame)
4. **En el menú lateral izquierdo**, busca y haz clic en **"Storage"**

### **Paso 2: Crear el Bucket "avatars"**

1. **Haz clic en "New bucket"** (botón azul en la parte superior)
2. **Configuración del bucket:**
   - **Name**: `avatars`
   - **Public bucket**: ✅ **Marcar esta casilla** (importante)
   - **File size limit**: `2` (MB)
   - **Allowed MIME types**: 
     ```
     image/jpeg,image/png,image/svg+xml,image/webp
     ```
3. **Haz clic en "Create bucket"**

### **Paso 3: Crear el Bucket "product-images"**

1. **Haz clic en "New bucket"** nuevamente
2. **Configuración del bucket:**
   - **Name**: `product-images`
   - **Public bucket**: ✅ **Marcar esta casilla** (importante)
   - **File size limit**: `5` (MB)
   - **Allowed MIME types**: 
     ```
     image/jpeg,image/png,image/svg+xml,image/webp
     ```
3. **Haz clic en "Create bucket"**

### **Paso 4: Verificar los Buckets Creados**

Deberías ver en la lista:
- ✅ `avatars` (2 MB limit, Public)
- ✅ `product-images` (5 MB limit, Public)

---

## 🔒 Configurar Políticas de Seguridad

### **Paso 5: Ir a SQL Editor**

1. **En el menú lateral**, haz clic en **"SQL Editor"**
2. **Haz clic en "New query"**

### **Paso 6: Ejecutar Políticas para Avatares**

Copia y pega este código SQL:

```sql
-- Política para permitir que los usuarios suban sus propios avatares
CREATE POLICY "Users can upload their own avatars" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que los usuarios actualicen sus propios avatares
CREATE POLICY "Users can update their own avatars" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir que los usuarios eliminen sus propios avatares
CREATE POLICY "Users can delete their own avatars" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir lectura pública de avatares
CREATE POLICY "Avatars are publicly readable" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');
```

3. **Haz clic en "Run"** (botón verde)

### **Paso 7: Ejecutar Políticas para Imágenes de Productos**

Copia y pega este código SQL:

```sql
-- Política para permitir que los admins suban imágenes de productos
CREATE POLICY "Admins can upload product images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'product-images' AND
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

-- Política para permitir que los admins actualicen imágenes de productos
CREATE POLICY "Admins can update product images" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'product-images' AND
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

-- Política para permitir que los admins eliminen imágenes de productos
CREATE POLICY "Admins can delete product images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'product-images' AND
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

-- Política para permitir lectura pública de imágenes de productos
CREATE POLICY "Product images are publicly readable" ON storage.objects
FOR SELECT USING (bucket_id = 'product-images');
```

4. **Haz clic en "Run"** (botón verde)

---

## ✅ Verificación Final

### **Paso 8: Probar la Subida de Fotos**

1. **Ve a tu aplicación** en el navegador
2. **Inicia sesión** con tu cuenta
3. **Ve a Perfil** (desde el menú desplegable)
4. **Haz clic en "Editar"**
5. **Intenta subir una foto de perfil**

### **Resultado Esperado:**
- ✅ **No aparece error** "Bucket not found"
- ✅ **La imagen se sube** correctamente
- ✅ **Aparece el mensaje** "Imagen actualizada correctamente"
- ✅ **La foto se muestra** en el perfil

---

## 🚨 Solución de Problemas

### **Si aparece "Bucket not found":**
- Verifica que los buckets se crearon correctamente
- Asegúrate de que los nombres sean exactos: `avatars` y `product-images`

### **Si aparece "Permission denied":**
- Verifica que las políticas SQL se ejecutaron correctamente
- Asegúrate de que el bucket sea público

### **Si la imagen no se muestra:**
- Verifica que el bucket sea público
- Revisa la consola del navegador para errores

### **Si aparece error de tamaño:**
- Verifica que el archivo sea menor a 2MB para avatares
- Verifica que el archivo sea menor a 5MB para productos

---

## 📊 Configuración Final

### **Buckets Creados:**
- ✅ `avatars` - Público, 2MB, imágenes
- ✅ `product-images` - Público, 5MB, imágenes

### **Políticas Configuradas:**
- ✅ Usuarios pueden subir sus propios avatares
- ✅ Admins pueden subir imágenes de productos
- ✅ Lectura pública de todas las imágenes
- ✅ Seguridad por usuario para avatares

---

## 🎉 ¡Listo!

Con estos pasos, tu aplicación debería poder subir fotos de perfil sin problemas. Los buckets están configurados de forma segura y las políticas permiten el acceso correcto según el tipo de usuario.

**¿Necesitas ayuda?** Revisa la sección de "Solución de Problemas" o verifica que todos los pasos se completaron correctamente.
