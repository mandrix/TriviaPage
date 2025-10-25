'use client'

import { useEffect, useState, useCallback } from 'react'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { useTenantStore } from '@/lib/stores/useTenantStore'
import Layout from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { 
  MegaphoneIcon, 
  QuestionMarkCircleIcon, 
  GiftIcon, 
  ChartBarIcon,
  UsersIcon,
  TrophyIcon
} from '@heroicons/react/24/outline'

interface DashboardStats {
  totalCampaigns: number
  activeCampaigns: number
  totalQuestions: number
  totalPrizes: number
  totalRuns: number
  totalUsers: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalQuestions: 0,
    totalPrizes: 0,
    totalRuns: 0,
    totalUsers: 0
  })
  const [loading, setLoading] = useState(true)
  const { currentTenant } = useTenantStore()

  const loadDashboardStats = useCallback(async () => {
    if (!currentTenant) return

    try {
      setLoading(true)

      // Load campaigns
      const { data: campaigns } = await supabase
        .from('campaigns')
        .select('id, is_active')
        .eq('tenant_id', currentTenant.id)

      // Load questions
      const { data: questions } = await supabase
        .from('questions')
        .select('id')
        .in('campaign_id', campaigns?.map(c => c.id) || [])

      // Load prizes
      const { data: prizes } = await supabase
        .from('prizes')
        .select('id')
        .in('campaign_id', campaigns?.map(c => c.id) || [])

      // Load trivia runs
      const { data: runs } = await supabase
        .from('trivia_runs')
        .select('id')
        .in('campaign_id', campaigns?.map(c => c.id) || [])

      setStats({
        totalCampaigns: campaigns?.length || 0,
        activeCampaigns: campaigns?.filter(c => c.is_active).length || 0,
        totalQuestions: questions?.length || 0,
        totalPrizes: prizes?.length || 0,
        totalRuns: runs?.length || 0,
        totalUsers: 0 // This would require a separate query for unique users
      })
    } catch (error) {
      console.error('Error loading dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }, [currentTenant])

  useEffect(() => {
    loadDashboardStats()
  }, [currentTenant, loadDashboardStats])

  const statCards = [
    {
      title: 'Campañas Totales',
      value: stats.totalCampaigns,
      icon: MegaphoneIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Campañas Activas',
      value: stats.activeCampaigns,
      icon: MegaphoneIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Preguntas',
      value: stats.totalQuestions,
      icon: QuestionMarkCircleIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Premios',
      value: stats.totalPrizes,
      icon: GiftIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      title: 'Jugadas',
      value: stats.totalRuns,
      icon: ChartBarIcon,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100'
    },
    {
      title: 'Usuarios',
      value: stats.totalUsers,
      icon: UsersIcon,
      color: 'text-pink-600',
      bgColor: 'bg-pink-100'
    }
  ]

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
              Dashboard
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Bienvenido al sistema de trivia multi-tenant
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <Button>
              Nueva Campaña
            </Button>
          </div>
        </div>

        {/* Tenant Info */}
        {currentTenant && (
          <Card>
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
                  <CardTitle className="text-lg">{currentTenant.name}</CardTitle>
                  <CardDescription>
                    Tenant activo: {currentTenant.country_code}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={`p-3 rounded-md ${stat.bgColor}`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.title}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MegaphoneIcon className="h-5 w-5 mr-2" />
                Campañas
              </CardTitle>
              <CardDescription>
                Gestiona tus campañas de trivia
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Campañas activas</span>
                  <Badge variant={stats.activeCampaigns > 0 ? 'success' : 'default'}>
                    {stats.activeCampaigns}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total de campañas</span>
                  <span className="text-sm font-medium">{stats.totalCampaigns}</span>
                </div>
                <Button variant="outline" className="w-full mt-4">
                  Ver Campañas
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <GiftIcon className="h-5 w-5 mr-2" />
                Premios
              </CardTitle>
              <CardDescription>
                Gestiona el inventario de premios
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total de premios</span>
                  <span className="text-sm font-medium">{stats.totalPrizes}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Preguntas disponibles</span>
                  <span className="text-sm font-medium">{stats.totalQuestions}</span>
                </div>
                <Button variant="outline" className="w-full mt-4">
                  Ver Premios
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <ChartBarIcon className="h-5 w-5 mr-2" />
              Actividad Reciente
            </CardTitle>
            <CardDescription>
              Últimas jugadas y estadísticas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <TrophyIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay actividad reciente</h3>
              <p className="mt-1 text-sm text-gray-500">
                Las jugadas aparecerán aquí cuando los usuarios comiencen a jugar.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
