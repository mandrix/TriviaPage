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
  ChartBarIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CalendarIcon,
  TrophyIcon,
  UserIcon
} from '@heroicons/react/24/outline'
import { Database } from '@/lib/supabase'

type TriviaRun = Database['public']['Tables']['trivia_runs']['Row']
type Campaign = Database['public']['Tables']['campaigns']['Row']

interface TriviaRunWithDetails extends TriviaRun {
  campaign: Campaign
  user_email?: string
}

export default function ResultsPage() {
  const [results, setResults] = useState<TriviaRunWithDetails[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCampaign, setSelectedCampaign] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<string>('')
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
    } catch (error) {
      console.error('Error loading campaigns:', error)
    }
  }

  const loadResults = useCallback(async () => {
    if (!currentTenant) return

    try {
      setLoading(true)
      
      let query = supabase
        .from('trivia_runs')
        .select(`
          *,
          campaign:campaigns(*)
        `)
        .in('campaign_id', campaigns.map(c => c.id))

      if (selectedCampaign !== 'all') {
        query = query.eq('campaign_id', selectedCampaign)
      }

      if (dateFilter) {
        const startDate = new Date(dateFilter)
        const endDate = new Date(startDate)
        endDate.setDate(endDate.getDate() + 1)
        
        query = query
          .gte('completed_at', startDate.toISOString())
          .lt('completed_at', endDate.toISOString())
      }

      const { data, error } = await query.order('completed_at', { ascending: false })

      if (error) throw error
      setResults(data || [])
    } catch (error) {
      console.error('Error loading results:', error)
    } finally {
      setLoading(false)
    }
  }, [currentTenant, campaigns, selectedCampaign, dateFilter])

  useEffect(() => {
    if (currentTenant) {
      loadResults()
    }
  }, [currentTenant, selectedCampaign, dateFilter, loadResults])

  const filteredResults = results.filter(result =>
    result.campaign?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.user_id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    totalRuns: results.length,
    averageScore: results.length > 0 
      ? Math.round(results.reduce((sum, result) => sum + result.score, 0) / results.length)
      : 0,
    totalQuestions: results.length > 0
      ? Math.round(results.reduce((sum, result) => sum + result.total_questions, 0) / results.length)
      : 0,
    completionRate: results.length > 0
      ? Math.round((results.filter(r => r.score > 0).length / results.length) * 100)
      : 0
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
            <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Selecciona un Tenant</h3>
            <p className="mt-1 text-sm text-gray-500">
              Necesitas seleccionar un tenant para ver los resultados.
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
              Resultados
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Estadísticas y resultados de las trivia
            </p>
          </div>
          <div className="mt-4 flex space-x-2 md:mt-0 md:ml-4">
            <Button variant="outline">
              <FunnelIcon className="h-4 w-4 mr-2" />
              Exportar
            </Button>
            <Button>
              <ChartBarIcon className="h-4 w-4 mr-2" />
              Ver Gráficas
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="p-3 rounded-md bg-blue-100">
                    <ChartBarIcon className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Jugadas
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.totalRuns}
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
                    <TrophyIcon className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Puntaje Promedio
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.averageScore}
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
                  <div className="p-3 rounded-md bg-purple-100">
                    <UserIcon className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Preguntas Promedio
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.totalQuestions}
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
                    <ChartBarIcon className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Tasa de Completado
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.completionRate}%
                    </dd>
                  </dl>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
            <CardDescription>
              Filtra los resultados por campaña, fecha y otros criterios
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buscar
                </label>
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por campaña o usuario..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Campaña
                </label>
                <select
                  value={selectedCampaign}
                  onChange={(e) => setSelectedCampaign(e.target.value)}
                  className="input"
                >
                  <option value="all">Todas las campañas</option>
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha
                </label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedCampaign('all')
                    setDateFilter('')
                  }}
                  className="w-full"
                >
                  Limpiar Filtros
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Table */}
        <Card>
          <CardHeader>
            <CardTitle>Resultados de Trivia</CardTitle>
            <CardDescription>
              Lista de todas las jugadas realizadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuario
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaña
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Puntaje
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Preguntas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Porcentaje
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredResults.map((result) => {
                    const percentage = result.total_questions > 0 
                      ? Math.round((result.score / result.total_questions) * 100)
                      : 0

                    return (
                      <tr key={result.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                              <UserIcon className="h-4 w-4 text-gray-500" />
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {result.user_id.substring(0, 8)}...
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {result.campaign?.name || 'Campaña eliminada'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <span className="text-lg font-semibold">{result.score}</span>
                            <TrophyIcon className="h-4 w-4 text-yellow-500 ml-1" />
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {result.total_questions}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge 
                            variant={percentage >= 80 ? 'success' : percentage >= 60 ? 'warning' : 'error'}
                            size="sm"
                          >
                            {percentage}%
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(result.completed_at).toLocaleDateString()}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Empty State */}
        {filteredResults.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {searchTerm || selectedCampaign !== 'all' || dateFilter 
                  ? 'No se encontraron resultados' 
                  : 'No hay resultados'
                }
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || selectedCampaign !== 'all' || dateFilter
                  ? 'Intenta ajustar los filtros de búsqueda.'
                  : 'Los resultados aparecerán aquí cuando los usuarios comiencen a jugar.'
                }
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
