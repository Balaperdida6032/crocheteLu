# 🎨 Configurar Políticas de Storage desde la Interfaz Gráfica

## ⚠️ Por Qué Necesitas Esto
Las políticas de `storage.objects` requieren permisos especiales que no están disponibles en el SQL Editor normal. Por eso, las configuramos desde la interfaz gráfica (es más fácil de todos modos).

---

## 🚀 PASO A PASO (5 minutos)

### **1. Ve a Storage en Supabase**
1. Abre [https://supabase.com](https://supabase.com)
2. Inicia sesión y selecciona tu proyecto
3. En el menú lateral, haz clic en **Storage**

---

### **2. Configurar Bucket "avatars"**

#### 2.1 Verificar que existe
- En la lista de buckets, busca `avatars`
- Si NO existe, créalo:
  - Click en **"New bucket"**
  - Name: `avatars`
  - Public: ✅ **SÍ** (marcar)
  - File size: `2` MB
  - MIME types: `image/jpeg,image/png,image/webp,image/svg+xml`
  - Click **"Create bucket"**

#### 2.2 Configurar Políticas
1. Haz clic en los **3 puntos** al lado del bucket `avatars`
2. Selecciona **"View policies"** (o **"Manage policies"**)
3. Verás una lista de políticas existentes

**Elimina todas las políticas antiguas si existen** (click en ícono de basura)

4. Haz clic en **"New Policy"** (botón verde)

**Política 1: Lectura Pública**
- Click en **"Create a new policy from scratch"**
- Name: `Public read access`
- Allowed operations: ✅ **SELECT**
- Target roles: `public` (o deja vacío)
- USING expression: `true`
- Click **"Review"** → **"Save policy"**

**Política 2: Upload para Usuarios Autenticados**
- Click en **"New Policy"** nuevamente
- Click en **"Create a new policy from scratch"**
- Name: `Authenticated users can upload`
- Allowed operations: ✅ **INSERT**
- Target roles: `authenticated`
- WITH CHECK expression: `bucket_id = 'avatars'`
- Click **"Review"** → **"Save policy"**

**Política 3: Update para Usuarios Autenticados**
- Click en **"New Policy"**
- Name: `Authenticated users can update`
- Allowed operations: ✅ **UPDATE**
- Target roles: `authenticated`
- USING expression: `bucket_id = 'avatars'`
- Click **"Review"** → **"Save policy"**

**Política 4: Delete para Usuarios Autenticados**
- Click en **"New Policy"**
- Name: `Authenticated users can delete`
- Allowed operations: ✅ **DELETE**
- Target roles: `authenticated`
- USING expression: `bucket_id = 'avatars'`
- Click **"Review"** → **"Save policy"**

---

### **3. Configurar Bucket "product-images"**

#### 3.1 Verificar que existe
- En la lista de buckets, busca `product-images`
- Si NO existe, créalo:
  - Click en **"New bucket"**
  - Name: `product-images`
  - Public: ✅ **SÍ** (marcar)
  - File size: `5` MB
  - MIME types: `image/jpeg,image/png,image/webp,image/svg+xml`
  - Click **"Create bucket"**

#### 3.2 Configurar Políticas
1. Haz clic en los **3 puntos** al lado del bucket `product-images`
2. Selecciona **"View policies"**
3. **Elimina todas las políticas antiguas** si existen

**Política 1: Lectura Pública**
- Click en **"New Policy"**
- Name: `Public read access`
- Allowed operations: ✅ **SELECT**
- Target roles: `public`
- USING expression: `true`
- Click **"Review"** → **"Save policy"**

**Política 2: Upload para Usuarios Autenticados**
- Click en **"New Policy"**
- Name: `Authenticated users can upload`
- Allowed operations: ✅ **INSERT**
- Target roles: `authenticated`
- WITH CHECK expression: `bucket_id = 'product-images'`
- Click **"Review"** → **"Save policy"**

**Política 3: Update para Usuarios Autenticados**
- Click en **"New Policy"**
- Name: `Authenticated users can update`
- Allowed operations: ✅ **UPDATE**
- Target roles: `authenticated`
- USING expression: `bucket_id = 'product-images'`
- Click **"Review"** → **"Save policy"**

**Política 4: Delete para Usuarios Autenticados**
- Click en **"New Policy"**
- Name: `Authenticated users can delete`
- Allowed operations: ✅ **DELETE**
- Target roles: `authenticated`
- USING expression: `bucket_id = 'product-images'`
- Click **"Review"** → **"Save policy"**

---

## ✅ Verificación

Después de crear todas las políticas, deberías tener:

**Bucket: avatars**
- ✅ Public read access (SELECT)
- ✅ Authenticated users can upload (INSERT)
- ✅ Authenticated users can update (UPDATE)
- ✅ Authenticated users can delete (DELETE)

**Bucket: product-images**
- ✅ Public read access (SELECT)
- ✅ Authenticated users can upload (INSERT)
- ✅ Authenticated users can update (UPDATE)
- ✅ Authenticated users can delete (DELETE)

---

## 🎉 ¡Listo!

Con esto configurado:
- ✅ Los usuarios pueden subir imágenes
- ✅ Las imágenes se pueden eliminar
- ✅ Todo público puede ver las imágenes
- ✅ No más errores de RLS

---

## 💡 Alternativa Rápida: Políticas Simples

Si el método anterior es muy tedioso, puedes usar políticas más simples:

1. Ve a **Storage** → Click en el bucket → **"View policies"**
2. Click en **"New Policy"**
3. Selecciona una de las plantillas predefinidas:
   - **"Allow public access"** → Click **"Use this template"**
   - Esto creará automáticamente todas las políticas necesarias

Repite para ambos buckets (`avatars` y `product-images`).

---

¿Necesitas capturas de pantalla o más ayuda? ¡Avísame! 🚀

