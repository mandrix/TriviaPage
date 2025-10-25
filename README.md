# 🎯 Trivia Dashboard - Sistema Multi-Tenant

Sistema completo de trivia multi-tenant construido con **Next.js 14**, **Supabase** y **Tailwind CSS**.

## 🚀 Características Principales

### 🏢 Multi-Tenant por País
- Un tenant por país/mercado (ej. Cliente-CR, Cliente-MX)
- Aislamiento completo de datos con Row Level Security (RLS)
- Branding personalizado por tenant (logo + colores)

### 🎪 Gestión de Campañas
- Múltiples campañas por tenant
- Solo una campaña activa por tenant
- Configuración de cooldown por usuario
- Fondos personalizables (imagen o color)

### ❓ Sistema de Preguntas
- Preguntas aleatorias de un banco
- Tipos: opción única y verdadero/falso
- Corrección server-side
- Puntaje automático

### 🎁 Sistema de Premios
- Catálogo de premios por campaña
- Importación por CSV
- Asignación automática y aleatoria
- Control de stock atómico
- Historial de premios por usuario

### 🔒 Seguridad
- Autenticación con Supabase Auth
- Verificación de email
- RLS por tenant
- Rate limiting y protección anti-bot

## 🛠️ Stack Tecnológico

### Frontend
- **Next.js 14** (App Router)
- **React 18** con TypeScript
- **Tailwind CSS** para estilos
- **Headless UI** para componentes
- **Zustand** para estado global

### Backend
- **Supabase** (PostgreSQL + Auth + Storage)
- **Row Level Security** para multi-tenancy
- **Edge Functions** para lógica serverless

### Herramientas
- **ESLint + Prettier** para código limpio
- **TypeScript** para type safety
- **React Hook Form** para formularios

## 🚀 Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd trivia-dashboard
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
Copia `env.example` a `.env.local` y configura:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Configurar Supabase
1. Crea un nuevo proyecto en [Supabase](https://supabase.com)
2. Ejecuta el script SQL en `supabase/schema.sql`
3. Configura las políticas RLS según tus necesidades

### 5. Ejecutar en desarrollo
```bash
npm run dev
```

Visita [http://localhost:3000](http://localhost:3000) para ver la aplicación.

## 📊 Estructura de la Base de Datos

### Tablas Principales
- **tenants**: Países/mercados con branding
- **campaigns**: Campañas de trivia por tenant
- **questions**: Preguntas por campaña
- **prizes**: Premios e inventario
- **trivia_runs**: Historial de jugadas
- **prize_assignments**: Asignaciones de premios
- **cooldowns**: Control de cooldown por usuario

### Relaciones
```
tenants (1) → (N) campaigns
campaigns (1) → (N) questions
campaigns (1) → (N) prizes
campaigns (1) → (N) trivia_runs
prizes (1) → (N) prize_assignments
```

## 🎮 Flujo de Usuario

### 1. Registro/Login
- Usuario se registra con email
- Verificación de email automática
- Asignación a tenant según país

### 2. Selección de Campaña
- Ve campaña activa de su país
- Verifica cooldown (si aplica)
- Accede a la trivia

### 3. Juego de Trivia
- M preguntas aleatorias de N disponibles
- Respuestas de opción única o V/F
- Corrección automática server-side

### 4. Asignación de Premio
- Si cumple condiciones de la campaña
- Premio asignado aleatoriamente
- Stock descontado automáticamente
- Historial registrado

## 🔧 Funcionalidades de Administración

### Gestión de Tenants
- CRUD de países/mercados
- Configuración de branding
- Selección de tenant activo

### Gestión de Campañas
- Crear/editar campañas
- Activar/desactivar (solo una activa)
- Configurar cooldown y fondos

### Gestión de Preguntas
- CRUD de preguntas por campaña
- Tipos: opción única y V/F
- Banco de preguntas aleatorias

### Gestión de Premios
- Catálogo por campaña
- Importación CSV
- Control de stock
- Historial de asignaciones

### Resultados y Estadísticas
- Tabla de resultados con filtros
- Estadísticas por campaña
- Métricas de participación

## 🚀 Deployment

### Vercel (Recomendado)
1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno
3. Deploy automático en cada push

### Otras plataformas
- Netlify
- Railway
- DigitalOcean App Platform

## 📝 Scripts Disponibles

```bash
npm run dev          # Desarrollo
npm run build        # Build de producción
npm run start        # Servidor de producción
npm run lint         # Linting
npm run type-check   # Verificación de tipos
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🆘 Soporte

Si tienes preguntas o necesitas ayuda:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles

---

**Desarrollado con ❤️ usando Next.js + Supabase + Tailwind CSS**
