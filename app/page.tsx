import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import TestConnection from '@/components/TestConnection'
import { 
  MegaphoneIcon, 
  QuestionMarkCircleIcon, 
  GiftIcon, 
  ChartBarIcon,
  GlobeAltIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline'

export default function HomePage() {
  const features = [
    {
      icon: GlobeAltIcon,
      title: 'Multi-Tenant',
      description: 'Un tenant por país/mercado con aislamiento completo de datos'
    },
    {
      icon: MegaphoneIcon,
      title: 'Campañas',
      description: 'Múltiples campañas por tenant, solo una activa a la vez'
    },
    {
      icon: QuestionMarkCircleIcon,
      title: 'Preguntas',
      description: 'Sistema de preguntas aleatorias con opción única y verdadero/falso'
    },
    {
      icon: GiftIcon,
      title: 'Premios',
      description: 'Gestión de inventario con asignación automática y aleatoria'
    },
    {
      icon: ChartBarIcon,
      title: 'Resultados',
      description: 'Seguimiento de puntajes y estadísticas por campaña'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Seguridad',
      description: 'RLS por tenant, autenticación y cooldown por usuario'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="h-10 w-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">T</span>
              </div>
              <h1 className="ml-3 text-2xl font-bold text-gray-900">Trivia Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button variant="outline">Iniciar Sesión</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Registrarse</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Test Connection */}
        <div className="mb-8">
          <TestConnection />
        </div>
        
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
            Sistema de Trivia
            <span className="block text-primary-600">Multi-Tenant</span>
          </h2>
          <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
            Plataforma completa para gestionar campañas de trivia por país con 
            sistema de premios, cooldown y branding personalizado.
          </p>
          <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
            <div className="rounded-md shadow">
              <Link href="/auth/register">
                <Button size="lg" className="w-full">
                  Comenzar Ahora
                </Button>
              </Link>
            </div>
            <div className="mt-3 rounded-md shadow sm:mt-0 sm:ml-3">
              <Link href="/demo">
                <Button variant="outline" size="lg" className="w-full">
                  Ver Demo
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-20">
          <div className="text-center">
            <h3 className="text-3xl font-bold text-gray-900">Características Principales</h3>
            <p className="mt-4 text-lg text-gray-500">
              Todo lo que necesitas para gestionar tu sistema de trivia
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center">
                <CardHeader>
                  <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-md bg-primary-100">
                    <feature.icon className="h-6 w-6 text-primary-600" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="mt-20">
          <div className="text-center">
            <h3 className="text-3xl font-bold text-gray-900">Stack Tecnológico</h3>
            <p className="mt-4 text-lg text-gray-500">
              Construido con las mejores tecnologías modernas
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-black rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">N</span>
              </div>
              <h4 className="mt-4 text-lg font-semibold text-gray-900">Next.js</h4>
              <p className="mt-2 text-sm text-gray-500">Framework React</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-green-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <h4 className="mt-4 text-lg font-semibold text-gray-900">Supabase</h4>
              <p className="mt-2 text-sm text-gray-500">Backend & Database</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <h4 className="mt-4 text-lg font-semibold text-gray-900">Tailwind</h4>
              <p className="mt-2 text-sm text-gray-500">CSS Framework</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">TS</span>
              </div>
              <h4 className="mt-4 text-lg font-semibold text-gray-900">TypeScript</h4>
              <p className="mt-2 text-sm text-gray-500">Type Safety</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500">
            <p>&copy; 2024 Trivia Dashboard. Sistema Multi-Tenant Demo.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
