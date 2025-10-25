'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { useTenantStore } from '@/lib/stores/useTenantStore'
import Layout from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { 
  PlusIcon, 
  GlobeAltIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline'
import { Database } from '@/lib/supabase'

type Tenant = Database['public']['Tables']['tenants']['Row']

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const { currentTenant, setCurrentTenant } = useTenantStore()

  useEffect(() => {
    loadTenants()
  }, [])

  const loadTenants = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .order('name')

      if (error) throw error
      setTenants(data || [])
    } catch (error) {
      console.error('Error loading tenants:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectTenant = (tenant: Tenant) => {
    setCurrentTenant(tenant)
  }

  const handleDeleteTenant = async (tenantId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este tenant?')) return

    try {
      const { error } = await supabase
        .from('tenants')
        .delete()
        .eq('id', tenantId)

      if (error) throw error
      
      await loadTenants()
      
      // If deleted tenant was current, clear it
      if (currentTenant?.id === tenantId) {
        setCurrentTenant(null)
      }
    } catch (error) {
      console.error('Error deleting tenant:', error)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              Gestión de Tenants
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Administra los países/mercados del sistema
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <Button>
              <PlusIcon className="h-4 w-4 mr-2" />
              Nuevo Tenant
            </Button>
          </div>
        </div>

        {/* Current Tenant Info */}
        {currentTenant && (
          <Card className="bg-primary-50 border-primary-200">
            <CardHeader>
              <div className="flex items-center space-x-3">
                {currentTenant.logo_url ? (
                  <Image
                    className="h-10 w-10 rounded"
                    src={currentTenant.logo_url}
                    alt={currentTenant.name}
                    width={40}
                    height={40}
                  />
                ) : (
                  <div 
                    className="h-10 w-10 rounded"
                    style={{ backgroundColor: currentTenant.primary_color }}
                  />
                )}
                <div>
                  <CardTitle className="text-lg text-primary-900">
                    Tenant Activo: {currentTenant.name}
                  </CardTitle>
                  <CardDescription className="text-primary-700">
                    Código: {currentTenant.country_code}
                  </CardDescription>
                </div>
                <Badge variant="info" className="ml-auto">
                  Activo
                </Badge>
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Tenants Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tenants.map((tenant) => (
            <Card 
              key={tenant.id} 
              className={`cursor-pointer transition-all hover:shadow-md ${
                currentTenant?.id === tenant.id 
                  ? 'ring-2 ring-primary-500 bg-primary-50' 
                  : 'hover:border-gray-300'
              }`}
              onClick={() => handleSelectTenant(tenant)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {tenant.logo_url ? (
                      <Image
                        className="h-8 w-8 rounded"
                        src={tenant.logo_url}
                        alt={tenant.name}
                        width={32}
                        height={32}
                      />
                    ) : (
                      <div 
                        className="h-8 w-8 rounded"
                        style={{ backgroundColor: tenant.primary_color }}
                      />
                    )}
                    <div>
                      <CardTitle className="text-base">{tenant.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {tenant.country_code}
                      </CardDescription>
                    </div>
                  </div>
                  {currentTenant?.id === tenant.id && (
                    <Badge variant="success" size="sm">
                      Activo
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: tenant.primary_color }}
                    />
                    <span className="text-xs text-gray-600">
                      Primario: {tenant.primary_color}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: tenant.secondary_color }}
                    />
                    <span className="text-xs text-gray-600">
                      Secundario: {tenant.secondary_color}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-4">
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        // Handle edit
                      }}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteTenant(tenant.id)
                      }}
                    >
                      <TrashIcon className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                  <Button
                    variant={currentTenant?.id === tenant.id ? "secondary" : "outline"}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleSelectTenant(tenant)
                    }}
                  >
                    {currentTenant?.id === tenant.id ? 'Seleccionado' : 'Seleccionar'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {tenants.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <GlobeAltIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay tenants</h3>
              <p className="mt-1 text-sm text-gray-500">
                Comienza creando tu primer tenant para un país/mercado.
              </p>
              <div className="mt-6">
                <Button>
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Crear Primer Tenant
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
