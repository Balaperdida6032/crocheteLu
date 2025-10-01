-- Crear el bucket para avatares de usuario
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152, -- 2MB limit
  ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']
);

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

-- Crear el bucket para imágenes de productos (si no existe)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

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

-- Comentarios para documentar los buckets
COMMENT ON TABLE storage.buckets IS 'Buckets para almacenar archivos del sitio web';
COMMENT ON COLUMN storage.buckets.id IS 'ID único del bucket';
COMMENT ON COLUMN storage.buckets.name IS 'Nombre del bucket';
COMMENT ON COLUMN storage.buckets.public IS 'Si el bucket es público (true) o privado (false)';
COMMENT ON COLUMN storage.buckets.file_size_limit IS 'Límite de tamaño de archivo en bytes';
COMMENT ON COLUMN storage.buckets.allowed_mime_types IS 'Tipos MIME permitidos en el bucket';
