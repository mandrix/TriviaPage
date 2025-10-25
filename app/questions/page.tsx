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
  QuestionMarkCircleIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline'
import { Database } from '@/lib/supabase'

type Question = Database['public']['Tables']['questions']['Row']
type Campaign = Database['public']['Tables']['campaigns']['Row']

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCampaign, setSelectedCampaign] = useState<string>('')
  const { currentTenant } = useTenantStore()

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

  const loadQuestions = useCallback(async () => {
    if (!selectedCampaign) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('campaign_id', selectedCampaign)
        .order('created_at', { ascending: false })

      if (error) throw error
      setQuestions(data || [])
    } catch (error) {
      console.error('Error loading questions:', error)
    } finally {
      setLoading(false)
    }
  }, [selectedCampaign])

  useEffect(() => {
    if (currentTenant) {
      loadCampaigns()
    }
  }, [currentTenant])

  useEffect(() => {
    if (selectedCampaign) {
      loadQuestions()
    }
  }, [selectedCampaign, loadQuestions])

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta pregunta?')) return

    try {
      const { error } = await supabase
        .from('questions')
        .delete()
        .eq('id', questionId)

      if (error) throw error
      await loadQuestions()
    } catch (error) {
      console.error('Error deleting question:', error)
    }
  }

  const filteredQuestions = questions.filter(question =>
    question.question.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
            <QuestionMarkCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Selecciona un Tenant</h3>
            <p className="mt-1 text-sm text-gray-500">
              Necesitas seleccionar un tenant para ver las preguntas.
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
              Preguntas
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona las preguntas de trivia por campaña
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <Button>
              <PlusIcon className="h-4 w-4 mr-2" />
              Nueva Pregunta
            </Button>
          </div>
        </div>

        {/* Campaign Selector */}
        <Card>
          <CardHeader>
            <CardTitle>Seleccionar Campaña</CardTitle>
            <CardDescription>
              Elige la campaña para gestionar sus preguntas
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
                      placeholder="Buscar preguntas..."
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
                    Agregar Pregunta
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Questions List */}
        {selectedCampaign && (
          <div className="space-y-4">
            {filteredQuestions.map((question) => (
              <Card key={question.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant="info" size="sm">
                          {question.type === 'single' ? 'Opción Única' : 'Verdadero/Falso'}
                        </Badge>
                        <Badge variant="default" size="sm">
                          {question.points} puntos
                        </Badge>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {question.question}
                      </h3>
                      
                      {question.type === 'single' && question.options && (
                        <div className="space-y-1">
                          <p className="text-sm text-gray-600">Opciones:</p>
                          <ul className="list-disc list-inside text-sm text-gray-700">
                            {question.options.map((option, index) => (
                              <li key={index} className={option === question.correct_answer ? 'text-green-600 font-medium' : ''}>
                                {option}
                                {option === question.correct_answer && ' ✓'}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {question.type === 'boolean' && (
                        <div className="text-sm text-gray-700">
                          <p>Respuesta correcta: <span className="font-medium text-green-600">{question.correct_answer}</span></p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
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
                        onClick={() => handleDeleteQuestion(question.id)}
                      >
                        <TrashIcon className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {selectedCampaign && filteredQuestions.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <QuestionMarkCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {searchTerm ? 'No se encontraron preguntas' : 'No hay preguntas'}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm 
                  ? 'Intenta con otros términos de búsqueda.'
                  : 'Comienza agregando preguntas a esta campaña.'
                }
              </p>
              {!searchTerm && (
                <div className="mt-6">
                  <Button>
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Agregar Primera Pregunta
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
              <QuestionMarkCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay campañas</h3>
              <p className="mt-1 text-sm text-gray-500">
                Primero necesitas crear una campaña para agregar preguntas.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
