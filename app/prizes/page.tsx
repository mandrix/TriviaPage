'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useTenantStore } from '@/lib/stores/useTenantStore'
import Layout from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { 
  PlusIcon, 
  GiftIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  DocumentArrowUpIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'
import { Database } from '@/lib/supabase'
import Image from 'next/image'

type Prize = Database['public']['Tables']['prizes']['Row']
type Campaign = Database['public']['Tables']['campaigns']['Row']

export default function PrizesPage() {
  const [prizes, setPrizes] = useState<Prize[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCampaign, setSelectedCampaign] = useState<string>('')
  const { currentTenant } = useTenantStore()

  useEffect(() => {
    if (currentTenant) {
      loadCampaigns()
    }
  }, [currentTenant])

  const loadCampaigns = async () => {
    if (!currentTenant) return

    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('tenant_id', currentTenant.id)
        .order('name')

      if (error) throw error
      setCampaigns(data || [])
      
      // Select first campaign by default
      if (data && data.length > 0) {
        setSelectedCampaign(data[0].id)
      }
    } catch (error) {
      console.error('Error loading campaigns:', error)
    }
  }

  const loadPrizes = useCallback(async () => {
    if (!selectedCampaign) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('prizes')
        .select('*')
        .eq('campaign_id', selectedCampaign)
        .order('created_at', { ascending: false })

      if (error) throw error
      setPrizes(data || [])
    } catch (error) {
      console.error('Error loading prizes:', error)
    } finally {
      setLoading(false)
    }
  }, [selectedCampaign])

  useEffect(() => {
    if (selectedCampaign) {
      loadPrizes()
    }
  }, [selectedCampaign, loadPrizes])

  const handleDeletePrize = async (prizeId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este premio?')) return

    try {
      const { error } = await supabase
        .from('prizes')
        .delete()
        .eq('id', prizeId)

      if (error) throw error
      await loadPrizes()
    } catch (error) {
      console.error('Error deleting prize:', error)
    }
  }

  const handleToggleActive = async (prizeId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('prizes')
        .update({ is_active: !isActive })
        .eq('id', prizeId)

      if (error) throw error
      await loadPrizes()
    } catch (error) {
      console.error('Error toggling prize:', error)
    }
  }

  const filteredPrizes = prizes.filter(prize =>
    prize.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prize.sku.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalStock = prizes.reduce((sum, prize) => sum + prize.stock, 0)
  const activePrizes = prizes.filter(prize => prize.is_active).length

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  if (!currentTenant) {
    return (
      <Layout>
        <Card>
          <CardContent className="text-center py-12">
            <GiftIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Selecciona un Tenant</h3>
            <p className="mt-1 text-sm text-gray-500">
              Necesitas seleccionar un tenant para ver los premios.
            </p>
          </CardContent>
        </Card>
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
              Premios
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona el inventario de premios por campaña
            </p>
          </div>
          <div className="mt-4 flex space-x-2 md:mt-0 md:ml-4">
            <Button variant="outline">
              <DocumentArrowUpIcon className="h-4 w-4 mr-2" />
              Importar CSV
            </Button>
            <Button>
              <PlusIcon className="h-4 w-4 mr-2" />
              Nuevo Premio
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        {selectedCampaign && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="p-3 rounded-md bg-blue-100">
                      <GiftIcon className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Premios
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {prizes.length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="p-3 rounded-md bg-green-100">
                      <ChartBarIcon className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Stock Total
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {totalStock}
                      </dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="p-3 rounded-md bg-yellow-100">
                      <GiftIcon className="h-6 w-6 text-yellow-600" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Activos
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {activePrizes}
                      </dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Campaign Selector */}
        <Card>
          <CardHeader>
            <CardTitle>Seleccionar Campaña</CardTitle>
            <CardDescription>
              Elige la campaña para gestionar sus premios
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedCampaign === campaign.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedCampaign(campaign.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{campaign.name}</h3>
                      <p className="text-sm text-gray-500">{campaign.description}</p>
                    </div>
                    <Badge variant={campaign.is_active ? 'success' : 'default'}>
                      {campaign.is_active ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Search and Filters */}
        {selectedCampaign && (
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Buscar premios por nombre o SKU..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    Filtros
                  </Button>
                  <Button size="sm">
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Agregar Premio
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Prizes Grid */}
        {selectedCampaign && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPrizes.map((prize) => (
              <Card key={prize.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant={prize.is_active ? 'success' : 'default'} size="sm">
                          {prize.is_active ? 'Activo' : 'Inactivo'}
                        </Badge>
                        <Badge variant="info" size="sm">
                          SKU: {prize.sku}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-1">
                        {prize.name}
                      </h3>
                      {prize.description && (
                        <p className="text-sm text-gray-600 mb-3">
                          {prize.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center space-x-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleActive(prize.id, prize.is_active)}
                      >
                        <PencilIcon className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeletePrize(prize.id)}
                      >
                        <TrashIcon className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>

                  {prize.image_url && (
                    <div className="mb-4">
                      <Image
                        src={prize.image_url}
                        alt={prize.name}
                        width={200}
                        height={120}
                        className="w-full h-24 object-cover rounded"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">{prize.stock}</p>
                      <p className="text-xs text-gray-500">Stock</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        Ver Historial
                      </Button>
                      <Button size="sm">
                        Editar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {selectedCampaign && filteredPrizes.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <GiftIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {searchTerm ? 'No se encontraron premios' : 'No hay premios'}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm 
                  ? 'Intenta con otros términos de búsqueda.'
                  : 'Comienza agregando premios a esta campaña.'
                }
              </p>
              {!searchTerm && (
                <div className="mt-6 flex justify-center space-x-4">
                  <Button variant="outline">
                    <DocumentArrowUpIcon className="h-4 w-4 mr-2" />
                    Importar CSV
                  </Button>
                  <Button>
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Agregar Premio
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* No Campaign Selected */}
        {!selectedCampaign && campaigns.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <GiftIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay campañas</h3>
              <p className="mt-1 text-sm text-gray-500">
                Primero necesitas crear una campaña para agregar premios.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
