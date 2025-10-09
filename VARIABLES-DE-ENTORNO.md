# 🔐 Variables de Entorno Necesarias

## 📋 Archivo `.env.local`

Crea un archivo llamado `.env.local` en la raíz del proyecto con el siguiente contenido:

```env
# ========================================
# SUPABASE CONFIGURATION
# ========================================

# URL de tu proyecto Supabase (REQUERIDO)
# Dónde encontrarlo: Settings → API → Project URL
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Clave pública anónima (REQUERIDO)
# Dónde encontrarla: Settings → API → Project API keys → anon public
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui

# Clave de Service Role (RECOMENDADO para eliminación de imágenes)
# Dónde encontrarla: Settings → API → Project API keys → service_role
# ⚠️ IMPORTANTE: Esta clave es SECRETA, nunca la compartas ni la subas a Git
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key-aqui

# ========================================
# OPCIONAL: Configuración Avanzada
# ========================================

# Dominio personalizado de Supabase (si lo tienes configurado)
# NEXT_PUBLIC_SUPABASE_CUSTOM_DOMAIN=https://tu-dominio-personalizado.com

# Nombre del bucket para imágenes de productos (por defecto: product-images)
# SUPABASE_PRODUCTS_BUCKET=product-images
# NEXT_PUBLIC_SUPABASE_PRODUCTS_BUCKET=product-images
```

---

## 📍 Cómo Obtener las Claves

### 1. Ve a tu proyecto en Supabase
   - Abre [https://supabase.com](https://supabase.com)
   - Inicia sesión
   - Selecciona tu proyecto

### 2. Ve a Settings → API
   - En el menú lateral, haz clic en **Settings** (⚙️)
   - Luego en **API**

### 3. Copia las claves necesarias

#### **Project URL**
```
https://abcdefghij.supabase.co
```
Cópiala y pégala en `NEXT_PUBLIC_SUPABASE_URL`

#### **anon public key**
Busca la sección **Project API keys**  
Copia el valor de `anon` `public`  
Pégala en `NEXT_PUBLIC_SUPABASE_ANON_KEY`

#### **service_role key** (⚠️ SECRETA)
En la misma sección **Project API keys**  
Copia el valor de `service_role` (puede que necesites hacer clic para revelarla)  
Pégala en `SUPABASE_SERVICE_ROLE_KEY`

---

## ⚠️ Seguridad

### ✅ HACER:
- ✅ Crear `.env.local` en la raíz del proyecto
- ✅ Mantener `.env.local` en el `.gitignore` (ya está)
- ✅ Usar `SUPABASE_SERVICE_ROLE_KEY` solo en el servidor (Next.js API routes)
- ✅ Compartir solo las claves públicas (`NEXT_PUBLIC_*`) si es necesario

### ❌ NO HACER:
- ❌ Subir `.env.local` a Git
- ❌ Compartir la `service_role` key públicamente
- ❌ Usar `service_role` key en el cliente (navegador)
- ❌ Hardcodear las claves en el código

---

## 🔍 Verificar que Funciona

Después de crear el archivo `.env.local`:

1. **Reinicia el servidor de desarrollo**
   ```bash
   npm run dev
   ```

2. **Verifica en la consola** que no hay errores de variables faltantes

3. **Prueba crear un producto** - debe funcionar sin errores

4. **Prueba eliminar un producto con imágenes** - las imágenes deben eliminarse del storage

---

## 🚨 Solución de Problemas

### "Missing Supabase URL env variable"
- **Causa**: No configuraste `NEXT_PUBLIC_SUPABASE_URL`
- **Solución**: Verifica que esté en `.env.local` y reinicia el servidor

### "Missing SUPABASE_SERVICE_ROLE_KEY env variable"
- **Causa**: No configuraste la service role key
- **Solución**: Agrégala a `.env.local` y reinicia el servidor
- **Nota**: La app funcionará de todos modos, pero la eliminación de imágenes puede fallar

### Las variables no se cargan
- **Verifica** que el archivo se llame exactamente `.env.local` (no `.env.local.txt`)
- **Verifica** que esté en la raíz del proyecto (mismo nivel que `package.json`)
- **Reinicia** el servidor de desarrollo después de crear/modificar el archivo

---

## 📊 Resumen

**Variables REQUERIDAS:**
- `NEXT_PUBLIC_SUPABASE_URL` ✅
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` ✅
- `SUPABASE_SERVICE_ROLE_KEY` ⚠️ (recomendado)

**Variables OPCIONALES:**
- `NEXT_PUBLIC_SUPABASE_CUSTOM_DOMAIN`
- `SUPABASE_PRODUCTS_BUCKET`
- `NEXT_PUBLIC_SUPABASE_PRODUCTS_BUCKET`

---

¡Listo! Con estas variables configuradas, tu aplicación funcionará correctamente. 🚀

