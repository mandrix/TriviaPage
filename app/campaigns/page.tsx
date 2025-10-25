'use client'

import { useEffect, useState, useCallback } from 'react'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { useTenantStore } from '@/lib/stores/useTenantStore'
import Layout from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { 
  PlusIcon, 
  MegaphoneIcon,
  PencilIcon,
  TrashIcon,
  PlayIcon,
  PauseIcon
} from '@heroicons/react/24/outline'
import { Database } from '@/lib/supabase'

type Campaign = Database['public']['Tables']['campaigns']['Row']

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const { currentTenant } = useTenantStore()

  const loadCampaigns = useCallback(async () => {
    if (!currentTenant) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('campaigns')
        .select('*')
        .eq('tenant_id', currentTenant.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setCampaigns(data || [])
    } catch (error) {
      console.error('Error loading campaigns:', error)
    } finally {
      setLoading(false)
    }
  }, [currentTenant])

  useEffect(() => {
    if (currentTenant) {
      loadCampaigns()
    }
  }, [currentTenant, loadCampaigns])

  const handleToggleActive = async (campaignId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('campaigns')
        .update({ is_active: !isActive })
        .eq('id', campaignId)

      if (error) throw error
      
      // If activating this campaign, deactivate others
      if (!isActive) {
        await supabase
          .from('campaigns')
          .update({ is_active: false })
          .eq('tenant_id', currentTenant?.id)
          .neq('id', campaignId)
      }
      
      await loadCampaigns()
    } catch (error) {
      console.error('Error toggling campaign:', error)
    }
  }

  const handleDeleteCampaign = async (campaignId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta campaña?')) return

    try {
      const { error } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', campaignId)

      if (error) throw error
      await loadCampaigns()
    } catch (error) {
      console.error('Error deleting campaign:', error)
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

  if (!currentTenant) {
    return (
      <Layout>
        <Card>
          <CardContent className="text-center py-12">
            <MegaphoneIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Selecciona un Tenant</h3>
            <p className="mt-1 text-sm text-gray-500">
              Necesitas seleccionar un tenant para ver las campañas.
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
              Campañas
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona las campañas de trivia para {currentTenant.name}
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <Button>
              <PlusIcon className="h-4 w-4 mr-2" />
              Nueva Campaña
            </Button>
          </div>
        </div>

        {/* Active Campaign Alert */}
        {campaigns.some(c => c.is_active) && (
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <PlayIcon className="h-5 w-5 text-green-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    Hay una campaña activa: {campaigns.find(c => c.is_active)?.name}
                  </p>
                  <p className="text-sm text-green-700">
                    Solo puede haber una campaña activa por tenant a la vez.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Campaigns Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {campaigns.map((campaign) => (
            <Card key={campaign.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold"
                      style={{ 
                        backgroundColor: campaign.background_color || currentTenant.primary_color 
                      }}
                    >
                      {campaign.name.charAt(0)}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{campaign.name}</CardTitle>
                      <CardDescription>
                        {campaign.description || 'Sin descripción'}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant={campaign.is_active ? 'success' : 'default'}>
                    {campaign.is_active ? 'Activa' : 'Inactiva'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Cooldown:</span>
                      <span className="ml-2 font-medium">{campaign.cooldown_days} días</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Creada:</span>
                      <span className="ml-2 font-medium">
                        {new Date(campaign.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  {campaign.background_image && (
                    <div className="mt-3">
                      <Image
                        src={campaign.background_image}
                        alt="Background"
                        width={400}
                        height={80}
                        className="w-full h-20 object-cover rounded"
                      />
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleActive(campaign.id, campaign.is_active)}
                      >
                        {campaign.is_active ? (
                          <>
                            <PauseIcon className="h-4 w-4 mr-1" />
                            Desactivar
                          </>
                        ) : (
                          <>
                            <PlayIcon className="h-4 w-4 mr-1" />
                            Activar
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          // Handle edit
                        }}
                      >
                        <PencilIcon className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCampaign(campaign.id)}
                      >
                        <TrashIcon className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                    <Button variant="outline" size="sm">
                      Ver Detalles
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {campaigns.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <MegaphoneIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay campañas</h3>
              <p className="mt-1 text-sm text-gray-500">
                Comienza creando tu primera campaña de trivia.
              </p>
              <div className="mt-6">
                <Button>
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Crear Primera Campaña
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
