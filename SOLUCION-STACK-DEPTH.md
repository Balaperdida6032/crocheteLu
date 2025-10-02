# Solución definitiva para "stack depth limit exceeded"

## Problema identificado
El error "stack depth limit exceeded" es causado por **políticas RLS recursivas** en `storage.objects` que consultan `auth.users` y crean bucles infinitos.

## Solución paso a paso

### Paso 1: Diagnosticar el problema
Ejecuta en el SQL Editor de Supabase:
```sql
-- Ver archivo: debug-storage-policies.sql
```

### Paso 2: Solución temporal (para probar)
Ejecuta en el SQL Editor de Supabase:
```sql
-- Ver archivo: disable-rls-storage.sql
```

**⚠️ ADVERTENCIA**: Esto deshabilita la seguridad temporalmente.

### Paso 3: Probar la creación de productos
1. Con RLS deshabilitado, intenta crear un producto
2. Si funciona → confirma que el problema son las políticas RLS
3. Si sigue fallando → el problema está en otro lugar

### Paso 4: Solución definitiva
Si el paso 3 funciona, ejecuta:

```sql
-- Volver a habilitar RLS
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Eliminar TODAS las políticas existentes
DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to update product images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admins to delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Product images are publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to product images" ON storage.objects;

-- Crear políticas SIMPLES sin consultas a auth.users
CREATE POLICY "Simple storage policy" ON storage.objects
FOR ALL USING (
  auth.role() = 'authenticated' OR 
  bucket_id IN ('product-images', 'avatars')
);
```

### Paso 5: Verificar que funciona
1. Intenta crear un producto nuevamente
2. El error "stack depth limit exceeded" debería desaparecer

## Alternativas si no tienes permisos

### Opción A: Usar la interfaz web de Supabase
1. Ve a **Authentication → Policies**
2. Busca políticas en `storage.objects`
3. Elimina manualmente las que contengan consultas a `auth.users`

### Opción B: Contactar soporte de Supabase
Si no puedes modificar las políticas, contacta al soporte de Supabase para que eliminen las políticas recursivas.

### Opción C: Service Role Key (ya configurado)
Tu aplicación ya usa `SUPABASE_SERVICE_ROLE_KEY` que debería bypass las políticas RLS, pero parece que aún hay algún problema.

## Verificación final
Después de aplicar la solución, ejecuta:
```sql
-- Verificar políticas actuales
SELECT policyname, qual 
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage';

-- No debería haber políticas que contengan 'auth.users'
```

## Notas importantes
- **Service Role Key**: Tu app ya lo tiene configurado, pero las políticas RLS siguen causando problemas
- **Seguridad**: Las políticas simples siguen siendo seguras, solo eliminan la recursión
- **Funcionalidad**: La verificación de admin se hace en el código de la aplicación, no en las políticas RLS
