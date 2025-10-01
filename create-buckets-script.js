// Script para crear buckets en Supabase Storage
// Ejecutar en la consola del navegador en tu aplicación

// Función para crear buckets usando la API de Supabase
async function createStorageBuckets() {
  // Obtener el cliente de Supabase
  const supabase = window.supabase || window.createClientSupabase?.();
  
  if (!supabase) {
    console.error('No se encontró el cliente de Supabase');
    return;
  }

  try {
    // Crear bucket para avatares
    console.log('Creando bucket para avatares...');
    const { data: avatarsBucket, error: avatarsError } = await supabase.storage.createBucket('avatars', {
      public: true,
      fileSizeLimit: 2097152, // 2MB
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']
    });

    if (avatarsError) {
      console.error('Error creando bucket avatars:', avatarsError);
    } else {
      console.log('✅ Bucket avatars creado exitosamente');
    }

    // Crear bucket para imágenes de productos
    console.log('Creando bucket para imágenes de productos...');
    const { data: productsBucket, error: productsError } = await supabase.storage.createBucket('product-images', {
      public: true,
      fileSizeLimit: 5242880, // 5MB
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']
    });

    if (productsError) {
      console.error('Error creando bucket product-images:', productsError);
    } else {
      console.log('✅ Bucket product-images creado exitosamente');
    }

    // Listar buckets existentes
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    if (listError) {
      console.error('Error listando buckets:', listError);
    } else {
      console.log('📋 Buckets existentes:', buckets);
    }

  } catch (error) {
    console.error('Error inesperado:', error);
  }
}

// Ejecutar la función
createStorageBuckets();

// También puedes ejecutar esto manualmente:
console.log(`
Para crear los buckets manualmente, ejecuta:

1. Ve a tu panel de Supabase
2. Navega a Storage
3. Crea un nuevo bucket llamado "avatars" con estas configuraciones:
   - Público: Sí
   - Límite de tamaño: 2MB
   - Tipos permitidos: image/jpeg, image/png, image/svg+xml, image/webp

4. Crea otro bucket llamado "product-images" con estas configuraciones:
   - Público: Sí
   - Límite de tamaño: 5MB
   - Tipos permitidos: image/jpeg, image/png, image/svg+xml, image/webp

5. Luego ejecuta el SQL de políticas desde supabase-storage-setup-alternative.sql
`);
