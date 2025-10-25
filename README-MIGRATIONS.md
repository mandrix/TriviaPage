# 🗄️ Guía de Migraciones - Supabase

Esta guía explica cómo manejar las migraciones de base de datos en el proyecto Trivia Dashboard usando Supabase CLI.

## 🚀 Configuración Inicial

### 1. Instalar Supabase CLI
```bash
npm install -g supabase
```

### 2. Inicializar el proyecto (si no está inicializado)
```bash
supabase init
```

### 3. Iniciar Supabase localmente
```bash
npm run db:start
```

## 📋 Comandos Disponibles

### **Desarrollo Local**
```bash
# Iniciar Supabase local
npm run db:start

# Detener Supabase local
npm run db:stop

# Abrir Supabase Studio
npm run db:studio

# Resetear base de datos local
npm run db:reset
```

### **Migraciones**
```bash
# Crear nueva migración
supabase migration new nombre_de_la_migracion

# Aplicar migraciones
npm run db:migrate

# Generar tipos TypeScript
npm run db:generate
```

### **Datos de Prueba**
```bash
# Insertar datos de prueba
npm run db:seed
```

## 📁 Estructura de Migraciones

```
supabase/
├── config.toml              # Configuración de Supabase
├── migrations/              # Archivos de migración
│   ├── 20241201000001_initial_schema.sql
│   ├── 20241201000002_rls_policies.sql
│   ├── 20241201000003_functions_and_triggers.sql
│   └── 20241201000004_seed_data.sql
└── seed.sql                 # Datos de prueba
```

## 🔄 Flujo de Trabajo

### **1. Desarrollo Local**
```bash
# 1. Iniciar Supabase
npm run db:start

# 2. Crear migración
supabase migration new add_new_feature

# 3. Editar el archivo de migración
# supabase/migrations/YYYYMMDDHHMMSS_add_new_feature.sql

# 4. Aplicar migración
npm run db:migrate

# 5. Generar tipos
npm run db:generate
```

### **2. Despliegue a Producción**
```bash
# 1. Aplicar migraciones a producción
supabase db push --project-ref tu-project-ref

# 2. Generar tipos para producción
supabase gen types typescript --project-ref tu-project-ref > lib/database.types.ts
```

## 📝 Crear una Nueva Migración

### **Ejemplo: Agregar nueva tabla**
```bash
supabase migration new add_user_preferences
```

Esto crea un archivo como: `supabase/migrations/20241201120000_add_user_preferences.sql`

```sql
-- Migration: Add User Preferences
-- Description: Add user preferences table
-- Created: 2024-12-01

CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  theme VARCHAR(20) DEFAULT 'light',
  notifications_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add RLS
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Add policy
CREATE POLICY "Users can manage their own preferences" ON user_preferences
  FOR ALL USING (auth.uid() = user_id);

-- Add index
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);
```

## 🔒 Row Level Security (RLS)

### **Políticas Comunes**
```sql
-- Solo el usuario propietario puede ver sus datos
CREATE POLICY "Users can view own data" ON table_name
  FOR SELECT USING (auth.uid() = user_id);

-- Solo el usuario propietario puede insertar sus datos
CREATE POLICY "Users can insert own data" ON table_name
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Solo el usuario propietario puede actualizar sus datos
CREATE POLICY "Users can update own data" ON table_name
  FOR UPDATE USING (auth.uid() = user_id);

-- Solo el usuario propietario puede eliminar sus datos
CREATE POLICY "Users can delete own data" ON table_name
  FOR DELETE USING (auth.uid() = user_id);

-- Datos públicos (solo lectura)
CREATE POLICY "Public read access" ON table_name
  FOR SELECT USING (true);
```

## 🛠️ Funciones y Triggers

### **Función de Actualización Automática**
```sql
-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para una tabla
CREATE TRIGGER update_table_updated_at 
  BEFORE UPDATE ON table_name
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();
```

### **Función de Validación**
```sql
-- Función para validar datos
CREATE OR REPLACE FUNCTION validate_email(email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$';
END;
$$ language 'plpgsql';
```

## 📊 Datos de Prueba

### **Archivo seed.sql**
```sql
-- Insertar datos de prueba
INSERT INTO tenants (name, country_code, primary_color, secondary_color) 
VALUES ('Test Country', 'TC', '#FF0000', '#00FF00')
ON CONFLICT (country_code) DO NOTHING;

-- Insertar más datos...
```

## 🚨 Solución de Problemas

### **Error: Migración ya aplicada**
```bash
# Ver estado de migraciones
supabase migration list

# Resetear base de datos local
npm run db:reset
```

### **Error: RLS bloqueando operaciones**
```sql
-- Verificar políticas activas
SELECT * FROM pg_policies WHERE tablename = 'nombre_tabla';

-- Deshabilitar RLS temporalmente (solo para desarrollo)
ALTER TABLE nombre_tabla DISABLE ROW LEVEL SECURITY;
```

### **Error: Tipos no actualizados**
```bash
# Regenerar tipos
npm run db:generate

# Verificar que se actualizó el archivo
# lib/database.types.ts
```

## 📚 Mejores Prácticas

### **1. Nomenclatura de Migraciones**
- Usar formato: `YYYYMMDDHHMMSS_descripcion_corta.sql`
- Ejemplo: `20241201120000_add_user_preferences.sql`

### **2. Estructura de Migración**
```sql
-- Migration: Descripción corta
-- Description: Descripción detallada
-- Created: YYYY-MM-DD

-- 1. Crear tablas
-- 2. Crear índices
-- 3. Crear funciones/triggers
-- 4. Crear políticas RLS
-- 5. Insertar datos de prueba (opcional)
```

### **3. Rollback**
```sql
-- Siempre incluir comandos de rollback en comentarios
-- ROLLBACK:
-- DROP TABLE IF EXISTS user_preferences;
-- DROP FUNCTION IF EXISTS validate_email(TEXT);
```

### **4. Testing**
```bash
# Probar migración en local
npm run db:reset
npm run db:migrate
npm run db:seed

# Verificar que todo funciona
npm run dev
```

## 🔗 Enlaces Útiles

- [Documentación Supabase CLI](https://supabase.com/docs/guides/cli)
- [Guía de Migraciones](https://supabase.com/docs/guides/database/migrations)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Funciones PostgreSQL](https://www.postgresql.org/docs/current/functions.html)



