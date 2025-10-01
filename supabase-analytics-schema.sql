-- Tabla para tracking de vistas de página
CREATE TABLE IF NOT EXISTS page_views (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  page_url TEXT NOT NULL,
  page_title TEXT,
  referrer TEXT,
  user_agent TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  session_id TEXT,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla para tracking de interacciones del usuario
CREATE TABLE IF NOT EXISTS user_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_type TEXT NOT NULL,
  element_type TEXT,
  element_id TEXT,
  element_text TEXT,
  page_url TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  session_id TEXT,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para mejorar el rendimiento de las consultas
CREATE INDEX IF NOT EXISTS idx_page_views_timestamp ON page_views(timestamp);
CREATE INDEX IF NOT EXISTS idx_page_views_user_id ON page_views(user_id);
CREATE INDEX IF NOT EXISTS idx_page_views_session_id ON page_views(session_id);
CREATE INDEX IF NOT EXISTS idx_page_views_page_url ON page_views(page_url);

CREATE INDEX IF NOT EXISTS idx_user_interactions_timestamp ON user_interactions(timestamp);
CREATE INDEX IF NOT EXISTS idx_user_interactions_user_id ON user_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_interactions_session_id ON user_interactions(session_id);
CREATE INDEX IF NOT EXISTS idx_user_interactions_event_type ON user_interactions(event_type);
CREATE INDEX IF NOT EXISTS idx_user_interactions_page_url ON user_interactions(page_url);

-- Política RLS para page_views (permitir inserción para todos, lectura solo para admins)
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow insert for all users" ON page_views
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow read for admins" ON page_views
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND (
        auth.users.raw_app_meta_data->>'role' = 'admin' 
        OR auth.users.raw_user_meta_data->>'role' = 'admin'
      )
    )
  );

-- Política RLS para user_interactions (permitir inserción para todos, lectura solo para admins)
ALTER TABLE user_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow insert for all users" ON user_interactions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow read for admins" ON user_interactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND (
        auth.users.raw_app_meta_data->>'role' = 'admin' 
        OR auth.users.raw_user_meta_data->>'role' = 'admin'
      )
    )
  );

-- Función para limpiar datos antiguos (opcional, para mantener la base de datos limpia)
CREATE OR REPLACE FUNCTION cleanup_old_analytics_data()
RETURNS void AS $$
BEGIN
  -- Eliminar datos de page_views más antiguos de 1 año
  DELETE FROM page_views WHERE timestamp < NOW() - INTERVAL '1 year';
  
  -- Eliminar datos de user_interactions más antiguos de 1 año
  DELETE FROM user_interactions WHERE timestamp < NOW() - INTERVAL '1 year';
END;
$$ LANGUAGE plpgsql;

-- Comentarios para documentar las tablas
COMMENT ON TABLE page_views IS 'Registra todas las vistas de página en el sitio web';
COMMENT ON TABLE user_interactions IS 'Registra las interacciones del usuario (clicks, scroll, tiempo en página, etc.)';

COMMENT ON COLUMN page_views.page_url IS 'URL completa de la página visitada';
COMMENT ON COLUMN page_views.page_title IS 'Título de la página visitada';
COMMENT ON COLUMN page_views.referrer IS 'Página desde la cual llegó el usuario';
COMMENT ON COLUMN page_views.user_agent IS 'Información del navegador del usuario';
COMMENT ON COLUMN page_views.session_id IS 'ID único de la sesión del usuario';
COMMENT ON COLUMN page_views.user_id IS 'ID del usuario autenticado (si aplica)';

COMMENT ON COLUMN user_interactions.event_type IS 'Tipo de evento (click, scroll_depth, time_on_page, etc.)';
COMMENT ON COLUMN user_interactions.element_type IS 'Tipo de elemento HTML (button, a, form, etc.)';
COMMENT ON COLUMN user_interactions.element_id IS 'ID del elemento HTML';
COMMENT ON COLUMN user_interactions.element_text IS 'Texto del elemento (limitado a 100 caracteres)';
COMMENT ON COLUMN user_interactions.metadata IS 'Información adicional del evento en formato JSON';
