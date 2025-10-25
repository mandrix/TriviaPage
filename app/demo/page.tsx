'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { 
  PlayIcon,
  CheckCircleIcon,
  XCircleIcon,
  TrophyIcon,
  ClockIcon,
  QuestionMarkCircleIcon
} from '@heroicons/react/24/outline'

interface Question {
  id: string
  question: string
  type: 'single' | 'boolean'
  options?: string[]
  correct_answer: string
  points: number
}

const demoQuestions: Question[] = [
  {
    id: '1',
    question: '¿Cuál es la capital de Costa Rica?',
    type: 'single',
    options: ['San José', 'Cartago', 'Heredia', 'Alajuela'],
    correct_answer: 'San José',
    points: 10
  },
  {
    id: '2',
    question: '¿Costa Rica tiene costa en el Océano Pacífico?',
    type: 'boolean',
    correct_answer: 'true',
    points: 10
  },
  {
    id: '3',
    question: '¿Cuál es el animal nacional de Costa Rica?',
    type: 'single',
    options: ['Jaguar', 'Tucán', 'Yigüirro', 'Mono'],
    correct_answer: 'Yigüirro',
    points: 10
  }
]

export default function DemoPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string>('')
  const [score, setScore] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameCompleted, setGameCompleted] = useState(false)
  const [answers, setAnswers] = useState<{ [key: string]: string }>({})

  const startGame = () => {
    setGameStarted(true)
    setCurrentQuestion(0)
    setScore(0)
    setAnswers({})
    setGameCompleted(false)
    setShowResult(false)
  }

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer)
  }

  const handleNextQuestion = () => {
    const question = demoQuestions[currentQuestion]
    const isCorrect = selectedAnswer === question.correct_answer
    
    if (isCorrect) {
      setScore(prev => prev + question.points)
    }

    setAnswers(prev => ({
      ...prev,
      [question.id]: selectedAnswer
    }))

    if (currentQuestion < demoQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1)
      setSelectedAnswer('')
      setShowResult(false)
    } else {
      setGameCompleted(true)
    }
  }

  const handleShowResult = () => {
    setShowResult(true)
  }

  const resetGame = () => {
    setGameStarted(false)
    setCurrentQuestion(0)
    setScore(0)
    setSelectedAnswer('')
    setShowResult(false)
    setGameCompleted(false)
    setAnswers({})
  }

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Demo de Trivia
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Experimenta cómo funciona nuestro sistema de trivia multi-tenant
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <QuestionMarkCircleIcon className="h-6 w-6 mr-2 text-primary-600" />
                  Características del Demo
                </CardTitle>
                <CardDescription>
                  Este demo incluye las funcionalidades principales del sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-gray-700">3 preguntas de ejemplo</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-gray-700">Preguntas de opción única y V/F</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-gray-700">Sistema de puntuación</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-gray-700">Corrección automática</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-gray-700">Resultados finales</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrophyIcon className="h-6 w-6 mr-2 text-yellow-600" />
                  Instrucciones
                </CardTitle>
                <CardDescription>
                  Cómo jugar la trivia demo
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      1
                    </div>
                    <p className="text-sm text-gray-700">
                      Lee cada pregunta cuidadosamente
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      2
                    </div>
                    <p className="text-sm text-gray-700">
                      Selecciona tu respuesta
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      3
                    </div>
                    <p className="text-sm text-gray-700">
                      Ve el resultado y continúa
                    </p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                      4
                    </div>
                    <p className="text-sm text-gray-700">
                      Ve tu puntuación final
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <Button size="lg" onClick={startGame}>
              <PlayIcon className="h-5 w-5 mr-2" />
              Comenzar Demo
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (gameCompleted) {
    const percentage = Math.round((score / (demoQuestions.length * 10)) * 100)
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                <TrophyIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <CardTitle className="text-3xl">¡Trivia Completada!</CardTitle>
              <CardDescription className="text-lg">
                Has terminado el demo de trivia
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-600 mb-2">
                  {score} puntos
                </div>
                <div className="text-lg text-gray-600 mb-4">
                  {percentage}% de aciertos
                </div>
                <Badge 
                  variant={percentage >= 80 ? 'success' : percentage >= 60 ? 'warning' : 'error'}
                  size="md"
                >
                  {percentage >= 80 ? '¡Excelente!' : percentage >= 60 ? 'Bien hecho' : 'Sigue practicando'}
                </Badge>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Resumen de Respuestas:</h3>
                {demoQuestions.map((question, index) => {
                  const userAnswer = answers[question.id]
                  const isCorrect = userAnswer === question.correct_answer
                  
                  return (
                    <div key={question.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-gray-900">
                          Pregunta {index + 1}
                        </h4>
                        {isCorrect ? (
                          <CheckCircleIcon className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircleIcon className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{question.question}</p>
                      <div className="text-sm">
                        <span className="text-gray-500">Tu respuesta: </span>
                        <span className={isCorrect ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                          {userAnswer}
                        </span>
                        {!isCorrect && (
                          <>
                            <br />
                            <span className="text-gray-500">Correcta: </span>
                            <span className="text-green-600 font-medium">
                              {question.correct_answer}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="flex justify-center space-x-4">
                <Button variant="outline" onClick={resetGame}>
                  Jugar de Nuevo
                </Button>
                <Button onClick={() => window.location.href = '/auth/register'}>
                  Crear Cuenta
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const question = demoQuestions[currentQuestion]
  const isLastQuestion = currentQuestion === demoQuestions.length - 1

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Pregunta {currentQuestion + 1} de {demoQuestions.length}</span>
            <span>{score} puntos</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / demoQuestions.length) * 100}%` }}
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <QuestionMarkCircleIcon className="h-6 w-6 mr-2 text-primary-600" />
                Pregunta {currentQuestion + 1}
              </CardTitle>
              <Badge variant="info">
                {question.points} puntos
              </Badge>
            </div>
            <CardDescription>
              {question.type === 'single' ? 'Selecciona la respuesta correcta' : 'Selecciona Verdadero o Falso'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-lg font-medium text-gray-900">
              {question.question}
            </div>

            {question.type === 'single' && question.options && (
              <div className="space-y-3">
                {question.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(option)}
                    className={`w-full p-4 text-left border rounded-lg transition-colors ${
                      selectedAnswer === option
                        ? 'border-primary-500 bg-primary-50 text-primary-900'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                        selectedAnswer === option
                          ? 'border-primary-500 bg-primary-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedAnswer === option && (
                          <div className="w-full h-full rounded-full bg-white scale-50" />
                        )}
                      </div>
                      <span>{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {question.type === 'boolean' && (
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleAnswerSelect('true')}
                  className={`p-6 text-center border rounded-lg transition-colors ${
                    selectedAnswer === 'true'
                      ? 'border-green-500 bg-green-50 text-green-900'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <CheckCircleIcon className="h-8 w-8 mx-auto mb-2" />
                  <div className="font-medium">Verdadero</div>
                </button>
                <button
                  onClick={() => handleAnswerSelect('false')}
                  className={`p-6 text-center border rounded-lg transition-colors ${
                    selectedAnswer === 'false'
                      ? 'border-red-500 bg-red-50 text-red-900'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <XCircleIcon className="h-8 w-8 mx-auto mb-2" />
                  <div className="font-medium">Falso</div>
                </button>
              </div>
            )}

            {showResult && (
              <div className="p-4 border rounded-lg bg-gray-50">
                <div className="flex items-center space-x-2 mb-2">
                  {selectedAnswer === question.correct_answer ? (
                    <>
                      <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      <span className="text-green-700 font-medium">¡Correcto!</span>
                    </>
                  ) : (
                    <>
                      <XCircleIcon className="h-5 w-5 text-red-500" />
                      <span className="text-red-700 font-medium">Incorrecto</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-gray-700">
                  La respuesta correcta es: <span className="font-medium">{question.correct_answer}</span>
                </p>
              </div>
            )}

            <div className="flex justify-between">
              <Button variant="outline" onClick={resetGame}>
                Salir
              </Button>
              <div className="flex space-x-2">
                {!showResult ? (
                  <Button 
                    onClick={handleShowResult}
                    disabled={!selectedAnswer}
                  >
                    Ver Resultado
                  </Button>
                ) : (
                  <Button onClick={handleNextQuestion}>
                    {isLastQuestion ? 'Finalizar' : 'Siguiente'}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

