# 🔧 Solución Corregida: Eliminación de Imágenes

## 🎯 Problema Identificado
- **Error**: `column pi.path does not exist`
- **Causa**: La tabla `product_images` no tiene columna `path`, solo `url`
- **Solución**: Extraer el path del URL de Supabase Storage

---

## ✅ Solución Implementada

### **🔧 Código Corregido**

He actualizado el endpoint para:

1. **Obtener solo `url`** de la tabla `product_images`
2. **Extraer el path** del URL de Supabase Storage
3. **Eliminar archivos** usando el path extraído
4. **Logs mejorados** para debugging

### **📊 Nuevo Flujo:**

```
Usuario elimina producto →
Obtener URLs de imágenes →
Extraer paths de URLs →
Eliminar registros de product_images →
Eliminar producto →
Eliminar archivos de Storage →
Log resultado
```

---

## 🧪 Testing con SQL Corregido

### **Paso 1: Verificar Estructura de Tablas**

Ejecuta este SQL corregido en Supabase:

```sql
-- Verificar estructura de product_images
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'product_images' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Verificar productos con imágenes (sin usar columna path)
SELECT 
    p.id as product_id,
    p.title,
    COUNT(pi.id) as image_count,
    array_agg(pi.url) as image_urls
FROM products p
LEFT JOIN product_images pi ON p.id = pi.product_id
GROUP BY p.id, p.title
HAVING COUNT(pi.id) > 0
ORDER BY image_count DESC
LIMIT 5;

-- Verificar algunos registros de ejemplo
SELECT 
    id,
    product_id,
    url,
    is_cover,
    sort_order
FROM product_images 
LIMIT 10;
```

### **Paso 2: Probar Eliminación**

1. **Ve al dashboard** de productos
2. **Elimina un producto** que tenga imágenes
3. **Abre la consola** del navegador (F12)
4. **Revisa los logs** del servidor
5. **Verifica en Supabase Storage**

### **Paso 3: Verificar Logs Esperados**

Busca estos mensajes en la consola:

```
✅ "Successfully deleted X image records from database"
✅ "Attempting to delete X images from storage: [paths]"
✅ "Successfully deleted X images from storage"
```

---

## 🔍 Cómo Funciona la Extracción de Path

### **📝 Formato de URL de Supabase Storage:**

```
https://tu-proyecto.supabase.co/storage/v1/object/public/product-images/products/uuid/imagen.jpg
```

### **🔧 Extracción del Path:**

```javascript
const urlParts = img.url.split('/storage/v1/object/public/');
if (urlParts.length > 1) {
  return urlParts[1]; // "product-images/products/uuid/imagen.jpg"
}
```

### **📊 Ejemplo de Transformación:**

**URL Original:**
```
https://abc123.supabase.co/storage/v1/object/public/product-images/products/fcb3178b-8496-455d-9ea0-aec18bb74fcb/image1.jpg
```

**Path Extraído:**
```
product-images/products/fcb3178b-8496-455d-9ea0-aec18bb74fcb/image1.jpg
```

---

## 🚨 Solución de Problemas

### **Problema 1: Paths no se extraen correctamente**

**Síntomas:**
- Logs muestran "No valid paths found to delete from storage"
- URLs tienen formato diferente

**Solución:**
```sql
-- Verificar formato de URLs
SELECT url FROM product_images LIMIT 5;
```

Si las URLs tienen formato diferente, ajusta el código:

```javascript
// Para URLs con formato diferente
const urlParts = img.url.split('/storage/v1/object/public/');
// O para otros formatos:
const urlParts = img.url.split('/storage/v1/object/sign/');
```

### **Problema 2: Error de permisos en Storage**

**Síntomas:**
- Logs muestran "Error deleting images from storage"
- Error de permisos

**Solución:**
1. **Verificar Service Role Key:**
   ```env
   SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui
   ```

2. **Crear política permisiva:**
   ```sql
   CREATE POLICY "Allow admins to delete product images" ON storage.objects
   FOR DELETE USING (
     bucket_id = 'product-images' AND
     auth.role() = 'authenticated'
   );
   ```

### **Problema 3: Bucket incorrecto**

**Síntomas:**
- Error "Bucket not found"
- Paths extraídos incorrectamente

**Solución:**
```javascript
// Verificar bucket en el código
const bucket = process.env.SUPABASE_PRODUCTS_BUCKET ?? 
               process.env.NEXT_PUBLIC_SUPABASE_PRODUCTS_BUCKET ?? 
               "product-images";

console.log("Using bucket:", bucket);
```

---

## 📊 Verificación Final

### **Checklist de Verificación:**

- ✅ **SQL ejecutado** sin errores
- ✅ **Producto eliminado** de la tabla `products`
- ✅ **Imágenes eliminadas** de la tabla `product_images`
- ✅ **Paths extraídos** correctamente de URLs
- ✅ **Archivos eliminados** de Supabase Storage
- ✅ **Logs sin errores** en la consola

### **Logs Esperados:**

```
Successfully deleted 3 image records from database
Attempting to delete 3 images from storage: [
  "product-images/products/uuid1/image1.jpg",
  "product-images/products/uuid1/image2.jpg", 
  "product-images/products/uuid1/image3.jpg"
]
Successfully deleted 3 images from storage
```

---

## 🎉 Resultado Esperado

Con esta solución corregida:

- ✅ **Sin errores** de columna inexistente
- ✅ **Extracción correcta** de paths de URLs
- ✅ **Eliminación garantizada** de archivos de Storage
- ✅ **Logs detallados** para debugging
- ✅ **Funcionamiento robusto** independiente de estructura de BD

¡Ahora la eliminación debería funcionar correctamente con la estructura real de tu base de datos! 🗑️✨
