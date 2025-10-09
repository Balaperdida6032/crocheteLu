# 🚀 Instrucciones para Configurar Supabase - CrocheteLu

## 📋 Resumen de Problemas
1. ❌ **Imágenes no se eliminan** del storage al borrar un producto
2. ❌ **No se pueden crear productos** (error de RLS)

## ✅ Solución Completa

Sigue estos pasos en orden:

---

## PASO 1: Verificar y Crear Buckets

### 1.1 Accede a tu Supabase
1. Ve a [https://supabase.com](https://supabase.com)
2. Inicia sesión
3. Selecciona tu proyecto
4. En el menú lateral, haz clic en **Storage**

### 1.2 Verificar buckets existentes
Debes tener estos 2 buckets:
- ✅ `avatars` (público)
- ✅ `product-images` (público)

### 1.3 Si NO existen, créalos:

**Bucket: avatars**
- Name: `avatars`
- Public: ✅ SÍ (marcar la casilla)
- File size limit: `2` MB
- Allowed MIME types: `image/jpeg,image/png,image/webp,image/svg+xml`

**Bucket: product-images**
- Name: `product-images`
- Public: ✅ SÍ (marcar la casilla)
- File size limit: `5` MB
- Allowed MIME types: `image/jpeg,image/png,image/webp,image/svg+xml`

---

## PASO 2: Aplicar Políticas de Seguridad (RLS)

### 2.1 Ir al SQL Editor
1. En el menú lateral de Supabase, haz clic en **SQL Editor**
2. Haz clic en **New query**

### 2.2 Ejecutar el script completo
1. Abre el archivo `SOLUCION-APLICAR-AHORA.sql` que está en la raíz del proyecto
2. Copia TODO el contenido
3. Pégalo en el SQL Editor de Supabase
4. Haz clic en **Run** (botón verde)

### 2.3 Verificar que se ejecutó correctamente
Deberías ver al final del resultado tres tablas mostrando las políticas creadas:
- ✅ Políticas de `storage.objects`
- ✅ Políticas de `products`
- ✅ Políticas de `product_images`

---

## PASO 3: Configurar Variables de Entorno (OPCIONAL pero RECOMENDADO)

Para que la eliminación de imágenes funcione de forma óptima, necesitas agregar la **Service Role Key**.

### 3.1 Obtener la Service Role Key
1. En Supabase, ve a **Settings** → **API**
2. Busca la sección **Project API keys**
3. Copia el valor de **service_role** (⚠️ ¡mantener en secreto!)

### 3.2 Crear archivo .env.local
En la raíz de tu proyecto, crea un archivo llamado `.env.local` con este contenido:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui

# Optional: Custom domain
# NEXT_PUBLIC_SUPABASE_CUSTOM_DOMAIN=tu_dominio_personalizado

# Optional: Custom bucket name (default: product-images)
# SUPABASE_PRODUCTS_BUCKET=product-images
```

Reemplaza:
- `tu_url_de_supabase`: URL de tu proyecto (ej: https://abc123.supabase.co)
- `tu_anon_key`: Tu anon key (de Settings → API)
- `tu_service_role_key_aqui`: La service role key que copiaste

### 3.3 Reiniciar el servidor de desarrollo
```bash
# Detén el servidor actual (Ctrl+C si está corriendo)
npm run dev
```

---

## PASO 4: Verificar Funcionamiento

### 4.1 Probar Creación de Productos
1. Abre tu app en el navegador
2. Inicia sesión como admin
3. Ve a Dashboard → Productos
4. Haz clic en "Nuevo Producto"
5. Rellena el formulario y guarda
6. ✅ **Debe funcionar** sin errores

### 4.2 Probar Eliminación de Productos con Imágenes
1. Selecciona un producto que tenga imágenes
2. Haz clic en eliminar
3. Abre la consola del navegador (F12 → Console)
4. Deberías ver logs como:
   ```
   Attempting to delete X images from bucket "product-images": [...]
   Successfully deleted X images from storage
   ```
5. Ve a Supabase → Storage → product-images
6. ✅ **Las imágenes deben haberse eliminado**

---

## 🔍 Solución de Problemas

### Error: "Missing SUPABASE_SERVICE_ROLE_KEY"
- **Causa**: No configuraste la variable de entorno
- **Solución**: Completa el PASO 3
- **Nota**: La app funcionará de todos modos usando el cliente normal, pero puede haber limitaciones

### Error: "new row violates row-level security policy"
- **Causa**: No ejecutaste las políticas SQL
- **Solución**: Completa el PASO 2

### Error: "Bucket not found"
- **Causa**: No existen los buckets
- **Solución**: Completa el PASO 1

### Las imágenes no se eliminan pero el producto sí
- **Causa**: Paths incorrectos o permisos insuficientes
- **Revisa**: 
  1. Logs en la consola del navegador
  2. Que el bucket se llame exactamente `product-images`
  3. Que las políticas estén aplicadas

### No puedo crear productos (Error 400)
- **Causa**: Políticas RLS bloqueando la inserción
- **Solución**: 
  1. Ve a Supabase → SQL Editor
  2. Ejecuta esta verificación:
     ```sql
     SELECT * FROM auth.users WHERE email = 'tu_email_aqui';
     ```
  3. Verifica que tu usuario exista
  4. Asegúrate de haber ejecutado el script del PASO 2

---

## 📊 Checklist Final

Marca cada item cuando lo completes:

- [ ] Buckets creados (`avatars` y `product-images`)
- [ ] Buckets configurados como públicos
- [ ] Script SQL ejecutado sin errores
- [ ] Variables de entorno configuradas (opcional)
- [ ] Servidor reiniciado
- [ ] Probada la creación de productos ✅
- [ ] Probada la eliminación de productos con imágenes ✅
- [ ] Sin errores en la consola del navegador

---

## 🎯 Resultado Esperado

Después de completar todos los pasos:

✅ Puedes crear productos sin errores  
✅ Las imágenes se suben correctamente  
✅ Al eliminar un producto, sus imágenes también se eliminan del storage  
✅ No hay errores de permisos ni de RLS  
✅ La app funciona completamente  

---

## 📞 Necesitas Ayuda?

Si algo no funciona:
1. Revisa los logs en la consola del navegador (F12)
2. Revisa los logs del servidor de desarrollo
3. Verifica que completaste todos los pasos en orden
4. Revisa la sección "Solución de Problemas" arriba

¡Éxito con la configuración! 🚀

