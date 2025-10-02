# Solución alternativa: Usar Service Role Key

Si no puedes modificar las políticas RLS de storage.objects, puedes usar el **Service Role Key** para bypass las políticas.

## Pasos para implementar:

### 1. Verificar que tienes SUPABASE_SERVICE_ROLE_KEY configurado

En tu archivo `.env.local`:
```env
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui
```

### 2. Modificar el código para usar service role en storage

El código ya está preparado para esto. En `src/app/api/dashboard/products/[id]/images/sign-url/route.ts` y `src/app/api/dashboard/products/[id]/images/route.ts` ya existe la lógica para usar service role cuando está disponible.

### 3. Verificar que el service role key tiene permisos

El service role key debería tener permisos completos para:
- Leer/escribir en storage.objects
- Bypass RLS policies

### 4. Alternativa: Deshabilitar RLS temporalmente

Si tienes acceso de administrador a Supabase:

1. Ve a **Database > Tables**
2. Busca `storage.objects`
3. En la pestaña **RLS**, deshabilita temporalmente Row Level Security
4. Prueba crear un producto
5. Si funciona, el problema está en las políticas RLS

### 5. Crear políticas más simples

Si puedes crear políticas nuevas, usa estas versiones simplificadas:

```sql
-- Política simple para product-images (sin consultas a auth.users)
CREATE POLICY "Simple product image policy" ON storage.objects
FOR ALL USING (
  bucket_id = 'product-images' AND
  auth.role() = 'authenticated'
);

-- Política simple para avatars
CREATE POLICY "Simple avatar policy" ON storage.objects
FOR ALL USING (
  bucket_id = 'avatars' AND
  auth.role() = 'authenticated'
);
```

## Verificar el service role key

Para verificar que el service role key funciona, ejecuta este query en el SQL Editor:

```sql
-- Verificar que el service role key tiene acceso
SELECT current_user, session_user;
```

Debería mostrar `service_role` como usuario actual.

## Si nada funciona

1. **Contacta al soporte de Supabase** - Ellos pueden eliminar las políticas problemáticas
2. **Usa la interfaz web** - Ve a Authentication > Policies y elimina manualmente las políticas recursivas
3. **Crea un nuevo proyecto** - Como último recurso, crea un nuevo proyecto de Supabase con políticas simples
