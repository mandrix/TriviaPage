'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useTenantStore } from '@/lib/stores/useTenantStore'
import Layout from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { 
  Cog6ToothIcon,
  UserIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  BellIcon,
  PaintBrushIcon
} from '@heroicons/react/24/outline'

export default function SettingsPage() {
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const { currentTenant } = useTenantStore()

  const tabs = [
    { id: 'profile', name: 'Perfil', icon: UserIcon },
    { id: 'tenant', name: 'Tenant', icon: GlobeAltIcon },
    { id: 'security', name: 'Seguridad', icon: ShieldCheckIcon },
    { id: 'notifications', name: 'Notificaciones', icon: BellIcon },
    { id: 'appearance', name: 'Apariencia', icon: PaintBrushIcon },
  ]

  const handleSave = async () => {
    setLoading(true)
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1000))
    setLoading(false)
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              Configuración
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona la configuración de tu cuenta y tenant
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-100 text-primary-900'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <tab.icon className="mr-3 h-5 w-5" />
                      {tab.name}
                    </button>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <Card>
                <CardHeader>
                  <CardTitle>Información del Perfil</CardTitle>
                  <CardDescription>
                    Actualiza tu información personal
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Nombre"
                      placeholder="Tu nombre"
                      defaultValue="Usuario Demo"
                    />
                    <Input
                      label="Email"
                      type="email"
                      placeholder="tu@email.com"
                      defaultValue="demo@trivia.com"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Teléfono"
                      placeholder="+1 (555) 123-4567"
                    />
                    <Input
                      label="País"
                      placeholder="Costa Rica"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={handleSave} loading={loading}>
                      Guardar Cambios
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tenant Tab */}
            {activeTab === 'tenant' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Configuración del Tenant</CardTitle>
                    <CardDescription>
                      Personaliza la configuración de tu país/mercado
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        label="Nombre del Tenant"
                        placeholder="Costa Rica"
                        defaultValue={currentTenant?.name || ''}
                      />
                      <Input
                        label="Código del País"
                        placeholder="CR"
                        defaultValue={currentTenant?.country_code || ''}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Color Primario
                        </label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="color"
                            defaultValue={currentTenant?.primary_color || '#3b82f6'}
                            className="h-10 w-20 rounded border border-gray-300"
                          />
                          <Input
                            placeholder="#3b82f6"
                            defaultValue={currentTenant?.primary_color || '#3b82f6'}
                            className="flex-1"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Color Secundario
                        </label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="color"
                            defaultValue={currentTenant?.secondary_color || '#10b981'}
                            className="h-10 w-20 rounded border border-gray-300"
                          />
                          <Input
                            placeholder="#10b981"
                            defaultValue={currentTenant?.secondary_color || '#10b981'}
                            className="flex-1"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button onClick={handleSave} loading={loading}>
                        Guardar Cambios
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Logo del Tenant</CardTitle>
                    <CardDescription>
                      Sube un logo para personalizar tu tenant
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <div className="mx-auto h-12 w-12 text-gray-400">
                        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="mt-4">
                        <Button variant="outline">
                          Subir Logo
                        </Button>
                        <p className="mt-2 text-sm text-gray-500">
                          PNG, JPG hasta 2MB
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Cambiar Contraseña</CardTitle>
                    <CardDescription>
                      Actualiza tu contraseña para mantener tu cuenta segura
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      label="Contraseña Actual"
                      type="password"
                      placeholder="••••••••"
                    />
                    <Input
                      label="Nueva Contraseña"
                      type="password"
                      placeholder="••••••••"
                    />
                    <Input
                      label="Confirmar Nueva Contraseña"
                      type="password"
                      placeholder="••••••••"
                    />
                    <div className="flex justify-end">
                      <Button onClick={handleSave} loading={loading}>
                        Cambiar Contraseña
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Sesión Activa</CardTitle>
                    <CardDescription>
                      Gestiona tu sesión actual
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Sesión actual</p>
                        <p className="text-sm text-gray-500">
                          Iniciada hace 2 horas desde Chrome en Windows
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        Cerrar Sesión
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <Card>
                <CardHeader>
                  <CardTitle>Preferencias de Notificaciones</CardTitle>
                  <CardDescription>
                    Configura cómo quieres recibir notificaciones
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">Email</h3>
                        <p className="text-sm text-gray-500">
                          Recibir notificaciones por correo electrónico
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        defaultChecked
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">Nuevas Campañas</h3>
                        <p className="text-sm text-gray-500">
                          Notificarme cuando se creen nuevas campañas
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        defaultChecked
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">Resultados</h3>
                        <p className="text-sm text-gray-500">
                          Recibir resúmenes de resultados
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={handleSave} loading={loading}>
                      Guardar Preferencias
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Appearance Tab */}
            {activeTab === 'appearance' && (
              <Card>
                <CardHeader>
                  <CardTitle>Apariencia</CardTitle>
                  <CardDescription>
                    Personaliza la apariencia de la aplicación
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Tema
                    </label>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="relative">
                        <input
                          type="radio"
                          name="theme"
                          value="light"
                          defaultChecked
                          className="sr-only"
                        />
                        <div className="border-2 border-primary-500 rounded-lg p-4 text-center cursor-pointer">
                          <div className="w-8 h-8 bg-white border border-gray-300 rounded mx-auto mb-2"></div>
                          <p className="text-sm font-medium">Claro</p>
                        </div>
                      </div>
                      <div className="relative">
                        <input
                          type="radio"
                          name="theme"
                          value="dark"
                          className="sr-only"
                        />
                        <div className="border-2 border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-gray-400">
                          <div className="w-8 h-8 bg-gray-800 rounded mx-auto mb-2"></div>
                          <p className="text-sm font-medium">Oscuro</p>
                        </div>
                      </div>
                      <div className="relative">
                        <input
                          type="radio"
                          name="theme"
                          value="auto"
                          className="sr-only"
                        />
                        <div className="border-2 border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-gray-400">
                          <div className="w-8 h-8 bg-gradient-to-r from-white to-gray-800 rounded mx-auto mb-2"></div>
                          <p className="text-sm font-medium">Automático</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <Button onClick={handleSave} loading={loading}>
                      Aplicar Cambios
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

